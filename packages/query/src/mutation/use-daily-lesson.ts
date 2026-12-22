import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createDailyLesson,
  dailyLessonQueries,
  setDailyLessonModuleCompletion,
  triggerDailyLessonGeneration,
} from "@repo/api-client";
import { CreateDailyLesson, Domain, Level, LessonModule } from "@repo/schema";

export const useCreateDailyLesson = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: dailyLessonQueries.create.key,
    mutationFn: (data: CreateDailyLesson) => createDailyLesson(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: dailyLessonQueries.getForUser.key,
      });
    },
  });
};

export const useSetDailyLessonModuleCompletion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: dailyLessonQueries.setModuleCompletion.key,
    mutationFn: (data: {
      dailyLessonId: string;
      module: LessonModule;
      completed: boolean;
    }) =>
      setDailyLessonModuleCompletion(data.dailyLessonId, data.module, {
        completed: data.completed,
      }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: dailyLessonQueries.getForUser.key,
      });
      void queryClient.invalidateQueries({
        queryKey: [
          ...dailyLessonQueries.getCompletion.key,
          variables.dailyLessonId,
        ],
      });
      void queryClient.invalidateQueries({
        queryKey: dailyLessonQueries.getCompletionHistory.key,
      });
    },
  });
};

export const useTriggerDailyLessonGeneration = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: dailyLessonQueries.generate.key,
    mutationFn: (data?: {
      domain?: Domain;
      level?: Level;
      sequenceNumber?: number;
    }) => triggerDailyLessonGeneration(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: dailyLessonQueries.getForUser.key,
      });
    },
  });
};
