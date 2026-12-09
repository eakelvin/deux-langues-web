import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { LoginFormSkeleton } from "@/components/page-skeleton";

export default function LoginPage() {
  return (
    <main className="relative mx-auto flex min-h-full w-full max-w-lg flex-1 flex-col px-5 py-8 sm:px-8 lg:py-12">
      <p className="font-heading text-2xl tracking-tight">DeuxLangues</p>
      <div className="mt-16 flex flex-1 flex-col justify-center pb-16">
        <Suspense fallback={<LoginFormSkeleton />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
