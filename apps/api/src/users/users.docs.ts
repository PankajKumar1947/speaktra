import { applyDecorators } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

const UserIdParam = () =>
  ApiParam({ name: 'id', type: String, description: 'User document ID' });

export function ApiUsersController() {
  return applyDecorators(
    ApiTags('Users'),
    ApiBearerAuth('JWT-auth'),
    ApiResponse({ status: 401, description: 'Unauthorized' }),
  );
}

export function ApiCreateUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Create a new user (Admin)' }),
    ApiResponse({ status: 201, description: 'User successfully created' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiGetMe() {
  return applyDecorators(
    ApiOperation({ summary: 'Get the currently authenticated user' }),
    ApiResponse({ status: 200, description: 'User returned successfully' }),
  );
}

export function ApiUpdateMe() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update the currently authenticated user profile',
    }),
    ApiResponse({ status: 200, description: 'Profile updated successfully' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
  );
}

export function ApiListUsers() {
  return applyDecorators(
    ApiOperation({ summary: 'List all users (Admin)' }),
    ApiResponse({ status: 200, description: 'Users returned successfully' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiGetUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Get user by ID (Admin)' }),
    UserIdParam(),
    ApiResponse({ status: 200, description: 'User returned successfully' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiUpdateUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Update user by ID (Admin)' }),
    UserIdParam(),
    ApiResponse({ status: 200, description: 'User updated successfully' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiDeleteUser() {
  return applyDecorators(
    ApiOperation({ summary: 'Delete user by ID (Admin)' }),
    UserIdParam(),
    ApiResponse({ status: 200, description: 'User deleted successfully' }),
    ApiResponse({ status: 403, description: 'Forbidden (Admin only)' }),
  );
}

export function ApiCompleteOnboarding() {
  return applyDecorators(
    ApiOperation({ summary: 'Complete onboarding for the current user' }),
    ApiResponse({
      status: 200,
      description: 'Onboarding completed successfully',
    }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
  );
}
