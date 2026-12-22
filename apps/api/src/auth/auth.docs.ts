import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export function ApiAuthController() {
  return applyDecorators(ApiTags('Auth'));
}

export function ApiRegister() {
  return applyDecorators(
    ApiOperation({ summary: 'Register a new user' }),
    ApiResponse({ status: 201, description: 'User successfully registered' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 409, description: 'Email already exists' }),
  );
}

export function ApiLogin() {
  return applyDecorators(
    ApiOperation({ summary: 'Login with email and password' }),
    ApiResponse({ status: 200, description: 'Login successful' }),
    ApiResponse({ status: 400, description: 'Invalid request payload' }),
    ApiResponse({ status: 401, description: 'Invalid email or password' }),
  );
}

export function ApiRefreshToken() {
  return applyDecorators(
    ApiOperation({
      summary: 'Exchange a refresh token for a new access token',
      description: 'Send the current refresh token in the request body.',
    }),
    ApiResponse({ status: 200, description: 'Tokens refreshed successfully' }),
    ApiResponse({
      status: 401,
      description: 'Invalid or expired refresh token',
    }),
  );
}
