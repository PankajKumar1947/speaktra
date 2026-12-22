import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Domain } from '@repo/schema';

const SentenceIdParam = () =>
  ApiParam({ name: 'id', type: String, description: 'Sentence document ID' });

export function ApiSentenceController() {
  return applyDecorators(ApiTags('Sentence'));
}

export function ApiCreateSentence() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Create a new sentence (Admin)' }),
    ApiResponse({ status: 201, description: 'Sentence successfully created' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiListSentences() {
  return applyDecorators(
    ApiOperation({ summary: 'List all sentences' }),
    ApiResponse({
      status: 200,
      description: 'Sentences returned successfully',
    }),
  );
}

export function ApiListSentencesByDomain() {
  return applyDecorators(
    ApiOperation({ summary: 'List sentences by domain' }),
    ApiParam({
      name: 'domain',
      type: String,
      enum: Domain,
      description: 'Domain',
    }),
    ApiResponse({
      status: 200,
      description: 'Sentences returned successfully',
    }),
  );
}

export function ApiGetSentence() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Get sentence by ID (Admin)' }),
    SentenceIdParam(),
    ApiResponse({ status: 200, description: 'Sentence returned successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiUpdateSentence() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Update sentence by ID (Admin)' }),
    SentenceIdParam(),
    ApiResponse({ status: 200, description: 'Sentence updated successfully' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiDeleteSentence() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Delete sentence by ID (Admin)' }),
    SentenceIdParam(),
    ApiResponse({ status: 200, description: 'Sentence deleted successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}
