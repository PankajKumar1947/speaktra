import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CompleteJSONDto } from './dto/complete-json.dto';

type PromptTemplate = {
  role: 'user' | 'system' | 'assistant';
  content: string;
};

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
  };
};

const DEFAULT_BASE_URL =
  'https://generativelanguage.googleapis.com/v1beta/openai';
const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

/**
 * Recursively strip JSON Schema keywords that strict schema validators
 * (such as Gemini's responseSchema) reject or ignore.
 */
function sanitizeJsonSchema(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sanitizeJsonSchema);
  }

  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      if (
        key === '$schema' ||
        key === 'additionalProperties' ||
        key === '$id'
      ) {
        continue;
      }
      result[key] = sanitizeJsonSchema(child);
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

/**
 * Provider-agnostic structured-JSON completion service using the
 * OpenAI-compatible Chat Completions protocol.
 *
 * Defaults to Google Gemini's free tier endpoint; any OpenAI-compatible
 * provider can be selected via AI_BASE_URL / AI_API_KEY / AI_MODEL.
 */
@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly defaultModel: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey =
      this.configService.get<string>('AI_API_KEY') ||
      this.configService.get<string>('GEMINI_API_KEY') ||
      '';

    this.baseUrl = (
      this.configService.get<string>('AI_BASE_URL') || DEFAULT_BASE_URL
    ).replace(/\/+$/, '');
    this.defaultModel =
      this.configService.get<string>('AI_MODEL') || DEFAULT_MODEL;

    if (!this.apiKey) {
      // Do not fail boot: the rest of the API must stay available even when
      // AI generation is not configured yet.
      this.logger.warn(
        'AI_API_KEY (or GEMINI_API_KEY) is not configured; AI generation will fail until it is set',
      );
    }
  }

  private async requestCompletion(
    body: Record<string, unknown>,
  ): Promise<ChatCompletionResponse> {
    if (!this.apiKey) {
      throw new Error('AI_API_KEY (or GEMINI_API_KEY) is not configured');
    }
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();
    let json: ChatCompletionResponse;
    try {
      json = JSON.parse(text) as ChatCompletionResponse;
    } catch {
      throw new Error(
        `AI provider returned non-JSON response (${response.status}): ${text.slice(0, 300)}`,
      );
    }

    if (!response.ok) {
      const message = json.error?.message || text.slice(0, 300);
      const error = new Error(
        `AI provider request failed (${response.status}): ${message}`,
      );
      (error as Error & { status?: number }).status = response.status;
      throw error;
    }

    return json;
  }

  // Structured JSON completion helper
  async completeJson(completeJSONDto: CompleteJSONDto): Promise<unknown> {
    // Gemini's OpenAI-compatible endpoint drops a lone `system` message
    // (it becomes systemInstruction with no contents) and then fails with
    // "GenerateContentRequest.contents: contents is not specified".
    // Lesson generation passes only a system prompt, so fold it into a
    // user message when there is no explicit user prompt.
    const buildMessages = (systemContent: string): PromptTemplate[] =>
      completeJSONDto.userPrompt
        ? [
            { role: 'system', content: systemContent },
            { role: 'user', content: completeJSONDto.userPrompt },
          ]
        : [{ role: 'user', content: systemContent }];

    const messages = buildMessages(completeJSONDto.systemPrompt);

    const baseBody: Record<string, unknown> = {
      model: completeJSONDto.model || this.defaultModel,
      messages,
      temperature: completeJSONDto.temperature ?? 0.7,
    };

    let response: ChatCompletionResponse;

    if (completeJSONDto.jsonSchema) {
      const schema = sanitizeJsonSchema(completeJSONDto.jsonSchema);
      try {
        response = await this.requestCompletion({
          ...baseBody,
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'response',
              schema,
              strict: true,
            },
          },
        });
      } catch (error) {
        const status = (error as Error & { status?: number }).status;
        // Some OpenAI-compatible providers reject json_schema; fall back to
        // json_object mode and inline the expected schema in the system prompt.
        if (status !== 400 && status !== 422) {
          throw error;
        }
        this.logger.warn(
          `json_schema response_format rejected (${status}); falling back to json_object`,
        );
        response = await this.requestCompletion({
          ...baseBody,
          messages: buildMessages(
            `${completeJSONDto.systemPrompt}\n\nRespond ONLY with a JSON object matching this JSON Schema:\n${JSON.stringify(schema)}`,
          ),
          response_format: { type: 'json_object' },
        });
      }
    } else {
      response = await this.requestCompletion({
        ...baseBody,
        response_format: { type: 'json_object' },
      });
    }

    const content = response.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new Error('Empty response from AI');
    }

    return JSON.parse(extractJson(content)) as unknown;
  }
}
