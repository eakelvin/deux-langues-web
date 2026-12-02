"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ApiError, getApi, practiceMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

const fieldClass =
  "h-12 w-full rounded-xl border border-input bg-card px-4 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const nextPath = nextParam && nextParam.startsWith("/") ? nextParam : "/today";
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setNote(null);
    try {
      const api = getApi();
      if (mode === "signup") {
        await api.register({ name: name.trim(), email: email.trim(), password });
        setNote("Account created. Signing you in…");
      }
      await api.login({ email: email.trim(), password });
      router.replace(nextPath);
      router.refresh();
    } catch (reason) {
      setNote(null);
      if (reason instanceof ApiError && reason.status === 409) {
        setError("That email is already registered. Sign in instead.");
      } else {
        setError(practiceMessage(reason));
      }
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">
          {mode === "signin" ? "Sign in" : "Create an account"}
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
          {mode === "signin"
            ? "Welcome back. Pick up today’s practice when you’re ready."
            : "A few details, then you’re in for the daily French practice."}
        </p>
      </div>

      <div className="flex gap-4 text-sm">
        <button
          type="button"
          className={cn(
            mode === "signin" ? "font-medium text-foreground" : "text-muted-foreground",
          )}
          onClick={() => {
            setMode("signin");
            setError(null);
            setNote(null);
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          className={cn(
            mode === "signup" ? "font-medium text-foreground" : "text-muted-foreground",
          )}
          onClick={() => {
            setMode("signup");
            setError(null);
            setNote(null);
          }}
        >
          Sign up
        </button>
      </div>

      <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
        {mode === "signup" ? (
          <label className="flex flex-col gap-2 text-sm">
            <span className="text-muted-foreground">Name</span>
            <input
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldClass}
            />
          </label>
        ) : null}
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Email</span>
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-muted-foreground">Password</span>
          <input
            required
            type="password"
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={fieldClass}
          />
        </label>

        {error ? <p className="text-sm text-muted-foreground">{error}</p> : null}
        {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}

        <Button
          type="submit"
          className="h-14 rounded-xl text-base"
          disabled={pending}
        >
          {pending
            ? mode === "signup"
              ? "Creating account…"
              : "Signing in…"
            : mode === "signup"
              ? "Create account"
              : "Sign in"}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        <Link href="/" className="underline-offset-4 hover:underline">
          Back to the homepage
        </Link>
      </p>
    </div>
  );
}
