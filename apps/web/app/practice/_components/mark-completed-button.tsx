"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { toast } from "sonner";
import { useSetDailyLessonModuleCompletion } from "@repo/query";
import { LessonModule } from "@repo/schema";
import { Button } from "@/components/ui/button";
import { useDailyLesson } from "@/context/daily-lesson-context";
import { cn } from "@/lib/utils";

interface MarkCompletedButtonProps {
  module: LessonModule;
  /** e.g. "vocabulary", "sentences", "reading" — used in copy. */
  label?: string;
  className?: string;
}

/**
 * Toggles this user's completion for one module of the currently selected
 * generated lesson. Completion state comes from `dailyLesson.completion`
 * (embedded by the API); the mutation invalidates that query on success.
 */
export function MarkCompletedButton({
  module,
  label,
  className,
}: MarkCompletedButtonProps) {
  const { dailyLesson } = useDailyLesson();
  const { mutate, isPending } = useSetDailyLessonModuleCompletion();

  const completed =
    dailyLesson?.completion?.modules?.[module]?.completed ?? false;
  const dailyLessonId = dailyLesson?._id;

  const handleClick = () => {
    if (!dailyLessonId || isPending) return;
    mutate(
      { dailyLessonId, module, completed: !completed },
      {
        onSuccess: (data) => {
          if (data.isCompleted) {
            toast.success("Lesson completed. Great work!");
          } else if (!completed) {
            toast.success(`${label ?? module} marked as completed`);
          } else {
            toast.success(`${label ?? module} marked as not completed`);
          }
        },
        onError: () => {
          toast.error("Couldn't update completion. Please try again.");
        },
      },
    );
  };

  return (
    <Button
      size="lg"
      onClick={handleClick}
      disabled={!dailyLessonId || isPending}
      variant={completed ? "secondary" : "default"}
      className={cn(
        "rounded-full px-8 font-bold gap-2",
        completed
          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400"
          : "bg-brand-secondary hover:bg-brand-secondary/90 text-white",
        className,
      )}
      aria-pressed={completed}
    >
      {completed ? (
        <>
          Completed
          <CheckCircle2 className="size-5" />
        </>
      ) : (
        <>
          Mark as Completed
          <Circle className="size-5" />
        </>
      )}
    </Button>
  );
}
