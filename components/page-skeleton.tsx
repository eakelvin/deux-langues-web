import { Skeleton } from "@/components/ui/skeleton";

export function AuthPageSkeleton() {
  return (
    <main className="mx-auto flex min-h-full w-full max-w-7xl flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Skeleton className="h-8 w-36" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-4 w-14" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>
      <div className="mx-auto mt-10 w-full max-w-3xl space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-2 w-full max-w-md rounded-full" />
        <div className="space-y-4 pt-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-full max-w-xl" />
          <Skeleton className="h-10 w-[80%] max-w-lg" />
          <Skeleton className="mt-2 h-48 w-full rounded-xl" />
          <Skeleton className="h-12 w-56 rounded-xl" />
        </div>
      </div>
    </main>
  );
}

export function PracticeStepSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-3">
        <Skeleton className="h-10 w-full max-w-xl" />
        <Skeleton className="h-10 w-[80%] max-w-lg" />
      </div>
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-12 w-56 rounded-xl" />
    </div>
  );
}

export function PanelSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-2xl" />
      ))}
    </div>
  );
}

export function LoginFormSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Loading">
      <div className="space-y-3">
        <Skeleton className="h-12 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
    </div>
  );
}
