import { Suspense } from "react";
import { AuthGate } from "@/components/auth-gate";

export default function TodayLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-full w-full max-w-3xl flex-1 items-center px-5 py-8">
          <p className="text-sm text-muted-foreground">One moment.</p>
        </main>
      }
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
