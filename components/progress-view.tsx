"use client";

import { useEffect, useState } from "react";
import { PanelSkeleton } from "@/components/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { getApi, practiceMessage } from "@/lib/api";
import { formatRate, formatShare, formatShortDate } from "@/lib/format";
import type { Progress } from "@/lib/types";

const WIDTH = 640;
const HEIGHT = 220;
const PAD = { left: 36, right: 36, top: 28, bottom: 36 };

function placePoints(progress: Progress) {
  const rated = progress.days.filter((day) => day.mistakesPer100Words !== null);
  const innerWidth = WIDTH - PAD.left - PAD.right;
  const innerHeight = HEIGHT - PAD.top - PAD.bottom;
  const peak = Math.max(...rated.map((day) => day.mistakesPer100Words ?? 0), 1);
  return rated.map((day, index) => ({
    ...day,
    rate: day.mistakesPer100Words ?? 0,
    x:
      PAD.left +
      (rated.length === 1 ? innerWidth / 2 : (index / (rated.length - 1)) * innerWidth),
    y: PAD.top + (1 - (day.mistakesPer100Words ?? 0) / peak) * innerHeight,
  }));
}

export function ProgressView() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getApi()
      .getProgress()
      .then((loaded) => {
        if (!cancelled) setProgress(loaded);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(practiceMessage(reason));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const points = progress ? placePoints(progress) : [];
  const line = points.map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <section aria-label="Progress" className="flex flex-col gap-8">
      <header>
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Progress</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Mistakes per 100 words, over the last seven days.
        </p>
      </header>

      {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
      {!progress && !error ? (
        <div className="flex flex-col gap-8" aria-busy="true" aria-label="Loading">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-24 rounded-2xl" />
            ))}
          </div>
          <PanelSkeleton rows={1} />
        </div>
      ) : null}

      {progress ? (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Figure label="Days practiced" value={String(progress.daysPracticed)} />
            <Figure label="Mistakes per 100 words" value={formatRate(progress.mistakesPer100Words)} />
            <Figure label="Came back" value={formatShare(progress.repeatShare)} />
            <Figure
              label="Reviewed"
              value={`${progress.reviewed} · ${progress.learned} learned`}
            />
          </dl>

          <div className="rounded-2xl bg-card px-4 py-5 ring-1 ring-foreground/10 sm:px-6">
            {points.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing to chart yet.</p>
            ) : (
              <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={`Mistakes per 100 words, from ${formatShortDate(points[0].date)} to ${formatShortDate(points[points.length - 1].date)}.`}
                preserveAspectRatio="xMidYMid meet"
                className="block h-auto w-full"
              >
                {points.length > 1 ? (
                  <polyline
                    points={line}
                    fill="none"
                    className="stroke-primary"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ) : null}
                {points.map((point) => (
                  <g key={point.date}>
                    <circle cx={point.x} cy={point.y} r="4.5" className="fill-primary" />
                    <text
                      x={point.x}
                      y={point.y - 12}
                      textAnchor="middle"
                      className="fill-foreground text-[13px]"
                    >
                      {formatRate(point.rate)}
                    </text>
                    <text
                      x={point.x}
                      y={HEIGHT - 10}
                      textAnchor="middle"
                      className="fill-muted-foreground text-[12px]"
                    >
                      {formatShortDate(point.date)}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card px-4 py-4 ring-1 ring-foreground/10">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-2 font-heading text-3xl tracking-tight tabular-nums">{value}</dd>
    </div>
  );
}
