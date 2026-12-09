"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { getApi, practiceMessage } from "@/lib/api";
import { connectRealtime, type RealtimeConnection } from "@/lib/realtime";
import type { TurnRole } from "@/lib/types";

type ShownTurn = {
  id: string;
  role: TurnRole;
  content: string;
};

export function ConversationStep({
  onBack,
  onSaved,
  onOpenNotebook,
  onOpenProgress,
  doneCount,
  streakDays,
}: {
  onBack: () => void;
  onSaved: () => void | Promise<unknown>;
  onOpenNotebook: () => void;
  onOpenProgress: () => void;
  doneCount: number;
  streakDays: number | null;
}) {
  const [phase, setPhase] = useState<"ready" | "connecting" | "live" | "ended">("ready");
  const [turns, setTurns] = useState<ShownTurn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dueCount, setDueCount] = useState(0);
  const connectionRef = useRef<RealtimeConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<string | null>(null);
  const seenRef = useRef(new Set<string>());
  const generation = useRef(0);
  const savedRef = useRef(onSaved);
  savedRef.current = onSaved;

  function stopLine() {
    generation.current += 1;
    connectionRef.current?.close();
    connectionRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  useEffect(() => {
    return () => {
      stopLine();
    };
  }, []);

  function remember(role: TurnRole, content: string, itemId: string) {
    if (seenRef.current.has(itemId)) return;
    seenRef.current.add(itemId);
    setTurns((current) => [...current, { id: itemId, role, content }]);
    const sessionId = sessionRef.current;
    if (!sessionId) return;
    void getApi()
      .addTurn(sessionId, role, content)
      .then(() => savedRef.current())
      .catch((reason: unknown) => setError(practiceMessage(reason)));
  }

  async function start() {
    if (phase === "connecting" || phase === "live") return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser can't use the microphone yet.");
      return;
    }
    const mine = generation.current + 1;
    generation.current = mine;
    setError(null);
    setTurns([]);
    seenRef.current = new Set();
    setPhase("connecting");
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      if (mine !== generation.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const session = await getApi().createConversation();
      if (mine !== generation.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      sessionRef.current = session.id;
      const connection = await connectRealtime(session.clientSecret, stream, remember);
      streamRef.current = null;
      if (mine !== generation.current) {
        connection.close();
        return;
      }
      connectionRef.current = connection;
      setPhase("live");
    } catch (reason) {
      stream?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (mine !== generation.current) return;
      setPhase("ready");
      setError(
        reason instanceof Error && reason.message === "The conversation line didn't open."
          ? reason.message
          : reason instanceof DOMException
            ? "The microphone stayed closed. Allow it in the browser, then try again."
            : practiceMessage(reason),
      );
    }
  }

  function finish() {
    stopLine();
    setPhase("ended");
    void Promise.resolve(savedRef.current());
    void getApi()
      .dueReviews()
      .then((reviews) => setDueCount(reviews.items.length))
      .catch(() => setDueCount(0));
  }

  const streakLine =
    streakDays === null
      ? `${doneCount} of 3 done`
      : streakDays === 1
        ? `${doneCount} of 3 done · 1 day in a row`
        : `${doneCount} of 3 done · ${streakDays} days in a row`;

  if (phase === "ended") {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-3xl leading-snug tracking-tight sm:text-4xl">
            That’s today’s practice.
          </h2>
          <p className="text-sm text-muted-foreground">{streakLine}</p>
        </div>

        {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}

        <div className="flex flex-col gap-3">
          {dueCount > 0 ? (
            <Button
              type="button"
              className="h-14 rounded-xl text-base"
              onClick={onOpenNotebook}
            >
              Review a note
            </Button>
          ) : null}
          <Button
            type="button"
            className={dueCount > 0 ? "h-12 rounded-xl text-base" : "h-14 rounded-xl text-base"}
            variant={dueCount > 0 ? "outline" : "default"}
            onClick={onOpenProgress}
          >
            See progress
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-12 rounded-xl text-base"
            onClick={() => void start()}
          >
            Speak again
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-12 rounded-xl text-base sm:w-fit sm:px-8"
            onClick={onBack}
          >
            Back to mimic
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="font-heading text-xl leading-snug font-medium sm:text-2xl">
            Conversation
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          Speak in French. I’ll answer when you finish a thought, and the notes come after.
        </p>
        {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}

        <div className="flex flex-col gap-3" aria-live="polite">
          {turns.map((turn) =>
            turn.role === "user" ? (
              <p
                key={turn.id}
                lang="fr"
                className="max-w-[85%] self-end rounded-2xl bg-accent px-4 py-3 font-heading text-lg leading-relaxed"
              >
                <span className="mb-1 block font-sans text-xs text-muted-foreground">You</span>
                {turn.content}
              </p>
            ) : (
              <div
                key={turn.id}
                className="max-w-[85%] self-start rounded-2xl bg-secondary/80 px-4 py-3"
              >
                <p className="text-xs text-muted-foreground">Partner</p>
                <p lang="fr" className="mt-1 font-heading text-lg leading-relaxed">
                  {turn.content}
                </p>
              </div>
            ),
          )}
        </div>

        {phase === "live" ? (
          <p className="text-sm text-muted-foreground">Listening. Take your time.</p>
        ) : null}
        {phase === "connecting" ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner />
            Opening the line…
          </p>
        ) : null}

        <div className="flex flex-col gap-3">
          {phase === "ready" ? (
            <Button
              type="button"
              className="h-14 rounded-xl text-base"
              onClick={() => void start()}
            >
              Start
            </Button>
          ) : null}
          {phase === "connecting" ? (
            <Button type="button" className="h-14 rounded-xl text-base" loading>
              Opening…
            </Button>
          ) : null}
          {phase === "live" ? (
            <Button
              type="button"
              variant="outline"
              className="h-12 rounded-xl text-base"
              onClick={finish}
            >
              Finish
            </Button>
          ) : null}
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-12 rounded-xl text-base sm:w-fit sm:px-8"
          onClick={() => {
            stopLine();
            onBack();
          }}
        >
          Back to mimic
        </Button>
      </CardContent>
    </Card>
  );
}
