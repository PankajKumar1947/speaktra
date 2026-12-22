import { createZodDto } from 'nestjs-zod';
import { SetLessonModuleCompletionSchema } from '@repo/schema';

export class SetLessonModuleCompletionDto extends createZodDto(
  SetLessonModuleCompletionSchema,
) {}
