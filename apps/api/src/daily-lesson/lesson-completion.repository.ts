import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { LessonModule } from '@repo/schema';
import {
  LessonCompletion,
  LessonCompletionDocument,
} from './entities/lesson-completion.entity';
import { DailyLessonDocument } from './entities/daily-lesson.entity';

export type PopulatedLessonCompletion = LessonCompletionDocument & {
  dailyLesson: DailyLessonDocument;
};

@Injectable()
export class LessonCompletionRepository {
  constructor(
    @InjectModel(LessonCompletion.name)
    private readonly lessonCompletionModel: Model<LessonCompletionDocument>,
  ) {}

  async findForUserLesson(
    userId: string,
    dailyLessonId: string,
  ): Promise<LessonCompletionDocument[]> {
    return this.lessonCompletionModel
      .find({ user: userId, dailyLesson: dailyLessonId })
      .exec();
  }

  async findAllForUser(userId: string): Promise<PopulatedLessonCompletion[]> {
    return this.lessonCompletionModel
      .find({ user: userId })
      .populate('dailyLesson')
      .sort({ createdAt: -1 })
      .exec() as unknown as Promise<PopulatedLessonCompletion[]>;
  }

  async markCompleted(
    userId: string,
    dailyLessonId: string,
    module: LessonModule,
  ): Promise<LessonCompletionDocument> {
    return this.lessonCompletionModel.findOneAndUpdate(
      { user: userId, dailyLesson: dailyLessonId, module },
      { user: userId, dailyLesson: dailyLessonId, module },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  async markNotCompleted(
    userId: string,
    dailyLessonId: string,
    module: LessonModule,
  ): Promise<void> {
    await this.lessonCompletionModel
      .deleteOne({ user: userId, dailyLesson: dailyLessonId, module })
      .exec();
  }
}
