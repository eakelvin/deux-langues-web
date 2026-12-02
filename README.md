# DeuxLangues

A quiet place to practice French. The site opens with a short homepage, then sign-in, then one Today screen that walks through the day’s practice in order.

Learning content is in French. The interface is in English.

## Run

The app talks to your practice API at `NEXT_PUBLIC_API_URL`. Put that in `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
```

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Keep the API running so auth and practice endpoints answer.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Routes

| Path | Who it’s for |
| --- | --- |
| `/` | Homepage |
| `/login` | Sign in / sign up |
| `/today` | Daily practice (signed in) |

Auth uses the API’s cookie sessions: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, and `POST /auth/logout`, with `credentials: "include"`.

## Today

Three steps, in order. A day counts once at least one step is saved. The streak and the progress bar come from the practice service.

1. **Topic and writing.** The service sends one French topic. Write up to five lines, then see each correction with a short reason and a full corrected version.
2. **Mimic.** A passage to read aloud. Listen uses a French voice in the browser.
3. **Conversation.** A spoken chat. Starting it opens a realtime session and keeps each turn.

## Also on the menu

- **Notebook.** Mistakes saved from practice, with the correction, the reason, and how often each one has been practiced.
- **Progress.** The last seven days: mistakes per 100 words, how many came back, and how many were reviewed.

## How it’s built

Next.js (App Router), TypeScript, Tailwind CSS, and shadcn/ui. Request types and the client live in `lib/types.ts` and `lib/api.ts`. The browser only knows the service address through `NEXT_PUBLIC_API_URL`.
