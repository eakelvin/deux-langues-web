"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { ConversationStep } from "@/components/conversation-step";
import { MimicStep } from "@/components/mimic-step";
import { NotebookView } from "@/components/notebook-view";
import { ProgressView } from "@/components/progress-view";
import { useAuthUser } from "@/components/auth-gate";
import { UserMenu } from "@/components/user-menu";
import { WritingStep } from "@/components/writing-step";
import { PracticeStepSkeleton } from "@/components/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { getApi, practiceMessage } from "@/lib/api";
import { formatLongDate } from "@/lib/format";
import type { Streak } from "@/lib/types";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function TodayScreen() {
  const user = useAuthUser();
  const [place, setPlace] = useState<"today" | "notebook" | "progress">("today");
  const [view, setView] = useState<"writing" | "mimic" | "conversation">("writing");
  const [streak, setStreak] = useState<Streak | null>(null);
  const [streakError, setStreakError] = useState<string | null>(null);
  const practiceRef = useRef<HTMLElement>(null);

  const refreshStreak = useCallback(() => {
    return getApi()
      .getStreak()
      .then((loaded) => {
        setStreak(loaded);
        setStreakError(null);
      })
      .catch((reason: unknown) => setStreakError(practiceMessage(reason)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    getApi()
      .getStreak()
      .then((loaded) => {
        if (!cancelled) setStreak(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setStreakError(practiceMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (view === "writing") return;
    practiceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  const writingDone = streak?.flows.written ?? false;
  const mimicDone = streak?.flows.mimic ?? false;
  const conversationDone = streak?.flows.conversation ?? false;
  const doneCount = (writingDone ? 1 : 0) + (mimicDone ? 1 : 0) + (conversationDone ? 1 : 0);
  const streakLabel =
    streak === null
      ? null
      : streak.streak === 1
        ? "1 day"
        : `${streak.streak} days`;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <Link href="/" className="font-heading text-2xl tracking-tight">
          DeuxLangues
        </Link>
        <nav aria-label="Sections" className="flex flex-wrap items-center gap-6">
          {(
            [
              ["today", "Today"],
              ["notebook", "Notebook"],
              ["progress", "Progress"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={cn(
                "text-sm",
                place === id ? "font-medium text-foreground" : "text-muted-foreground",
              )}
              aria-current={place === id ? "page" : undefined}
              onClick={() => setPlace(id)}
            >
              {label}
            </button>
          ))}
          <UserMenu user={user} />
        </nav>
      </div>

      {place === "notebook" ? (
        <div className="mt-10">
          <NotebookView />
        </div>
      ) : place === "progress" ? (
        <div className="mt-10">
          <ProgressView />
        </div>
      ) : (
        <div className="mx-auto mt-10 w-full max-w-3xl">
          <header className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {streak ? (
                <p>{formatLongDate(streak.date)}</p>
              ) : (
                <Skeleton className="h-4 w-36" />
              )}
              {streakLabel ? (
                <>
                  <span aria-hidden="true">·</span>
                  <p>
                    <span className="tabular-nums text-foreground">{streakLabel}</span>
                    {" "}
                    in a row
                  </p>
                </>
              ) : null}
            </div>

            {streakError ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-muted-foreground">{streakError}</p>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-xl px-3"
                  onClick={() => void refreshStreak()}
                >
                  Try again
                </Button>
              </div>
            ) : null}

            <section aria-label="Today's progress" className="max-w-md">
              <Progress
                value={doneCount}
                max={3}
                aria-label="Steps done today"
                getAriaValueText={() => `${doneCount} of 3 steps`}
              >
                <ProgressLabel className="font-normal">Done today</ProgressLabel>
                <ProgressValue>{() => `${doneCount} of 3`}</ProgressValue>
              </Progress>
              <ol className="mt-2 grid grid-cols-3 text-xs">
                <li className={writingDone ? "text-primary" : "text-foreground"}>
                  Writing
                </li>
                <li
                  className={cn(
                    "text-center",
                    mimicDone
                      ? "text-primary"
                      : view === "mimic"
                        ? "text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  Mimic
                </li>
                <li
                  className={cn(
                    "text-right",
                    conversationDone
                      ? "text-primary"
                      : view === "conversation"
                        ? "text-foreground"
                        : "text-muted-foreground",
                  )}
                >
                  Conversation
                </li>
              </ol>
            </section>
          </header>

          <section
            ref={practiceRef}
            className="mt-8 scroll-mt-8"
            aria-label={
              view === "writing"
                ? "Topic and writing"
                : view === "mimic"
                  ? "Mimic"
                  : "Conversation"
            }
          >
            {!streak && !streakError ? <PracticeStepSkeleton /> : null}
            {streak && view === "writing" ? (
              <WritingStep
                day={streak.date}
                onContinue={() => setView("mimic")}
                onSaved={() => void refreshStreak()}
              />
            ) : null}
            {streak && view === "mimic" ? (
              <MimicStep
                day={streak.date}
                onBack={() => setView("writing")}
                onContinue={() => setView("conversation")}
                onSaved={() => void refreshStreak()}
              />
            ) : null}
            {streak && view === "conversation" ? (
              <ConversationStep
                doneCount={doneCount}
                streakDays={streak.streak}
                onBack={() => setView("mimic")}
                onSaved={refreshStreak}
                onOpenNotebook={() => setPlace("notebook")}
                onOpenProgress={() => setPlace("progress")}
              />
            ) : null}
          </section>
        </div>
      )}
    </main>
  );
}
