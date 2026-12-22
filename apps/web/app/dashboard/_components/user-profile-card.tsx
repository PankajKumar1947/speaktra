"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
  Mail,
  CalendarDays,
  Briefcase,
  BarChart3,
  Target,
  ShieldCheck,
  Pencil,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoadingState } from "@/components/common/loading-state";
import { useAuth } from "@/context/auth-context";
import { EditProfileForm } from "./edit-profile-form";

function initials(name?: string) {
  if (!name) return "?";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function titleCase(value?: string) {
  if (!value) return "—";
  return value.charAt(0).toUpperCase() + value.slice(1).replace(/_/g, " ");
}

export function UserProfileCard() {
  const { user, loginData, isReady } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!isReady) {
    return <LoadingState text="Loading your profile..." />;
  }

  if (!user) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
        Couldn&apos;t load your profile. Please refresh the page.
      </div>
    );
  }

  const onboardingCompleted =
    loginData?.onboardingCompleted ??
    (user as { onboardingCompleted?: boolean }).onboardingCompleted ??
    false;
  const memberSince = user.createdAt
    ? format(new Date(user.createdAt), "MMM d, yyyy")
    : "—";
  const goals = user.goals ?? [];

  const details = [
    { icon: Mail, label: "Email", value: user.email },
    { icon: Briefcase, label: "Domain", value: titleCase(user.domain) },
    { icon: BarChart3, label: "Level", value: titleCase(user.level) },
    { icon: CalendarDays, label: "Member since", value: memberSince },
  ];

  return (
    <section className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-xl shadow-brand-secondary/5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <Avatar size="lg" className="size-16 text-xl">
          <AvatarFallback className="text-lg font-bold bg-brand-secondary/10 text-brand-secondary">
            {initials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground truncate">
              {user.name}
            </h2>
            {user.role && (
              <Badge variant="secondary">{titleCase(user.role)}</Badge>
            )}
            {onboardingCompleted && (
              <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                <ShieldCheck className="size-3" /> Onboarding complete
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setIsEditing(true)}
          className="shrink-0 gap-2 rounded-full font-bold"
        >
          <Pencil className="size-4" />
          Edit profile
        </Button>
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader className="items-center text-center">
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Update your name, domain, level, and learning goals.
            </DialogDescription>
          </DialogHeader>
          {isEditing && (
            <EditProfileForm
              user={user}
              onSaved={() => setIsEditing(false)}
              onCancel={() => setIsEditing(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6">
        {details.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="rounded-xl bg-muted/50 border border-border px-4 py-3"
          >
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Icon className="size-3.5" />
              {label}
            </p>
            <p className="mt-1 font-semibold text-foreground truncate">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-muted/50 border border-border px-4 py-3">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Target className="size-3.5" />
          Goals
        </p>
        {goals.length > 0 ? (
          <div className="flex flex-wrap gap-2 mt-2">
            {goals.map((goal) => (
              <Badge key={goal} variant="outline">
                {titleCase(goal)}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">No goals set yet</p>
        )}
      </div>
    </section>
  );
}
