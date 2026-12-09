"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { getApi, practiceMessage } from "@/lib/api";
import type { AuthUser } from "@/lib/types";

function initialsFor(user: AuthUser) {
  const parts = user.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  if (parts[0] && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (parts[0]) return parts[0].slice(0, 1).toUpperCase();
  return user.email.slice(0, 1).toUpperCase();
}

export function UserMenu({ user }: { user: AuthUser }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initials = initialsFor(user);

  async function signOut() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await getApi().logout();
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(practiceMessage(reason));
      setPending(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar size="sm">
          <AvatarFallback className="bg-secondary font-medium text-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2">
            <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
            <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pending}
          onClick={() => void signOut()}
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          {pending ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
        {error ? (
          <p className="px-2 py-1.5 text-xs text-muted-foreground">{error}</p>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
