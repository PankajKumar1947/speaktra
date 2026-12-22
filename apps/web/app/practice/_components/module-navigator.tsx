"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  MessageCircle,
  Newspaper,
  LayoutDashboard,
  CheckCircle2,
} from "lucide-react";
import { LessonModule } from "@repo/schema";
import { cn } from "@/lib/utils";
import { useDailyLesson } from "@/context/daily-lesson-context";

const modules: {
  name: string;
  href: string;
  icon: typeof BookOpen;
  description: string;
  module: LessonModule;
}[] = [
  {
    name: "Vocabulary",
    href: "/practice/vocabulary",
    icon: BookOpen,
    description: "Learn domain-specific words",
    module: LessonModule.VOCABULARY,
  },
  {
    name: "Sentences",
    href: "/practice/sentences",
    icon: MessageCircle,
    description: "Practice corporate sentences",
    module: LessonModule.SENTENCES,
  },
  {
    name: "Reading",
    href: "/practice/reading",
    icon: Newspaper,
    description: "Business articles & topics",
    module: LessonModule.READING,
  },
];

export function ModuleNavigator() {
  const pathname = usePathname();
  const { dailyLesson } = useDailyLesson();

  return (
    <div className="bg-card border border-border rounded-2xl p-4 shadow-xl shadow-brand-secondary/5 space-y-1 animate-in fade-in slide-in-from-right-4 duration-500">
      <Link
        href="/practice"
        className={cn(
          "group flex items-center gap-3 p-3 rounded-xl transition-all duration-300",
          pathname === "/practice"
            ? "bg-brand-secondary/10 text-brand-secondary ring-1 ring-brand-secondary/20 shadow-sm"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <div
          className={cn(
            "p-2 rounded-lg transition-colors duration-300",
            pathname === "/practice"
              ? "bg-brand-secondary text-white"
              : "bg-muted text-muted-foreground group-hover:bg-background",
          )}
        >
          <LayoutDashboard className="size-4" />
        </div>
        <div>
          <p className="text-sm font-bold leading-none">Dashboard</p>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
            Back to practice overview
          </p>
        </div>
      </Link>

      {modules.map((module) => {
        const isActive = pathname.startsWith(module.href);
        const Icon = module.icon;

        return (
          <Link
            key={module.name}
            href={module.href}
            className={cn(
              "group flex items-center gap-3 p-3 rounded-xl transition-all duration-300",
              isActive
                ? "bg-brand-secondary/10 text-brand-secondary ring-1 ring-brand-secondary/20 shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <div
              className={cn(
                "p-2 rounded-lg transition-colors duration-300",
                isActive
                  ? "bg-brand-secondary text-white"
                  : "bg-muted text-muted-foreground group-hover:bg-background",
              )}
            >
              <Icon className="size-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold leading-none flex items-center gap-1.5">
                {module.name}
                {dailyLesson?.completion?.modules?.[module.module]
                  ?.completed && (
                  <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                {module.description}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
