import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, type GenerateContentResponse } from '@google/genai';
import { CompleteJSONDto } from './dto/complete-json.dto';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

// Free-tier 503s are per-model; fall through to these on transient errors.
const DEFAULT_FALLBACK_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
];

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);
const MAX_ATTEMPTS_PER_MODEL = 2;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Strip $schema, which Gemini's structured-output validator rejects.
function prepareJsonSchema(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(prepareJsonSchema);
  }

  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      if (key === '$schema') {
        continue;
      }
      result[key] = prepareJsonSchema(child);
    }
    return result;
  }

  return value;
}

function extractJson(content: string): string {
  const trimmed = content.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return (fenced?.[1] ?? trimmed).trim();
}

function errorStatus(error: unknown): number | undefined {
  if (error && typeof error === 'object' && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    return typeof status === 'number' ? status : undefined;
  }
  return undefined;
}

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private readonly client: GoogleGenAI | null;
  private readonly defaultModel: string;
  private readonly fallbackModels: string[];

  constructor(private readonly configService: ConfigService) {
    const apiKey =
      this.configService.get<string>('AI_API_KEY') ||
      this.configService.get<string>('GEMINI_API_KEY') ||
      '';

    this.defaultModel =
      this.configService.get<string>('AI_MODEL') || DEFAULT_MODEL;
    this.fallbackModels = (
      this.configService.get<string>('AI_FALLBACK_MODELS') ||
      DEFAULT_FALLBACK_MODELS.join(',')
    )
      .split(',')
      .map((model) => model.trim())
      .filter(Boolean);

    if (!apiKey) {
      // Don't fail boot without a key; only AI calls need it.
      this.client = null;
      this.logger.warn(
        'AI_API_KEY (or GEMINI_API_KEY) is not configured; AI generation will fail until it is set',
      );
    } else {
      // v1beta required: v1 rejects systemInstruction for gemini-2.5-*.
      this.client = new GoogleGenAI({ apiKey, apiVersion: 'v1beta' });
    }
  }

  private async generateOnce(
    model: string,
    completeJSONDto: CompleteJSONDto,
    contents: string,
    schema: unknown,
  ): Promise<GenerateContentResponse> {
    const client = this.client as GoogleGenAI;
    const temperature = completeJSONDto.temperature ?? 0.7;

    if (!schema) {
      return client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: completeJSONDto.systemPrompt,
          temperature,
          responseMimeType: 'application/json',
        },
      });
    }

    try {
      return await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: completeJSONDto.systemPrompt,
          temperature,
          responseMimeType: 'application/json',
          responseJsonSchema: schema,
        },
      });
    } catch (error) {
      const status = errorStatus(error);
      if (status !== 400 && status !== 422) {
        throw error;
      }
      this.logger.warn(
        `responseJsonSchema rejected (${status}) on ${model}; falling back to application/json with inlined schema`,
      );
      return client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: `${completeJSONDto.systemPrompt}\n\nRespond ONLY with a JSON object matching this JSON Schema:\n${JSON.stringify(schema)}`,
          temperature,
          responseMimeType: 'application/json',
        },
      });
    }
  }

  async completeJson(completeJSONDto: CompleteJSONDto): Promise<unknown> {
    if (!this.client) {
      throw new Error('AI_API_KEY (or GEMINI_API_KEY) is not configured');
    }

    // SDK requires contents even when only a system prompt is given.
    const contents =
      completeJSONDto.userPrompt ??
      'Generate the JSON response described in the system instruction.';
    const schema = completeJSONDto.jsonSchema
      ? prepareJsonSchema(completeJSONDto.jsonSchema)
      : undefined;

    const candidates = [
      ...new Set([
        completeJSONDto.model || this.defaultModel,
        ...this.fallbackModels,
      ]),
    ];

    let lastError: unknown;

    for (const [modelIndex, model] of candidates.entries()) {
      for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
        try {
          const response = await this.generateOnce(
            model,
            completeJSONDto,
            contents,
            schema,
          );
          const content = response.text;
          if (!content) {
            throw new Error('Empty response from AI');
          }
          return JSON.parse(extractJson(content)) as unknown;
        } catch (error) {
          lastError = error;
          const status = errorStatus(error);
          const retryable =
            status !== undefined && RETRYABLE_STATUSES.has(status);
          if (!retryable) {
            throw error;
          }
          if (attempt < MAX_ATTEMPTS_PER_MODEL) {
            const delay = 1000 * attempt + Math.random() * 500;
            this.logger.warn(
              `AI model ${model} attempt ${attempt} failed (${status}); retrying in ${Math.round(delay)}ms`,
            );
            await sleep(delay);
          } else if (modelIndex < candidates.length - 1) {
            this.logger.warn(
              `AI model ${model} unavailable (${status}); falling back to ${candidates[modelIndex + 1]}`,
            );
            await sleep(1000);
          }
        }
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error('AI generation failed on all candidate models');
  }
}
