"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { useDomains, useUpdateMe } from "@repo/query";
import {
  Domain,
  Goal,
  Level,
  UpdateProfile,
  User,
  userGoals,
  userLevels,
} from "@repo/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";

const selectClassName =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 disabled:opacity-50";

interface EditProfileFormProps {
  user: User;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditProfileForm({
  user,
  onSaved,
  onCancel,
}: EditProfileFormProps) {
  const { updateUser } = useAuth();
  const { mutate, isPending } = useUpdateMe();
  const { data: domains } = useDomains();

  const [name, setName] = useState(user.name ?? "");
  const [domain, setDomain] = useState<Domain | undefined>(user.domain);
  const [level, setLevel] = useState<Level | undefined>(user.level);
  const [goals, setGoals] = useState<Goal[]>(user.goals ?? []);

  const nameError =
    name.trim().length > 0 && name.trim().length < 2
      ? "Name must be at least 2 characters long"
      : null;
  const isValid = name.trim().length >= 2 && !!domain && !!level;

  const toggleGoal = (goal: Goal) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  };

  const handleSave = () => {
    if (!isValid) return;
    const data: UpdateProfile = {
      name: name.trim(),
      domain,
      level,
      goals,
    };
    mutate(data, {
      onSuccess: (savedUser) => {
        updateUser(savedUser);
        toast.success("Profile updated!");
        onSaved();
      },
      onError: (error: Error) => {
        toast.error(error.message || "Failed to update profile");
      },
    });
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="profile-name" className="text-sm font-medium">
            Name
          </label>
          <Input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            disabled={isPending}
          />
          {nameError && <p className="text-xs text-destructive">{nameError}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-domain" className="text-sm font-medium">
            Domain
          </label>
          <select
            id="profile-domain"
            className={selectClassName}
            value={domain ?? ""}
            onChange={(e) => setDomain(e.target.value as Domain)}
            disabled={isPending}
          >
            <option value="" disabled>
              Select domain
            </option>
            {(domains?.length
              ? domains.map((d) => ({ value: d.id, label: d.name }))
              : Object.values(Domain).map((d) => ({ value: d, label: d }))
            ).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="profile-level" className="text-sm font-medium">
            Level
          </label>
          <select
            id="profile-level"
            className={selectClassName}
            value={level ?? ""}
            onChange={(e) => setLevel(e.target.value as Level)}
            disabled={isPending}
          >
            <option value="" disabled>
              Select level
            </option>
            {userLevels.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="text-sm font-medium">Email</span>
          <Input value={user.email} disabled readOnly />
          <p className="text-xs text-muted-foreground">
            Email can&apos;t be changed here.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">Goals</span>
        <div className="flex flex-wrap gap-2">
          {userGoals.map((goal) => {
            const selected = goals.includes(goal.value as Goal);
            return (
              <button
                key={goal.value}
                type="button"
                onClick={() => toggleGoal(goal.value as Goal)}
                disabled={isPending}
                aria-pressed={selected}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50",
                  selected
                    ? "border-brand-secondary bg-brand-secondary/10 text-brand-secondary"
                    : "border-border bg-background text-muted-foreground hover:border-brand-secondary/40 hover:text-foreground",
                )}
              >
                {selected && <Check className="size-3.5" />}
                {goal.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!isValid || isPending}
          className="bg-brand-secondary hover:bg-brand-secondary/90 text-white font-bold"
        >
          {isPending ? "Saving..." : "Save changes"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Changing your domain or level changes which daily lessons you receive.
        Past completions stay in your history.
      </p>
    </form>
  );
}
