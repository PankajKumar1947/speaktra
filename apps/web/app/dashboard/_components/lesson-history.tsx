"use client";

import Link from "next/link";
import { format, differenceInCalendarDays } from "date-fns";
import {
  BookOpen,
  MessageCircle,
  Newspaper,
  CheckCircle2,
  Circle,
  Trophy,
  Clock,
} from "lucide-react";
import { useDailyLessonCompletionHistory } from "@repo/query";
import { LessonHistoryEntry, LessonModule } from "@repo/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/common/empty-state";
import { ProgressBar } from "@/components/common/progress-bar";
import { cn } from "@/lib/utils";

const MODULE_META: {
  module: LessonModule;
  label: string;
  icon: typeof BookOpen;
  countKey: "vocabularies" | "sentences" | "articles";
}[] = [
  {
    module: LessonModule.VOCABULARY,
    label: "Vocabulary",
    icon: BookOpen,
    countKey: "vocabularies",
  },
  {
    module: LessonModule.SENTENCES,
    label: "Sentences",
    icon: MessageCircle,
    countKey: "sentences",
  },
  {
    module: LessonModule.READING,
    label: "Reading",
    icon: Newspaper,
    countKey: "articles",
  },
];

function formatDate(value?: Date | string | null) {
  if (!value) return "—";
  return format(new Date(value), "MMM d, yyyy");
}

function daysLate(entry: LessonHistoryEntry) {
  if (
    entry.timeliness !== "late" ||
    !entry.lessonDate ||
    !entry.lastCompletedAt
  ) {
    return null;
  }
  const days = differenceInCalendarDays(
    new Date(entry.lastCompletedAt),
    new Date(entry.lessonDate),
  );
  return days > 0 ? days : null;
}

function HistoryEntry({ entry }: { entry: LessonHistoryEntry }) {
  const present = MODULE_META.filter(
    ({ countKey }) => entry.contentCounts[countKey] > 0,
  );
  const progress =
    present.length > 0
      ? (entry.completedModules.length / present.length) * 100
      : 0;

  return (
    <li className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-foreground">
            Day {entry.sequenceNumber}
            {entry.theme ? (
              <span className="font-medium text-muted-foreground">
                {" "}
                · {entry.theme}
              </span>
            ) : null}
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">
            {formatDate(entry.lessonDate)} · {entry.domain} · {entry.level}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {entry.isCompleted ? (
            <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
              <CheckCircle2 className="size-3" /> Completed
            </Badge>
          ) : (
            <Badge variant="outline">In progress</Badge>
          )}
          {entry.isCompleted && entry.timeliness === "on-time" && (
            <Badge
              variant="outline"
              className="text-emerald-700 border-emerald-200 dark:text-emerald-400 dark:border-emerald-900/40"
            >
              <Clock className="size-3" /> On time
            </Badge>
          )}
          {entry.isCompleted && entry.timeliness === "late" && (
            <Badge
              variant="outline"
              className="text-amber-700 border-amber-200 dark:text-amber-400 dark:border-amber-900/40"
            >
              <Clock className="size-3" />
              Late{daysLate(entry) ? ` · ${daysLate(entry)}d` : ""}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
        {MODULE_META.map(({ module, label, icon: Icon, countKey }) => {
          const state = entry.modules[module];
          const count = entry.contentCounts[countKey];
          if (count === 0) return null;
          return (
            <span
              key={module}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                state?.completed && state.timeliness === "late"
                  ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-400"
                  : state?.completed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-400"
                    : "border-border bg-muted/50 text-muted-foreground",
              )}
            >
              {state?.completed ? (
                <CheckCircle2 className="size-3.5" />
              ) : (
                <Circle className="size-3.5" />
              )}
              <Icon className="size-3.5" />
              {label} ({count})
              {state?.completed && state.completedAt
                ? ` · ${formatDate(state.completedAt)}`
                : ""}
              {state?.completed && state.timeliness === "on-time"
                ? " · on time"
                : ""}
              {state?.completed && state.timeliness === "late" ? " · late" : ""}
            </span>
          );
        })}
      </div>

      <ProgressBar
        value={progress}
        showLabel
        color={
          entry.isCompleted
            ? entry.timeliness === "late"
              ? "bg-amber-500"
              : "bg-emerald-500"
            : "bg-brand-secondary"
        }
        className="mt-4"
      />
    </li>
  );
}

export function LessonHistory() {
  const { data, isLoading, isError, refetch } =
    useDailyLessonCompletionHistory();

  if (isLoading) {
    return (
      <div className="space-y-4" aria-label="Loading lesson history">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 w-full bg-card animate-pulse rounded-2xl border border-border"
          />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-card border border-border rounded-2xl p-10">
        <EmptyState
          title="Couldn't load your history"
          description="We couldn't load your completed lessons. Please try again."
        />
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  const { stats, history } = data;

  const statCards = [
    { label: "Lessons completed", value: stats.lessonsCompleted, icon: Trophy },
    { label: "Lessons started", value: stats.lessonsStarted, icon: BookOpen },
    {
      label: "Modules completed",
      value: stats.modulesCompleted,
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-card border border-border rounded-2xl p-5 shadow-xl shadow-brand-secondary/5"
          >
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Icon className="size-4 text-brand-secondary" />
              {label}
            </p>
            <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
          </div>
        ))}
      </div>

      <section>
        <h3 className="text-lg font-bold text-foreground mb-4">
          Lesson history
        </h3>
        {history.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10">
            <EmptyState
              title="No lessons completed yet"
              description="Finish a module in your daily lesson and it will show up here."
            />
            <div className="flex justify-center">
              <Link href="/practice">
                <Button className="rounded-full bg-brand-secondary hover:bg-brand-secondary/90 text-white font-bold">
                  Start today&apos;s lesson
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <ul className="space-y-4">
            {history.map((entry) => (
              <HistoryEntry key={entry.dailyLessonId} entry={entry} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
