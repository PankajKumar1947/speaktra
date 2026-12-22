import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { LessonModule } from '@repo/schema';
import mongoose from 'mongoose';
import { BaseDocument } from 'src/common/types/base-document.type';

export type LessonCompletionDocument = BaseDocument<LessonCompletion>;

// DailyLesson is shared across users, so completion lives here per user/module; a row means completed.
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
