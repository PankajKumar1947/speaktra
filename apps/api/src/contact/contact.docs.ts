import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

const ContactMessageIdParam = () =>
  ApiParam({
    name: 'id',
    type: String,
    description: 'Contact message document ID',
  });

export function ApiContactController() {
  return applyDecorators(ApiTags('Contact'));
}

export function ApiCreateContactMessage() {
  return applyDecorators(
    ApiOperation({ summary: 'Submit a new contact message' }),
    ApiResponse({
      status: 201,
      description: 'Contact message successfully created',
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
  );
}

export function ApiListContactMessages() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'List all contact messages (Admin)' }),
    ApiResponse({
      status: 200,
      description: 'Contact messages returned successfully',
    }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiGetContactMessage() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Get contact message by ID (Admin)' }),
    ContactMessageIdParam(),
    ApiResponse({
      status: 200,
      description: 'Contact message returned successfully',
    }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiUpdateContactMessage() {
  return applyDecorators(
    ApiBearerAuth('JWT-auth'),
    ApiOperation({ summary: 'Update contact message by ID (Admin)' }),
    ContactMessageIdParam(),
    ApiResponse({
      status: 200,
      description: 'Contact message updated successfully',
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}
