"use client";

import { SentenceList } from "./sentence-list";
import { useDailyLessonSentences } from "@repo/query";
import { useDailyLesson } from "@/context/daily-lesson-context";
import { ModuleNavigator } from "@/app/practice/_components/module-navigator";
import { MarkCompletedButton } from "@/app/practice/_components/mark-completed-button";
import { LessonModule } from "@repo/schema";

export function SentencesDetail() {
  const { dailyLesson, isLoading: isLessonLoading } = useDailyLesson();
  const { data: sentences, isLoading: isSentenceLoading } =
    useDailyLessonSentences(dailyLesson?._id || "");

  const isLoading = isLessonLoading || isSentenceLoading;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          Sentence{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-orange-400">
            Practice
          </span>
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Practice corporate sentences for professional communication
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 min-w-0">
          <SentenceList sentences={sentences} isLoading={isLoading} />
          {!isLoading && dailyLesson && (sentences?.length ?? 0) > 0 && (
            <div className="mt-10 pt-8 border-t border-border flex justify-center">
              <MarkCompletedButton
                module={LessonModule.SENTENCES}
                label="Sentences"
              />
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="w-full lg:w-72 sticky top-24">
          <ModuleNavigator />
        </div>
      </div>
    </div>
  );
}
