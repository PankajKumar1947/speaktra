import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI, type GenerateContentResponse } from '@google/genai';
import { CompleteJSONDto } from './dto/complete-json.dto';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

/**
 * Strip JSON Schema keywords that Gemini's structured-output validator
 * does not accept. `responseJsonSchema` otherwise accepts a full
 * JSON Schema ($defs, $ref, additionalProperties, ...).
 */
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

/** Remove accidental markdown code fences around a JSON response. */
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

/**
 * Structured-JSON completion service backed by the official Google Gen AI
 * SDK (`@google/genai`). `systemInstruction` is passed natively instead of
 * being folded into chat messages, and JSON Schema output uses
 * `responseJsonSchema` with a plain `application/json` fallback.
 */
@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private readonly client: GoogleGenAI | null;
  private readonly defaultModel: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey =
      this.configService.get<string>('AI_API_KEY') ||
      this.configService.get<string>('GEMINI_API_KEY') ||
      '';

    this.defaultModel =
      this.configService.get<string>('AI_MODEL') || DEFAULT_MODEL;

    if (!apiKey) {
      // Do not fail boot: the rest of the API must stay available even when
      // AI generation is not configured yet.
      this.client = null;
      this.logger.warn(
        'AI_API_KEY (or GEMINI_API_KEY) is not configured; AI generation will fail until it is set',
      );
    } else {
      this.client = new GoogleGenAI({ apiKey });
    }
  }

  // Structured JSON completion helper
  async completeJson(completeJSONDto: CompleteJSONDto): Promise<unknown> {
    if (!this.client) {
      throw new Error('AI_API_KEY (or GEMINI_API_KEY) is not configured');
    }

    const model = completeJSONDto.model || this.defaultModel;
    const temperature = completeJSONDto.temperature ?? 0.7;
    // Lesson generation passes only a system prompt; the SDK accepts that
    // natively via systemInstruction, but contents must still be present.
    const contents =
      completeJSONDto.userPrompt ??
      'Generate the JSON response described in the system instruction.';
    const schema = completeJSONDto.jsonSchema
      ? prepareJsonSchema(completeJSONDto.jsonSchema)
      : undefined;

    let response: GenerateContentResponse;

    if (schema) {
      try {
        response = await this.client.models.generateContent({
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
        // Fall back to plain JSON mode with the schema inlined in the
        // system instruction if structured output is rejected.
        if (status !== 400 && status !== 422) {
          throw error;
        }
        this.logger.warn(
          `responseJsonSchema rejected (${status}); falling back to application/json with inlined schema`,
        );
        response = await this.client.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: `${completeJSONDto.systemPrompt}\n\nRespond ONLY with a JSON object matching this JSON Schema:\n${JSON.stringify(schema)}`,
            temperature,
            responseMimeType: 'application/json',
          },
        });
      }
    } else {
      response = await this.client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: completeJSONDto.systemPrompt,
          temperature,
          responseMimeType: 'application/json',
        },
      });
    }

    const content = response.text;
    if (!content) {
      throw new Error('Empty response from AI');
    }

    return JSON.parse(extractJson(content)) as unknown;
  }
}
