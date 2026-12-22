import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DailyLessonService } from './daily-lesson.service';
import { DailyLessonController } from './daily-lesson.controller';
import { WordBankService } from './word-bank.service';
import { DailyLesson, DailyLessonEntity } from './entities/daily-lesson.entity';
import {
  LessonCompletion,
  LessonCompletionEntity,
} from './entities/lesson-completion.entity';
import { DailyLessonRepository } from './daily-lesson.repository';
import { LessonCompletionRepository } from './lesson-completion.repository';
import { VocabularyModule } from 'src/vocabulary/vocabulary.module';
import { SentenceModule } from 'src/sentence/sentence.module';
import { ArticleModule } from 'src/article/article.module';
import { UsersModule } from 'src/users/users.module';
import { DomainModule } from 'src/domain/domain.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DailyLesson.name, schema: DailyLessonEntity },
      { name: LessonCompletion.name, schema: LessonCompletionEntity },
    ]),
    VocabularyModule,
    SentenceModule,
    ArticleModule,
    UsersModule,
    DomainModule,
  ],
  controllers: [DailyLessonController],
  providers: [
    DailyLessonService,
    DailyLessonRepository,
    LessonCompletionRepository,
    WordBankService,
  ],
  exports: [
    DailyLessonService,
    DailyLessonRepository,
    LessonCompletionRepository,
    WordBankService,
  ],
})
export class DailyLessonModule {}
