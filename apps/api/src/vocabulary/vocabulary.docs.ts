import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Domain } from '@repo/schema';

const VocabularyIdParam = () =>
  ApiParam({
    name: 'id',
    type: String,
    description: 'Vocabulary document ID',
  });

export function ApiVocabularyController() {
  return applyDecorators(ApiTags('Vocabulary'));
}

export function ApiCreateVocabulary() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Create a new vocabulary entry (Admin)' }),
    ApiResponse({
      status: 201,
      description: 'Vocabulary successfully created',
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiListVocabularies() {
  return applyDecorators(
    ApiOperation({ summary: 'List all vocabulary entries' }),
    ApiResponse({
      status: 200,
      description: 'Vocabularies returned successfully',
    }),
  );
}

export function ApiListVocabulariesByDomain() {
  return applyDecorators(
    ApiOperation({ summary: 'List vocabulary entries by domain' }),
    ApiParam({
      name: 'domain',
      type: String,
      enum: Domain,
      description: 'Domain',
    }),
    ApiResponse({
      status: 200,
      description: 'Vocabularies returned successfully',
    }),
  );
}

export function ApiGetVocabulary() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Get vocabulary entry by ID (Admin)' }),
    VocabularyIdParam(),
    ApiResponse({
      status: 200,
      description: 'Vocabulary returned successfully',
    }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiUpdateVocabulary() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Update vocabulary entry by ID (Admin)' }),
    VocabularyIdParam(),
    ApiResponse({
      status: 200,
      description: 'Vocabulary updated successfully',
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiDeleteVocabulary() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Delete vocabulary entry by ID (Admin)' }),
    VocabularyIdParam(),
    ApiResponse({
      status: 200,
      description: 'Vocabulary deleted successfully',
    }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}
