import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Domain } from '@repo/schema';

const ArticleIdParam = () =>
  ApiParam({ name: 'id', type: String, description: 'Article document ID' });

export function ApiArticleController() {
  return applyDecorators(ApiTags('Article'));
}

export function ApiCreateArticle() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Create a new article (Admin)' }),
    ApiResponse({ status: 201, description: 'Article successfully created' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiListArticles() {
  return applyDecorators(
    ApiOperation({ summary: 'List all articles' }),
    ApiResponse({ status: 200, description: 'Articles returned successfully' }),
  );
}

export function ApiListArticlesByDomain() {
  return applyDecorators(
    ApiOperation({ summary: 'List articles by domain' }),
    ApiParam({
      name: 'domain',
      type: String,
      enum: Domain,
      description: 'Domain',
    }),
    ApiResponse({ status: 200, description: 'Articles returned successfully' }),
  );
}

export function ApiListArticlesByType() {
  return applyDecorators(
    ApiOperation({ summary: 'List articles by type' }),
    ApiParam({ name: 'type', type: String, description: 'Article type' }),
    ApiResponse({ status: 200, description: 'Articles returned successfully' }),
  );
}

export function ApiGetArticle() {
  return applyDecorators(
    ApiOperation({ summary: 'Get article by ID' }),
    ArticleIdParam(),
    ApiResponse({ status: 200, description: 'Article returned successfully' }),
  );
}

export function ApiUpdateArticle() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Update article by ID (Admin)' }),
    ArticleIdParam(),
    ApiResponse({ status: 200, description: 'Article updated successfully' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiDeleteArticle() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Delete article by ID (Admin)' }),
    ArticleIdParam(),
    ApiResponse({ status: 200, description: 'Article deleted successfully' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}
