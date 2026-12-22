import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { LessonModule } from '@repo/schema';
import mongoose from 'mongoose';
import { BaseDocument } from 'src/common/types/base-document.type';

export type LessonCompletionDocument = BaseDocument<LessonCompletion>;

/**
 * Completion of a generated lesson is per-user and per-module: the
 * DailyLesson itself is shared by everyone in a domain/level, so the
 * "done" state lives here. A row existing means that module is completed;
 * un-marking deletes the row.
 */
@Schema({ timestamps: true })
export class LessonCompletion {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  user!: mongoose.Types.ObjectId;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DailyLesson',
    required: true,
    index: true,
  })
  dailyLesson!: mongoose.Types.ObjectId;

  @Prop({ required: true, type: String, enum: LessonModule })
  module!: LessonModule;
}

export const LessonCompletionEntity =
  SchemaFactory.createForClass(LessonCompletion);

LessonCompletionEntity.index(
  { user: 1, dailyLesson: 1, module: 1 },
  { unique: true },
);
