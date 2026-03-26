# Utilities

Library modules live in `src/lib/`. They are server-side only (no `"use client"`) unless noted.

---

## `cache.ts`

**File:** `src/lib/cache.ts`

A singleton, in-memory, TTL-based cache used to avoid redundant GitHub API calls.

### `MemoryCache` (exported as `cache`)

```ts
class MemoryCache {
  get<T>(key: string): T | null;
  set<T>(key: string, data: T, ttlSeconds: number): void;
  delete(key: string): boolean;
  clear(): void;
  stats(): { entries: number; keys: string[] };
}

export const cache: MemoryCache;
```

- `get` returns `null` for missing **or expired** entries (and prunes the expired entry).
- `stats()` prunes expired entries before counting.
- The cache is **process-local** and not shared across server instances.

---

## `config.ts`

**File:** `src/lib/config.ts`

Reads environment variables and exports a typed config object.

```ts
export const config: {
  githubToken: string;
  orgName: string;
  enterpriseSlug: string;
  cacheTtlSeconds: number;
  apiVersion: string;          // "2026-03-10" (pinned)
  apiBaseUrl: string;          // "https://api.github.com"
};

export function getHeaders(): Record<string, string>;
// { Accept, Authorization, X-GitHub-Api-Version }
```

See [configuration.md](./configuration.md) for environment variable details.

---

## `github-api.ts`

**File:** `src/lib/github-api.ts`

Wrapper around the GitHub Copilot Metrics Reports API. All functions check the in-memory cache before making a network request, and populate the cache on success.

### Functions

| Function | Description |
|---|---|
| `getOrgMetrics28Day()` | Latest 28-day rolling report for the configured org |
| `getOrgMetricsForDay(day: string)` | Single-day org report (`YYYY-MM-DD`) |
| `getEnterpriseMetrics28Day()` | Latest 28-day rolling report for the configured enterprise |
| `getEnterpriseMetricsForDay(day: string)` | Single-day enterprise report |
| `getUserMetrics28Day()` | Latest 28-day rolling user-level report for the configured org |
| `getUserMetricsForDay(day: string)` | Single-day user-level report |

All functions return `Promise<T[]>` where `T` is `OrgMetricsRecord`, `EnterpriseMetricsRecord`, or `UserMetricsRecord` respectively.

**Cache key pattern:** `<scope>-metrics[-28d]-<slug>[-<day>]` (e.g. `org-metrics-28d-octodemo`).

---

## `ndjson-parser.ts`

**File:** `src/lib/ndjson-parser.ts`

Thin helpers for NDJSON (newline-delimited JSON).

```ts
/** Parse raw NDJSON text into typed records. Blank lines are ignored. */
export function parseNdjson<T>(text: string): T[];

/** Fetch a URL, assert 2xx, then parse the body as NDJSON. */
export async function downloadAndParseNdjson<T>(url: string): Promise<T[]>;
```

---

## `transformers.ts`

**File:** `src/lib/transformers.ts`

Pure functions that convert raw API records into dashboard-ready shapes. All are unit-tested in `src/__tests__/transformers.test.ts`.

### Org / Enterprise functions

| Function | Input | Output | Description |
|---|---|---|---|
| `flattenOrgDayTotals` | `OrgMetricsRecord[]` | `OrgDayTotals[]` | Flatten nested `day_totals`, sort by date ascending |
| `computeKpis` | `OrgDayTotals[]` | `DashboardKpis` | KPIs from most-recent day's active-user counts + aggregated LoC totals |
| `buildDailyTrends` | `OrgDayTotals[]` | `DailyTrend[]` | Per-day trend data for charts |
| `aggregateFeatures` | `OrgDayTotals[]` | `FeatureBreakdown[]` | Sum metrics across all days per Copilot feature; sorted by `locAdded` desc |
| `aggregateIdes` | `OrgDayTotals[]` | `IdeBreakdown[]` | Sum LoC added per IDE; sorted by `locAdded` desc |
| `aggregateLanguages` | `OrgDayTotals[]` | `LanguageBreakdown[]` | Sum LoC per language; sorted by `locAdded` desc |
| `aggregatePullRequests` | `OrgDayTotals[]` | `PullRequestMetrics` | Sum PR counts; compute median merge times across days with data |

### User functions

| Function | Input | Output | Description |
|---|---|---|---|
| `summarizeUsers` | `UserMetricsRecord[]` | `UserSummary[]` | Aggregate per-user records into summaries; sorted by `totalLocAdded` desc |
| `getUserDailyTrends` | `UserMetricsRecord[], login: string` | `DailyTrend[]` | Daily trend data for a single user, sorted by date ascending |

**Acceptance rate formula:** `(locAdded / locSuggested) * 100`, rounded to one decimal place.

---

## `copilot-chat.ts`

**File:** `src/lib/copilot-chat.ts`

Manages Copilot SDK sessions and streams responses as Server-Sent Events.

### Session configuration

All sessions share a `SESSION_CONFIG` object:

| Field | Value | Description |
|---|---|---|
| `model` | `"claude-sonnet-4.6"` | Model used for all chat sessions |
| `onPermissionRequest` | `restrictivePermissionHandler` | Approves only `custom-tool` and `read` requests |
| `tools` | `createChatTools()` | Metrics tools exposed to the assistant |
| `streaming` | `true` | Enables streaming deltas |
| `systemMessage` | `{ mode: "replace", content: … }` | Replaces any default system prompt |
| `infiniteSessions` | `{ enabled: false }` | Sessions have a finite turn limit |
| `hooks` | `{ onPreToolUse, onPostToolUse }` | Lifecycle hooks for tool execution logging |

