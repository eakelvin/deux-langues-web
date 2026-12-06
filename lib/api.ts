import type {
  AuthUser,
  Conversation,
  ConversationSession,
  ConversationTurn,
  DueReview,
  ErrorCategory,
  Exercise,
  Flow,
  Note,
  Progress,
  ReviewAnswer,
  ReviewResult,
  Streak,
  TurnRole,
} from "@/lib/types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function practiceMessage(error: unknown) {
  if (error instanceof ApiError && error.message) return error.message;
  return "The practice service didn't answer. Try again in a moment.";
}

function normalizeBaseUrl(baseUrl: string) {
  const trimmed = baseUrl.trim().replace(/\/$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function createApi(baseUrl: string) {
  const root = normalizeBaseUrl(baseUrl);

  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${root}${path}`, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { message?: string } | null;
      throw new ApiError(response.status, payload?.message ?? response.statusText);
    }
    if (response.status === 204) return undefined as T;
    const text = await response.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  }

  return {
    register: (input: { name: string; email: string; password: string }) =>
      request<{ user: AuthUser }>("POST", "/auth/register", input),

    login: (input: { email: string; password: string }) =>
      request<{ user: AuthUser }>("POST", "/auth/login", input),

    me: () => request<{ user: AuthUser }>("GET", "/auth/me"),

    logout: () => request<{ message: string }>("POST", "/auth/logout"),

    /** Start a written exercise and receive its topic. */
    createWriting: () => request<Exercise>("POST", "/writing"),

    /** Read a written exercise, including any saved text and correction. */
    getWriting: (id: string) => request<Exercise>("GET", `/writing/${id}`),

    /** Save the learner's text and return the correction. */
    submitWriting: (id: string, text: string) =>
      request<Exercise>("POST", `/writing/${id}`, { text }),

    /** Start a mimic exercise and receive the passage to read. */
    createMimic: () => request<Exercise>("POST", "/mimic"),

    /** Read a mimic exercise and its saved transcript. */
    getMimic: (id: string) => request<Exercise>("GET", `/mimic/${id}`),

    /** Save the browser transcript of a reading. */
    recordMimic: (id: string, transcript: string) =>
      request<Exercise>("POST", `/mimic/${id}`, { transcript }),

    /** Open a realtime conversation and receive a short-lived client secret. */
    createConversation: () => request<ConversationSession>("POST", "/conversations"),

    /** Read a conversation and its turns, oldest first. */
    getConversation: (id: string) => request<Conversation>("GET", `/conversations/${id}`),

    /** Store one user or assistant turn on a conversation. */
    addTurn: (id: string, role: TurnRole, content: string) =>
      request<ConversationTurn>("POST", `/conversations/${id}/turns`, { role, content }),

    /** Read today's streak and which of the three flows are done. */
    getStreak: () => request<Streak>("GET", "/streak"),

    /** List mistakes, optionally filtered by flow and category. */
    listNotes: (filter?: { flow?: Flow; category?: ErrorCategory }) => {
      const params = new URLSearchParams();
      if (filter?.flow) params.set("flow", filter.flow);
      if (filter?.category) params.set("category", filter.category);
      const query = params.size > 0 ? `?${params}` : "";
      return request<{ notes: Note[] }>("GET", `/notes${query}`);
    },

    /** List mistakes due for review today. The fix is not included. */
    dueReviews: () => request<{ date: string; items: DueReview[] }>("GET", "/reviews"),

    /** Store a review answer and the learner's own correct or incorrect rating. */
    answerReview: (id: string, result: ReviewResult, answer: string) =>
      request<ReviewAnswer>("POST", `/reviews/${id}`, { result, answer }),

    /** Read the last seven days of practice. */
    getProgress: () => request<Progress>("GET", "/progress"),
  };
}

export type Api = ReturnType<typeof createApi>;

let cached: { baseUrl: string; api: Api } | null = null;

export function getApi() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new ApiError(0, "The practice service address is not set.");
  }
  if (!cached || cached.baseUrl !== baseUrl) {
    cached = { baseUrl, api: createApi(baseUrl) };
  }
  return cached.api;
}
