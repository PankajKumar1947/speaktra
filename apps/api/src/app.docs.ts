import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export function ApiAppController() {
  return applyDecorators(ApiTags('App'));
}

export function ApiGetHello() {
  return applyDecorators(
    ApiOperation({ summary: 'Root endpoint greeting' }),
    ApiResponse({ status: 200, description: 'Greeting returned successfully' }),
  );
}
