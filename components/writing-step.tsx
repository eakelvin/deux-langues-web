"use client";

import { useEffect, useRef, useState } from "react";
import { PracticeStepSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getApi, practiceMessage } from "@/lib/api";
import { loadWriting } from "@/lib/exercises";
import { labelCategory } from "@/lib/format";
import type { Exercise } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_LINES = 5;

function clampLines(value: string) {
  const lines = value.split("\n");
  if (lines.length <= MAX_LINES) return value;
  return lines.slice(0, MAX_LINES).join("\n");
}

export function WritingStep({
  day,
  onContinue,
  onSaved,
}: {
  day: string;
  onContinue: () => void;
  onSaved: () => void;
}) {
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [draft, setDraft] = useState("");
  const [showCorrections, setShowCorrections] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const correctionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadWriting(day)
      .then((loaded) => {
        if (cancelled) return;
        setExercise(loaded);
        setDraft(loaded.response ?? "");
        setShowCorrections(loaded.reply !== null);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(practiceMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, [day]);

  useEffect(() => {
    if (!showCorrections) return;
    correctionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [showCorrections]);

  const lineCount = draft === "" ? 0 : draft.split("\n").length;
  const corrections = exercise?.reply?.corrections ?? [];
  const fullCorrection = exercise?.reply?.correctedText ?? "";

  async function submit() {
    if (!exercise || !draft.trim() || pending) return;
    setPending(true);
    setError(null);
    try {
      const saved = await getApi().submitWriting(exercise.id, draft.trim());
      setExercise(saved);
      setShowCorrections(true);
      onSaved();
    } catch (reason) {
      setError(practiceMessage(reason));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">Writing</p>
        {!exercise && !error ? <PracticeStepSkeleton /> : null}
        {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
        {exercise ? (
          <h1
            lang="fr"
            className="font-heading text-3xl leading-snug tracking-tight sm:text-4xl sm:leading-snug"
          >
            {exercise.prompt}
          </h1>
        ) : null}
      </div>

      {exercise && showCorrections ? (
        <div ref={correctionsRef} className="flex flex-col gap-4">
          {corrections.length > 0 ? (
            <ol className="grid gap-3">
              {corrections.map((item, index) => {
                const changed = item.original !== item.corrected;
                return (
                  <li
                    key={`${item.phrase}-${index}`}
                    className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10"
                  >
                    <p className="text-xs text-muted-foreground">You wrote</p>
                    <p
                      lang="fr"
                      className={cn(
                        "mt-1 leading-relaxed",
                        changed && "text-muted-foreground",
                      )}
                    >
                      {item.original}
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">Corrected</p>
                    <p lang="fr" className="mt-1 font-heading text-base leading-relaxed">
                      {item.corrected}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.explanation}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground capitalize">
                      {labelCategory(item.category)}
                    </p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing to change.</p>
          )}
          {fullCorrection ? (
            <div className="rounded-xl bg-accent px-4 py-4">
              <p className="text-xs text-muted-foreground">Full corrected version</p>
              <p lang="fr" className="mt-2 font-heading text-lg leading-relaxed">
                {fullCorrection}
              </p>
            </div>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-xl text-base"
              onClick={() => setShowCorrections(false)}
            >
              Back to writing
            </Button>
            <Button
              type="button"
              className="h-12 rounded-xl text-base"
              onClick={onContinue}
            >
              Continue
            </Button>
          </div>
        </div>
      ) : null}

      {exercise && !showCorrections ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Textarea
              lang="fr"
              rows={5}
              value={draft}
              aria-label="Your French writing"
              placeholder="Écris ici."
              className="min-h-48 resize-none rounded-xl bg-card px-4 py-4 text-base leading-relaxed ring-1 ring-foreground/10 md:text-base"
              onChange={(event) => setDraft(clampLines(event.target.value))}
              onKeyDown={(event) => {
                if (event.key === "Enter" && lineCount >= MAX_LINES) {
                  event.preventDefault();
                }
              }}
            />
            <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
              <p>Up to five lines.</p>
              <p className="tabular-nums">
                {lineCount} of {MAX_LINES}
              </p>
            </div>
          </div>
          <Button
            type="button"
            className="h-12 w-full rounded-xl text-base sm:w-fit sm:min-w-56 sm:px-8"
            disabled={!draft.trim()}
            loading={pending}
            onClick={() => void submit()}
          >
            {pending ? "Looking it over…" : "Show corrections"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
