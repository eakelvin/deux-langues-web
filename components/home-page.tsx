"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getApi } from "@/lib/api";

const steps = [
  {
    title: "Write",
    text: "Answer one French topic in a few lines. Get a gentle correction back.",
  },
  {
    title: "Mimic",
    text: "Listen to a short passage, then read it yourself at your own pace.",
  },
  {
    title: "Speak",
    text: "Have a spoken chat in French. Finish when you’ve had enough for the day.",
  },
] as const;

export function HomePage() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getApi()
      .me()
      .then(() => {
        if (!cancelled) setSignedIn(true);
      })
      .catch(() => {
        if (!cancelled) setSignedIn(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_oklch(0.94_0.03_75)_0%,_transparent_55%),linear-gradient(180deg,_oklch(0.97_0.02_85)_0%,_oklch(0.94_0.025_70)_45%,_oklch(0.92_0.03_55)_100%)]"
      />
      <div
        aria-hidden="true"
        className="home-drift pointer-events-none absolute -top-24 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-[oklch(0.88_0.05_55_/_0.45)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="home-drift-slow pointer-events-none absolute bottom-[-8%] left-[-12%] h-[22rem] w-[22rem] rounded-full bg-[oklch(0.9_0.04_80_/_0.5)] blur-3xl"
      />

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
        <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
          <p className="font-heading text-2xl tracking-tight">DeuxLangues</p>
          <nav className="flex items-center gap-5 text-sm">
            {signedIn ? (
              <Link
                href="/today"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Today
              </Link>
            ) : (
              <Link
                href="/login"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Sign in
              </Link>
            )}
          </nav>
        </header>

        <section className="flex flex-1 flex-col justify-center py-16 sm:py-20 lg:py-24">
          <p className="home-rise font-heading text-5xl tracking-tight sm:text-6xl lg:text-7xl">
            DeuxLangues
          </p>
          <h1 className="home-rise-delay mt-6 max-w-2xl font-heading text-3xl leading-snug tracking-tight sm:text-4xl sm:leading-snug">
            A quiet daily practice for French.
          </h1>
          <p className="home-rise-delay-2 mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            One screen walks you through writing, listening, and speaking — so you
            never have to decide where to start.
          </p>
          <div className="home-rise-delay-3 mt-10">
            <Link
              href={signedIn ? "/today" : "/login"}
              className="inline-flex h-14 items-center justify-center rounded-xl bg-primary px-8 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/80"
            >
              {signedIn ? "Continue today’s practice" : "Start practicing"}
            </Link>
          </div>
        </section>

        <section className="border-t border-foreground/10 py-14 sm:py-16" aria-label="How it works">
          <h2 className="font-heading text-2xl tracking-tight sm:text-3xl">
            Three steps. One day.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Finish what you can. A missed day resets quietly — no guilt, no scoreboard
            shouting.
          </p>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-2">
                <p className="text-sm text-muted-foreground tabular-nums">
                  {index + 1}
                </p>
                <p className="font-heading text-xl tracking-tight">{step.title}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-foreground/10 py-14 sm:py-16" aria-label="Also nearby">
          <h2 className="font-heading text-2xl tracking-tight sm:text-3xl">
            Keep what you miss.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Phrases land in a notebook for later review. Progress stays simple: how
            often mistakes show up, and how often you come back to them.
          </p>
        </section>

        <footer className="mt-auto border-t border-foreground/10 pt-8 pb-2 text-sm text-muted-foreground">
          Made for steady practice, not for racing a leaderboard.
        </footer>
      </div>
    </main>
  );
}
