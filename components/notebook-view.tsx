"use client";

import { useEffect, useState } from "react";
import { PanelSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getApi, practiceMessage } from "@/lib/api";
import { formatShortDate, labelCategory, labelFlow } from "@/lib/format";
import type { DueReview, Note, ReviewAnswer, ReviewResult } from "@/lib/types";

export function NotebookView() {
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [due, setDue] = useState<DueReview[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<DueReview[] | null>(null);
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState("");
  const [outcome, setOutcome] = useState<ReviewAnswer | null>(null);
  const [pending, setPending] = useState<ReviewResult | null>(null);

  function load() {
    setError(null);
    return Promise.all([getApi().listNotes(), getApi().dueReviews()])
      .then(([listed, reviews]) => {
        setNotes(listed.notes);
        setDue(reviews.items);
      })
      .catch((reason: unknown) => setError(practiceMessage(reason)));
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([getApi().listNotes(), getApi().dueReviews()])
      .then(([listed, reviews]) => {
        if (cancelled) return;
        setNotes(listed.notes);
        setDue(reviews.items);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(practiceMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const current = queue?.[index] ?? null;
  const reviewDone = queue !== null && index >= queue.length;

  function startReview() {
    if (!due || due.length === 0) return;
    setQueue(due);
    setIndex(0);
    setAttempt("");
    setOutcome(null);
  }

  async function answer(result: ReviewResult) {
    if (!current || !attempt.trim() || pending) return;
    setPending(result);
    setError(null);
    try {
      const saved = await getApi().answerReview(current.id, result, attempt.trim());
      setOutcome(saved);
    } catch (reason) {
      setError(practiceMessage(reason));
    } finally {
      setPending(null);
    }
  }

  function nextItem() {
    setOutcome(null);
    setAttempt("");
    setIndex((value) => value + 1);
  }

  return (
    <section aria-label="Notebook" className="flex flex-col gap-6">
      <header>
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Notebook</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Phrases from your practice, with the correction beside them.
        </p>
      </header>

      {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
      {notes === null && !error ? <PanelSkeleton rows={4} /> : null}

      {queue ? (
        <div className="rounded-2xl bg-card px-5 py-6 ring-1 ring-foreground/10 sm:px-8">
          {reviewDone ? (
            <div className="flex flex-col gap-4">
              <p className="font-heading text-2xl">That’s the set.</p>
              <Button
                type="button"
                variant="outline"
                className="h-12 w-fit rounded-xl px-6 text-base"
                onClick={() => {
                  setQueue(null);
                  void load();
                }}
              >
                Back to the list
              </Button>
            </div>
          ) : current ? (
            <div className="flex flex-col gap-5">
              <p className="text-sm text-muted-foreground">
                {index + 1} of {queue.length}
              </p>
              <p className="text-sm capitalize text-muted-foreground">
                {labelFlow(current.flow)} · {labelCategory(current.category)}
              </p>
              <p lang="fr" className="font-heading text-3xl leading-snug">
                {current.phrase}
              </p>
              <p lang="fr" className="text-muted-foreground">
                {current.original}
              </p>
              {outcome ? (
                <>
                  <p lang="fr" className="font-heading text-xl leading-relaxed">
                    {outcome.corrected}
                  </p>
                  <p className="text-muted-foreground">{outcome.explanation}</p>
                  <Button
                    type="button"
                    className="h-12 w-fit rounded-xl px-6 text-base"
                    onClick={nextItem}
                  >
                    Next
                  </Button>
                </>
              ) : (
                <>
                  <Textarea
                    lang="fr"
                    rows={3}
                    value={attempt}
                    aria-label="Your correction"
                    placeholder="Écris la correction."
                    className="min-h-24 resize-none px-3 py-3 text-base leading-relaxed md:text-base"
                    onChange={(event) => setAttempt(event.target.value)}
                  />
                  <div className="flex flex-wrap gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 rounded-xl px-6 text-base"
                      disabled={!attempt.trim() || pending !== null}
                      loading={pending === "incorrect"}
                      onClick={() => void answer("incorrect")}
                    >
                      Not yet
                    </Button>
                    <Button
                      type="button"
                      className="h-12 rounded-xl px-6 text-base"
                      disabled={!attempt.trim() || pending !== null}
                      loading={pending === "correct"}
                      onClick={() => void answer("correct")}
                    >
                      I had it
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      ) : notes ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              className="ml-auto h-10 rounded-xl px-4"
              onClick={startReview}
              disabled={!due || due.length === 0}
            >
              Review{due ? ` ${due.length}` : ""}
            </Button>
          </div>
          {notes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing here yet.</p>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className="flex flex-col gap-3 rounded-2xl bg-card px-4 py-4 ring-1 ring-foreground/10"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p lang="fr" className="font-heading text-xl">
                      {note.phrase}
                    </p>
                    <p className="shrink-0 text-sm text-muted-foreground">
                      {formatShortDate(note.createdAt)}
                    </p>
                  </div>
                  <p className="text-sm capitalize text-muted-foreground">
                    {labelFlow(note.flow)} · {labelCategory(note.category)}
                  </p>
                  <p lang="fr" className="leading-relaxed">
                    {note.corrected}
                  </p>
                  <p className="text-sm text-muted-foreground">{note.explanation}</p>
                  <p className="mt-auto text-sm text-muted-foreground tabular-nums">
                    Practiced {note.repeats}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </section>
  );
}
