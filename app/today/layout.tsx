import { Suspense } from "react";
import { AuthGate } from "@/components/auth-gate";
import { AuthPageSkeleton } from "@/components/page-skeleton";

export default function TodayLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AuthPageSkeleton />}>
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
