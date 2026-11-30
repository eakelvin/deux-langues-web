import { ApiError, getApi } from "@/lib/api";
import type { Exercise } from "@/lib/types";

const loads = new Map<string, Promise<Exercise>>();

function remember(kind: "writing" | "mimic", date: string, id: string) {
  sessionStorage.setItem(`dl.${kind}.${date}`, id);
}

function recalled(kind: "writing" | "mimic", date: string) {
  return sessionStorage.getItem(`dl.${kind}.${date}`);
}

function loadExercise(
  kind: "writing" | "mimic",
  date: string,
  create: () => Promise<Exercise>,
  read: (id: string) => Promise<Exercise>,
) {
  const cacheKey = `${kind}:${date}`;
  const pending = loads.get(cacheKey);
  if (pending) return pending;

  const next = (async () => {
    const id = recalled(kind, date);
    if (id) {
      try {
        return await read(id);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 404) throw error;
      }
    }
    const created = await create();
    remember(kind, date, created.id);
    return created;
  })();

  loads.set(cacheKey, next);
  next.catch(() => {
    if (loads.get(cacheKey) === next) loads.delete(cacheKey);
  });
  return next;
}

export function loadWriting(date: string) {
  const api = getApi();
  return loadExercise("writing", date, () => api.createWriting(), (id) => api.getWriting(id));
}

export function loadMimic(date: string) {
  const api = getApi();
  return loadExercise("mimic", date, () => api.createMimic(), (id) => api.getMimic(id));
}
