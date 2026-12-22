"use client";

import { UserProfileCard } from "./user-profile-card";
import { LessonHistory } from "./lesson-history";

export function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
          Your{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-orange-400">
            Dashboard
          </span>
        </h2>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Your profile, goals, and the daily lessons you&apos;ve completed.
        </p>
      </div>

      <UserProfileCard />
      <LessonHistory />
    </div>
  );
}
