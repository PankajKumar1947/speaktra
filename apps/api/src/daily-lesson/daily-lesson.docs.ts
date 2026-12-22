import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Domain, Level, LessonModule } from '@repo/schema';

const DailyLessonIdParam = () =>
  ApiParam({
    name: 'id',
    type: String,
    description: 'Daily lesson document ID',
  });

export function ApiDailyLessonController() {
  return applyDecorators(
    ApiTags('Daily Lesson'),
    ApiBearerAuth('JWT-auth'),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );
}

export function ApiGenerateDailyLesson() {
  return applyDecorators(
    ApiOperation({
      summary:
        'Trigger AI generation for daily lesson(s) by domain/level or all domains (Admin)',
    }),
    ApiResponse({ status: 201, description: 'Generation triggered' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiGetDailyLessonForUser() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get daily lesson for the currently authenticated user',
    }),
    ApiQuery({
      name: 'date',
      required: false,
      type: String,
      example: '2026-01-31',
      description:
        'Optional day to fetch (YYYY-MM-DD). Defaults to the current day. Past days are allowed; future days are rejected.',
    }),
    ApiResponse({
      status: 200,
      description: 'Daily lesson returned successfully',
    }),
    ApiResponse({
      status: 400,
      description: 'Invalid date, expected YYYY-MM-DD',
    }),
    ApiResponse({
      status: 403,
      description: 'Future daily lessons are not available yet',
    }),
    ApiResponse({ status: 404, description: 'Daily lesson not found' }),
  );
}

export function ApiGetCompletionHistory() {
  return applyDecorators(
    ApiOperation({
      summary:
        "Get this user's completed-lesson history (per-module, newest first)",
    }),
    ApiResponse({
      status: 200,
      description: 'Completion history returned successfully',
    }),
    ApiResponse({ status: 404, description: 'User not found' }),
  );
}

export function ApiGetDailyLessonBySequence() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get daily lesson by domain, level, and sequence number',
    }),
    ApiQuery({ name: 'domain', enum: Domain }),
    ApiQuery({ name: 'level', enum: Level }),
    ApiQuery({ name: 'sequenceNumber', type: Number, example: 1 }),
    ApiResponse({
      status: 200,
      description: 'Daily lesson returned successfully',
    }),
    ApiResponse({
      status: 403,
      description: 'Future daily lessons are not available yet',
    }),
    ApiResponse({ status: 404, description: 'Daily lesson not found' }),
  );
}

export function ApiGetLessonCompletion() {
  return applyDecorators(
    ApiOperation({
      summary: "Get this user's per-module completion for a daily lesson",
    }),
    DailyLessonIdParam(),
    ApiResponse({
      status: 200,
      description: 'Lesson completion returned successfully',
    }),
    ApiResponse({
      status: 403,
      description:
        'Lesson is not part of the user course, or is a future lesson',
    }),
    ApiResponse({ status: 404, description: 'Daily lesson not found' }),
  );
}

export function ApiSetLessonModuleCompletion() {
  return applyDecorators(
    ApiOperation({
      summary:
        'Mark/unmark a module (vocabulary | sentences | reading) of a daily lesson as completed for this user',
    }),
    DailyLessonIdParam(),
    ApiParam({
      name: 'module',
      type: String,
      enum: Object.values(LessonModule),
      description: 'Lesson module',
    }),
    ApiResponse({
      status: 200,
      description: 'Lesson completion updated successfully',
    }),
    ApiResponse({
      status: 400,
      description: 'Invalid module, or lesson has no such content',
    }),
    ApiResponse({
      status: 403,
      description:
        'Lesson is not part of the user course, or is a future lesson',
    }),
    ApiResponse({ status: 404, description: 'Daily lesson not found' }),
  );
}

export function ApiListDailyLessons() {
  return applyDecorators(
    ApiOperation({
      summary: 'List daily lessons with optional filter and pagination (Admin)',
    }),
    ApiQuery({ name: 'domain', enum: Domain, required: false }),
    ApiQuery({ name: 'level', enum: Level, required: false }),
    ApiQuery({ name: 'skip', type: Number, required: false }),
    ApiQuery({ name: 'limit', type: Number, required: false }),
    ApiResponse({
      status: 200,
      description: 'Daily lessons returned successfully',
    }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiGetDailyLessonById() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get daily lesson by ID with populated data (Admin)',
    }),
    DailyLessonIdParam(),
    ApiResponse({
      status: 200,
      description: 'Daily lesson returned successfully',
    }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
    ApiResponse({ status: 404, description: 'Daily lesson not found' }),
  );
}

export function ApiGetDailyLessonVocabularies() {
  return applyDecorators(
    ApiOperation({ summary: 'Get populated vocabularies for a daily lesson' }),
    DailyLessonIdParam(),
    ApiResponse({
      status: 200,
      description: 'Vocabularies returned successfully',
    }),
  );
}

export function ApiGetDailyLessonSentences() {
  return applyDecorators(
    ApiOperation({ summary: 'Get populated sentences for a daily lesson' }),
    DailyLessonIdParam(),
    ApiResponse({
      status: 200,
      description: 'Sentences returned successfully',
    }),
  );
}

export function ApiGetDailyLessonArticles() {
  return applyDecorators(
    ApiOperation({ summary: 'Get populated articles for a daily lesson' }),
    DailyLessonIdParam(),
    ApiResponse({ status: 200, description: 'Articles returned successfully' }),
  );
}
