import { createZodDto } from 'nestjs-zod';
import { SetLessonModuleCompletionSchema } from '@repo/schema';

// Body for marking/unmarking a module of a daily lesson as completed.
export class SetLessonModuleCompletionDto extends createZodDto(
  SetLessonModuleCompletionSchema,
) {}
