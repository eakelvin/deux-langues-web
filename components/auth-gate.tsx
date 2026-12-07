"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ApiError, getApi } from "@/lib/api";
import type { AuthUser } from "@/lib/types";

const AuthContext = createContext<AuthUser | null>(null);

export function useAuthUser() {
  const user = useContext(AuthContext);
  if (!user) {
    throw new Error("useAuthUser must be used inside AuthGate.");
  }
  return user;
}

function loginHref(pathname: string, search: string) {
  const next = `${pathname}${search}`;
  return `/login?next=${encodeURIComponent(next || "/today")}`;
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = search ? `?${search}` : "";

    getApi()
      .me()
      .then((payload) => {
        if (!cancelled) setUser(payload.user);
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        const href = loginHref(pathname, query);
        if (reason instanceof ApiError && reason.status === 401) {
          router.replace(href);
          return;
        }
        router.replace(href);
      });

    return () => {
      cancelled = true;
    };
  }, [pathname, router, search]);

  if (!user) {
    return (
      <main className="mx-auto flex min-h-full w-full max-w-3xl flex-1 items-center px-5 py-8">
        <p className="text-sm text-muted-foreground">One moment.</p>
      </main>
    );
  }

  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}
