# Chhotu — AI Shopping Assistant

Chhotu is a chat-based shopping assistant for Indian shoppers. You describe a
problem (e.g. "back pain while sitting"), Chhotu asks one clarifying
question, then recommends real Amazon India products with an explanation of
why each one fits.

## How the chat flow works

1. **First message** — the AI asks exactly one short clarifying question
   (e.g. budget, home vs. office, how long the problem has lasted) and offers
   tappable quick-reply chips. No products yet.
2. **Every message after that** — the AI turns the conversation into a search
   query, the backend calls a real Amazon India product-search API, and a
   second AI call picks 2–3 of those *real* results and writes a short reason
   for each. It can only choose from the real search results — it never
   invents a title, price, or image.
3. The chat shows the real product photo, price, rating, and a **"View on
   Amazon"** link to the actual listing.

Whether to clarify or search is decided in code (by counting user turns),
not left to the model's judgement — this guarantees exactly one clarifying
round every time.

## Architecture

- **Frontend** — Vite + React + TypeScript + Tailwind + shadcn/ui
  (`src/`). Routes: `/` (landing), `/chat` (AI chat), `/results` (static
  demo results page).
- **Chat backend** — two implementations of the same `/api/chat` contract,
  since local dev and Vercel use different runtimes:
  - `backend/server.js` — Express server for local dev (`http://localhost:5000`)
  - `api/chat.ts` — Vercel serverless function for production
- **AI model** — Claude, called through [CometAPI](https://api.cometapi.com)'s
  OpenAI-compatible `/chat/completions` endpoint.
- **Real product data** — RapidAPI's "Real-Time Amazon Data" API
  (`real-time-amazon-data.p.rapidapi.com`), searched with `country=IN`.

```
src/pages/Index.tsx        landing page
src/pages/ChatPage.tsx     chat UI — sends full conversation history to /api/chat
src/pages/ResultsPage.tsx  static demo results page (not wired to chat state)
src/lib/ai.ts              frontend helper that calls /api/chat
backend/server.js          local Express dev server
api/chat.ts                Vercel serverless function (production)
vite.config.ts             dev-only proxy: /api -> http://localhost:5000
```

## Setup

### Prerequisites

- Node 18+
- A [CometAPI](https://api.cometapi.com) key with Claude access
- A [RapidAPI](https://rapidapi.com) key, subscribed to the **Real-Time
  Amazon Data** API's free/Basic plan

### Environment variables

Create `backend/.env` for local dev:

```
COMETAPI_KEY=your-cometapi-key
COMETAPI_BASE_URL=https://api.cometapi.com/v1
COMETAPI_MODEL=claude-haiku-4-5-20251001
RAPIDAPI_KEY=your-rapidapi-key
```

For production, add the same four variables in Vercel → Project Settings →
Environment Variables (Production scope), then redeploy — `backend/.env` is
git-ignored and never reaches Vercel on its own.

### Run locally

```sh
# Frontend (http://localhost:8080)
npm install
npm run dev

# Backend, in a second terminal (http://localhost:5000)
cd backend
npm install
npm start
```

The Vite dev server proxies `/api/*` requests to the Express backend, so the
frontend talks to `/api/chat` the same way in dev and in production.

### Deploy

Push to `main` (or run `vercel --prod`). In the Vercel project's **Settings →
General → Root Directory**, this repo's app lives at a nested path — set the
root directory accordingly if the build can't find `package.json`.

### Testing

```sh
npm run test        # vitest unit tests
npx playwright test # end-to-end tests
```

## Known limitations

- **Amazon-only.** Flipkart was evaluated via RapidAPI's "Real-Time Flipkart
  Data2" API, but its free plan doesn't include the product-search endpoint
  (`401 This endpoint is disabled for your subscription`). Adding it back
  would need a paid RapidAPI plan or a different Flipkart data source.
- **No persisted conversation history.** Chat state lives only in the
  browser tab; refreshing `/chat` starts over.
- **`ResultsPage`** (`/results`) still shows static demo data — it isn't
  wired to the AI conversation.
