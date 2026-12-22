import { z } from 'zod';
import {
  CreateVocabularySchema,
  CreateSentenceSchema,
  CreateArticleSchema,
} from '@repo/schema';

const AIWordFormSchema = z.object({
  meaning: z.string().describe('The meaning of the word in this form'),
  example: z
    .string()
    .optional()
    .describe('Example sentence using this word form'),
});

const AIVocabItemSchema = CreateVocabularySchema.omit({ domain: true });

// Every AI-generated vocabulary MUST carry at least one word form
// (noun/verb/adjective/adverb) with a meaning. Without this union the
// model returns bare { word, difficulty } objects, which pass validation
// and get saved as empty rows.
const AIVocabWithFormSchema = z.union([
  AIVocabItemSchema.extend({ noun: AIWordFormSchema }),
  AIVocabItemSchema.extend({ verb: AIWordFormSchema }),
  AIVocabItemSchema.extend({ adjective: AIWordFormSchema }),
  AIVocabItemSchema.extend({ adverb: AIWordFormSchema }),
]);

// Response schemas matching AI JSON output
export const AIGenerateVocabResponseSchema = z.object({
  vocabularies: z.array(AIVocabWithFormSchema),
});

export const AIGenerateSentenceResponseSchema = z.object({
  sentences: z.array(CreateSentenceSchema.omit({ domain: true })),
});

export const AIGenerateArticleResponseSchema = z.object({
  articles: z.array(CreateArticleSchema.omit({ domain: true })),
});

// JSON Schema representations passed to LLM responseFormat
export const AIVocabJsonSchema = z.toJSONSchema(
  AIGenerateVocabResponseSchema,
) as Record<string, unknown>;

export const AISentenceJsonSchema = z.toJSONSchema(
  AIGenerateSentenceResponseSchema,
) as Record<string, unknown>;

export const AIArticleJsonSchema = z.toJSONSchema(
  AIGenerateArticleResponseSchema,
) as Record<string, unknown>;
