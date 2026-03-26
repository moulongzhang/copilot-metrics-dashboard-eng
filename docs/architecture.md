# Architecture

Copilot Metrics Dashboard is a Next.js 16 + React 19 + TypeScript application that fetches GitHub Copilot usage data from the GitHub API, caches it in memory, and presents it through an interactive web UI with charts, tables, and an AI chat assistant.

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.1 (App Router) |
| UI | React 19.2.4 + Tailwind CSS 4 |
| Charts | Recharts 3 |
| Data fetching (client) | SWR 2 |
| Schema validation | Zod 4 |
| AI chat | `@github/copilot-sdk` 0.2 |
| Tests | Vitest 4 |

## Directory Layout

```
src/
├── app/                        # Next.js App Router pages and API routes
│   ├── layout.tsx              # Root layout (Sidebar + ChatPanel wrapper)
│   ├── page.tsx                # Home – Organisation Overview dashboard
│   ├── settings/page.tsx       # Settings & cache management
│   ├── users/
│   │   ├── page.tsx            # User list with sortable table + CSV export
│   │   └── [login]/page.tsx    # Individual user detail page
│   └── api/
│       ├── cache/route.ts      # GET/DELETE cache management
│       ├── chat/route.ts       # POST chat (SSE streaming)
│       └── metrics/
│           ├── enterprise/route.ts   # GET enterprise metrics
│           ├── org/route.ts          # GET org metrics (aggregated)
│           └── users/route.ts        # GET user metrics
├── components/
│   ├── charts/                 # Recharts-based visualisation components
│   ├── chat/                   # Chat panel + message bubble
│   ├── dashboard/              # KpiCard, DateRangePicker
│   ├── layout/                 # Header, Sidebar
│   └── ui/                     # Badge, Card, ErrorMessage, LoadingSpinner
├── hooks/
│   ├── useDateRange.ts         # Date range / mode state management
│   └── useMetrics.ts           # SWR hooks for each API endpoint
└── lib/
    ├── cache.ts                # In-memory TTL cache singleton
    ├── chat-tools.ts           # Copilot SDK tool definitions
    ├── config.ts               # Runtime configuration from env vars
    ├── copilot-chat.ts         # CopilotClient session management + streaming
    ├── github-api.ts           # GitHub API calls + cache integration
    ├── ndjson-parser.ts        # NDJSON download and parsing
    ├── tool-logger.ts          # File-based tool execution logger
    ├── transformers.ts         # Data aggregation / KPI computation
    └── types.ts                # All TypeScript interfaces
```

## Data Flow

### Dashboard data path

```
Browser (SWR hook)
  → GET /api/metrics/org[?day=YYYY-MM-DD]
    → github-api.ts  (check in-memory cache)
      → GitHub API  GET /orgs/{org}/copilot/metrics/reports/…
        → returns { download_links: string[] }
      → ndjson-parser.ts  (fetch + parse each link)
    → cache.ts  (store result for cacheTtlSeconds)
  → transformers.ts  (flatten, aggregate, compute KPIs)
  → JSON response
Browser (Recharts components render charts)
```

### Chat data path

```
Browser (ChatPanel)
  → POST /api/chat  { message, sessionId? }
    → copilot-chat.ts  (create or resume CopilotSession)
      → @github/copilot-sdk  (tool calls invoke chat-tools.ts)
        → github-api.ts  (same cached GitHub API calls)
      → SSE stream  { type: "delta" | "done" | "error" }
Browser (ChatPanel SSE reader updates message content)
```

## Caching

A single `MemoryCache` singleton (see `src/lib/cache.ts`) stores API responses keyed by endpoint + parameters. The default TTL is 3600 seconds and is configurable via `CACHE_TTL_SECONDS`. Cache statistics and manual invalidation are exposed through `/api/cache`.

## Authentication

All GitHub API requests use a Bearer token supplied via the `GITHUB_TOKEN` environment variable. The token is added by `getHeaders()` in `src/lib/config.ts`. No token is forwarded to the browser.

The Copilot chat feature uses the same `GITHUB_TOKEN` when present; otherwise it falls back to `useLoggedInUser: true` (the locally installed Copilot CLI).
