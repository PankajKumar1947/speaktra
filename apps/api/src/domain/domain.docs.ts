import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

export function ApiDomainController() {
  return applyDecorators(ApiTags('Domain'));
}

export function ApiListDomains() {
  return applyDecorators(
    ApiOperation({ summary: 'List all available domains' }),
    ApiResponse({ status: 200, description: 'Domains returned successfully' }),
  );
}
