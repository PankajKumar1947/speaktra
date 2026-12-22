import { z } from "zod";
import { Difficulty, Level } from "../common";
import { Domain } from "../domain";
import {
  CreateDailyLessonSchema,
  DailyLessonCompletionSchema,
  ModuleCompletionSchema,
  SetLessonModuleCompletionSchema,
  UpdateDailyLessonSchema,
  LessonModule,
} from "./daily-lesson.schema";

export { LessonModule };

export type ModuleCompletion = Omit<
  z.infer<typeof ModuleCompletionSchema>,
  "completedAt"
> & { completedAt?: Date | string | null };

export type DailyLessonCompletion = Omit<
  z.infer<typeof DailyLessonCompletionSchema>,
  "modules"
> & { modules: Record<LessonModule, ModuleCompletion> };

export type SetLessonModuleCompletion = z.infer<
  typeof SetLessonModuleCompletionSchema
>;

export type CompletionTimeliness = "on-time" | "late";

export type LessonHistoryEntry = Omit<DailyLessonCompletion, "modules"> & {
  sequenceNumber: number;
  domain: Domain;
  level: Level;
  theme?: string;
  lessonDate: Date | string | null;
  lastCompletedAt: Date | string | null;
  timeliness: CompletionTimeliness | null;
  modules: Record<LessonModule, ModuleCompletion>;
  contentCounts: {
    vocabularies: number;
    sentences: number;
    articles: number;
  };
};

export type LessonCompletionHistory = {
  stats: {
    lessonsStarted: number;
    lessonsCompleted: number;
    modulesCompleted: number;
  };
  history: LessonHistoryEntry[];
};

export type DailyLesson = {
  _id: string;
  sequenceNumber: number;
  domain: Domain;
  level: Level;
  theme?: string;
  vocabularies: string[];
  sentences: string[];
  articles: string[];
  completion?: DailyLessonCompletion;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateDailyLesson = z.infer<typeof CreateDailyLessonSchema>;
export type UpdateDailyLesson = z.infer<typeof UpdateDailyLessonSchema>;

export interface WordEntry {
  word: string;
  meaning: string;
}

export interface SelectedWord extends WordEntry {
  difficulty: Difficulty;
}

export interface DomainThemes {
  themes: string[];
}

export interface DifficultyBank {
  words: Record<string, WordEntry[]>;
}

export interface DailyWordSelection {
  theme: string;
  words: SelectedWord[];
}
