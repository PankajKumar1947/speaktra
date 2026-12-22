import { dailyLessonQueries } from "../../react-queries/daily-lesson";
import {
  DailyLesson,
  CreateDailyLesson,
  Article,
  Sentence,
  Vocabulary,
  Domain,
  Level,
  DailyLessonCompletion,
  LessonCompletionHistory,
  LessonModule,
  SetLessonModuleCompletion,
} from "@repo/schema";
import { apiClient } from "../../services/axios";

export const getDailyLessonForUser = async (
  date?: string,
): Promise<DailyLesson> => {
  const response = await apiClient.get(dailyLessonQueries.getForUser.endpoint, {
    params: date ? { date } : undefined,
  });
  return response.data;
};

export const getDailyLessonVocabularies = async (
  dailyLessonId: string,
): Promise<Vocabulary[]> => {
  const response = await apiClient.get(
    dailyLessonQueries.getVocabularies.endpoint(dailyLessonId),
  );
  return response.data;
};

export const getDailyLessonSentences = async (
  dailyLessonId: string,
): Promise<Sentence[]> => {
  const response = await apiClient.get(
    dailyLessonQueries.getSentences.endpoint(dailyLessonId),
  );
  return response.data;
};

export const getDailyLessonArticles = async (
  dailyLessonId: string,
): Promise<Article[]> => {
  const response = await apiClient.get(
    dailyLessonQueries.getArticles.endpoint(dailyLessonId),
  );
  return response.data;
};

export const getDailyLessonCompletionHistory =
  async (): Promise<LessonCompletionHistory> => {
    const response = await apiClient.get(
      dailyLessonQueries.getCompletionHistory.endpoint,
    );
    return response.data;
  };

export const getDailyLessonCompletion = async (
  dailyLessonId: string,
): Promise<DailyLessonCompletion> => {
  const response = await apiClient.get(
    dailyLessonQueries.getCompletion.endpoint(dailyLessonId),
  );
  return response.data;
};

export const setDailyLessonModuleCompletion = async (
  dailyLessonId: string,
  module: LessonModule,
  data: SetLessonModuleCompletion,
): Promise<DailyLessonCompletion> => {
  const response = await apiClient.patch(
    dailyLessonQueries.setModuleCompletion.endpoint(dailyLessonId, module),
    data,
  );
  return response.data;
};

export const createDailyLesson = async (
  data: CreateDailyLesson,
): Promise<DailyLesson> => {
  const response = await apiClient.post(
    dailyLessonQueries.create.endpoint,
    data,
  );
  return response.data;
};

export const triggerDailyLessonGeneration = async (data?: {
  domain?: Domain;
  level?: Level;
  sequenceNumber?: number;
}) => {
  const response = await apiClient.post(
    dailyLessonQueries.generate.endpoint,
    data,
  );
  return response.data;
};
