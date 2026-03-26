# Architecture

Copilot Metrics Dashboard is a **Next.js 16 + React 19 + TypeScript** application that pulls GitHub Copilot usage data from the GitHub Metrics Reports API, transforms it, and renders it as interactive charts and tables.

---

## High-Level Data Flow

```
GitHub Metrics Reports API
        │  (NDJSON over HTTPS)
        ▼
  src/lib/github-api.ts   ←── src/lib/ndjson-parser.ts
        │  (raw typed records)
        ▼
  src/lib/transformers.ts
        │  (aggregated/computed shapes)
        ▼
  src/app/api/            (Next.js Route Handlers)
        │  (JSON over HTTP)
        ▼
  src/hooks/useMetrics.ts (SWR client-side fetching)
        │
        ▼
  src/components/         (React UI)
```

The same transformation layer is also exposed to the AI chat assistant via **tool definitions** in `src/lib/chat-tools.ts`, which the Copilot SDK calls on behalf of the user.

---

## Directory Layout

```
src/
├── app/                        # Next.js App Router pages & API routes
│   ├── layout.tsx              # Root layout: Sidebar + ChatPanel wrapper
│   ├── page.tsx                # / — Organization overview dashboard
│   ├── settings/page.tsx       # /settings — Config display + cache management
│   ├── users/
│   │   ├── page.tsx            # /users — All-user summary table
│   │   └── [login]/page.tsx    # /users/:login — Individual user metrics
│   └── api/
│       ├── cache/route.ts      # GET /api/cache, DELETE /api/cache
│       ├── chat/route.ts       # POST /api/chat (SSE streaming)
│       └── metrics/
│           ├── enterprise/route.ts  # GET /api/metrics/enterprise
│           ├── org/route.ts         # GET /api/metrics/org
│           └── users/route.ts       # GET /api/metrics/users
│
├── components/
│   ├── charts/                 # Recharts-based visualization components
│   ├── chat/                   # Chat UI (panel + message bubble)
│   ├── dashboard/              # DateRangePicker, KpiCard
│   ├── layout/                 # Header, Sidebar
│   └── ui/                     # Badge, Card, ErrorMessage, LoadingSpinner
│
├── hooks/
│   ├── useDateRange.ts         # Date-range state (28-day rolling vs. specific day)
│   └── useMetrics.ts           # SWR wrappers for API routes
│
└── lib/
    ├── cache.ts                # In-memory TTL cache (singleton)
    ├── chat-tools.ts           # Copilot SDK tool definitions
    ├── config.ts               # Runtime config + GitHub API headers
    ├── copilot-chat.ts         # CopilotClient session management + SSE
    ├── github-api.ts           # GitHub Metrics Reports API wrapper
    ├── ndjson-parser.ts        # NDJSON download & parse helpers
    ├── tool-logger.ts          # Append-only tool execution log
    ├── transformers.ts         # Pure data transformation functions
    └── types.ts                # All shared TypeScript interfaces
```

---

## Key Design Decisions

| Decision | Rationale |
|---|---|
| In-memory cache (`src/lib/cache.ts`) | Avoids repeated GitHub API calls; TTL defaults to 3600 s and is configurable |
| NDJSON format | GitHub's Metrics Reports API streams records as newline-delimited JSON; parsed with a thin helper |
| All transformations are pure functions | Easy to unit-test in isolation (`src/__tests__/transformers.test.ts`) |
| SWR for client fetching | Provides request deduplication (`dedupingInterval: 60000`) and revalidation with minimal boilerplate |
| Copilot SDK chat tools call the same `github-api` / `transformers` layer | Single source of truth for metrics data, whether displayed in charts or queried via chat |
| SSE streaming for chat | Chat responses are streamed token-by-token using `text/event-stream` so the UI can render progressively |
