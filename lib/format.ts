import type { ErrorCategory, Flow } from "@/lib/types";

function parts(isoDate: string) {
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export function formatLongDate(isoDate: string) {
  const date = parts(isoDate);
  if (!date) return isoDate;
  return new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatShortDate(isoDate: string) {
  const date = parts(isoDate);
  if (!date) return isoDate;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date);
}

export function formatShare(value: number | null) {
  if (value === null) return "—";
  return `${Math.round(value * 100)}%`;
}

export function formatRate(value: number | null) {
  if (value === null) return "—";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function labelFlow(flow: Flow) {
  if (flow === "written") return "Writing";
  if (flow === "mimic") return "Mimic";
  return "Conversation";
}

export function labelCategory(category: ErrorCategory) {
  return category.replaceAll("_", " ");
}