#### `hooks.onPreToolUse`

Called before each tool invocation. Records the start timestamp in `toolStartTimes` (keyed by `toolName_timestamp`), calls `logToolExecution` with the tool name and args, and returns `{ permissionDecision: "allow" }` to approve the invocation.

```ts
onPreToolUse: (
  input: { toolName: string; timestamp: number; toolArgs: unknown },
  invocation: { sessionId: string },
) => { permissionDecision: "allow" }
```

#### `hooks.onPostToolUse`

Called after each tool invocation. Computes execution duration by looking up the matching start time, removes the entry from `toolStartTimes`, and calls `logToolExecution` with the tool name, args, duration, status (`"success"` or `"failure"`), a 200-character result summary, and the latest token-usage snapshot.

```ts
onPostToolUse: (
  input: {
    toolName: string;
    timestamp: number;
    toolArgs: unknown;
    toolResult: { resultType: string; textResultForLlm: string };
  },
  invocation: { sessionId: string },
) => {}
```

### `sendChatMessage`

```ts
export async function sendChatMessage(
  sessionId: string | undefined,
  message: string,
): Promise<ReadableStream<Uint8Array>>
```

- Creates a new `CopilotClient` singleton on first call (respects `COPILOT_CLI_PATH` env var).
- Attempts to **resume** an existing session by `sessionId`; falls back to creating a new one if resumption fails.
- Streams `assistant.message_delta` events; falls back to the full `assistant.message` if no deltas arrive.
- The SSE stream emits `data: <JSON>\n\n` lines. See [api-reference.md](./api-reference.md#post-apichat) for event shapes.
- Uses a **restrictive permission handler**: only `custom-tool` and `read` requests are approved; all others are denied.
- System prompt: instructs the assistant to use provided tools to look up real metrics data.

---

## `chat-tools.ts`

**File:** `src/lib/chat-tools.ts`

Defines the Copilot SDK tools exposed to the chat assistant.

### `createChatTools(): Tool[]`

Returns three tools:

| Tool name | Description | Parameters |
|---|---|---|
| `get_org_metrics` | Org-level KPIs, trends, features, IDEs, languages, and PR stats | `period?: "28d" \| "day"`, `day?: string` |
| `get_user_list` | Summary of all users' Copilot usage | `period?: "28d" \| "day"`, `day?: string` |
| `get_user_detail` | Detailed metrics for a single user | `login: string`, `period?: "28d" \| "day"`, `day?: string` |

When `period === "day"` and `day` is provided, single-day data is fetched; otherwise the 28-day rolling report is used. All tools have `skipPermission: true`.

---

## `tool-logger.ts`

**File:** `src/lib/tool-logger.ts`

Appends tool execution records to `tool-execution.log` in the project root (server-side only).

### Types

```ts
export interface ToolLogEntry {
  timestamp: string;
  sessionId: string;
  toolName: string;
  args: unknown;
  result?: { status: "success" | "failure"; summary: string };
  durationMs?: number;
  usage?: {
    model?: string;
    inputTokens?: number;
    outputTokens?: number;
    cost?: number;
    premiumRequestsUsed?: number;
    premiumRequestsRemaining?: number;
    remainingPercentage?: number;
  };
}
```

### Functions

| Function | Description |
|---|---|
| `logToolExecution(entry: ToolLogEntry): void` | Appends a sanitized entry (args truncated to 500 chars, summary to 200 chars) to the log file |
| `getToolLogs(limit?: number): ToolLogEntry[]` | Reads the log file and returns entries in reverse-chronological order |
| `truncateArgs(args: unknown): unknown` | Recursively truncates string values in an argument tree to 500 characters |

---

## `types.ts`

**File:** `src/lib/types.ts`

Canonical TypeScript interfaces for the entire application. No runtime code.

### API Record Types (from GitHub)

| Type | Description |
|---|---|
| `ReportDownloadResponse` | Download links and date range returned by the Reports API |
| `UserMetricsRecord` | Single NDJSON record for one user on one day |
| `EnterpriseDayTotals` | Enterprise-level daily totals |
| `EnterpriseMetricsRecord` | Enterprise report wrapper with `day_totals[]` |
| `OrgDayTotals` | Org-level daily totals |
| `OrgMetricsRecord` | Org report wrapper with `day_totals[]` |

### Shared Sub-Types

| Type | Description |
|---|---|
| `IdeTotal` | Per-IDE activity counts and version info |
| `FeatureTotal` | Per-feature activity counts |
| `LanguageFeatureTotal` | Per-language + feature activity counts |
| `ModelFeatureTotal` | Per-model + feature activity counts |
| `LanguageModelTotal` | Per-language + model activity counts |
| `CliTotals` | CLI session/request/token aggregates |
| `PullRequestMetrics` | PR creation, review, merge, suggestion counts + median merge times |

### Dashboard Aggregated Types

| Type | Description |
|---|---|
| `DashboardKpis` | Top-level KPI numbers shown as cards |
| `DailyTrend` | Per-day chart data point |
| `FeatureBreakdown` | Aggregated metrics per Copilot feature |
| `IdeBreakdown` | Aggregated metrics per IDE |
| `LanguageBreakdown` | Aggregated metrics per language |
| `UserSummary` | Per-user aggregated summary for the users list |
