# Utilities

Library modules live under `src/lib/`.

---

## `types.ts`

Central TypeScript type definitions. All types are exported for use across the application.

### Raw API types (NDJSON records)

#### `ReportDownloadResponse`
```ts
interface ReportDownloadResponse {
  download_links: string[];
  report_day?: string;
  report_start_day?: string;
  report_end_day?: string;
}
```
Returned by the GitHub metrics report endpoints before the actual NDJSON data is downloaded.

#### `UserMetricsRecord`
Per-user, per-day activity record.
```ts
interface UserMetricsRecord {
  day: string;
  enterprise_id: string;
  user_id: number;
  user_login: string;
  user_initiated_interaction_count: number;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
  used_agent: boolean;
  used_chat: boolean;
  used_cli: boolean;
  totals_by_ide: IdeTotal[];
  totals_by_feature: FeatureTotal[];
  totals_by_language_feature: LanguageFeatureTotal[];
  totals_by_model_feature: ModelFeatureTotal[];
  totals_by_language_model: LanguageModelTotal[];
  totals_by_cli?: CliTotals;
  chat_panel_agent_mode?: number;
  chat_panel_ask_mode?: number;
  chat_panel_custom_mode?: number;
  chat_panel_edit_mode?: number;
  chat_panel_unknown_mode?: number;
  etl_id?: string;
  day_partition?: string;
  entity_id_partition?: number;
}
```

#### `EnterpriseDayTotals` / `EnterpriseMetricsRecord`
```ts
interface EnterpriseDayTotals {
  day: string;
  enterprise_id: string;
  daily_active_users: number;
  weekly_active_users: number;
  monthly_active_users: number;
  monthly_active_agent_users: number;
  monthly_active_chat_users: number;
  daily_active_cli_users?: number;
  user_initiated_interaction_count: number;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
  totals_by_ide: IdeTotal[];
  totals_by_feature: FeatureTotal[];
  totals_by_language_feature: LanguageFeatureTotal[];
  totals_by_model_feature: ModelFeatureTotal[];
  totals_by_language_model: LanguageModelTotal[];
  totals_by_cli?: CliTotals;
  pull_requests?: PullRequestMetrics;
}

interface EnterpriseMetricsRecord {
  enterprise_id: string;
  report_start_day: string;
  report_end_day: string;
  day_totals: EnterpriseDayTotals[];
  etl_id?: string;
  day_partition?: string;
  entity_id_partition?: number;
}
```

#### `OrgDayTotals` / `OrgMetricsRecord`
Identical structure to the enterprise equivalents, but `OrgDayTotals` has `organization_id` instead of `enterprise_id`.

### Sub-types

| Type | Key fields |
|---|---|
| `IdeTotal` | `ide`, `code_generation_activity_count`, `loc_added_sum`, … |
| `FeatureTotal` | `feature`, `loc_added_sum`, `user_initiated_interaction_count`, … |
| `LanguageFeatureTotal` | `language`, `feature`, `loc_added_sum`, … |
| `ModelFeatureTotal` | `model`, `feature`, `loc_added_sum`, … |
| `LanguageModelTotal` | `language`, `model`, `loc_added_sum`, … |
| `CliTotals` | `session_count`, `request_count`, `token_usage`, … |
| `PullRequestMetrics` | `total_created`, `total_merged`, `median_minutes_to_merge`, … |

### Dashboard aggregated types

```ts
interface DashboardKpis {
  totalActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
  monthlyActiveAgentUsers: number;
  monthlyActiveChatUsers: number;
  locAdded: number;
  locSuggested: number;
  acceptanceRate: number;   // percentage, 1 decimal place
  codeGenerations: number;
  codeAcceptances: number;
  interactions: number;
}

interface DailyTrend {
  date: string;
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  locAdded: number;
  locSuggested: number;
  acceptanceRate: number;
  interactions: number;
}

interface FeatureBreakdown {
  feature: string;
  locAdded: number;
  locSuggested: number;
  generations: number;
  acceptances: number;
  interactions: number;
}

interface IdeBreakdown {
  ide: string;
  locAdded: number;
  generations: number;
}

interface LanguageBreakdown {
  language: string;
  locAdded: number;
  locSuggested: number;
  generations: number;
}

interface UserSummary {
  userLogin: string;
  userId: number;
  daysActive: number;
  totalLocAdded: number;
  totalLocSuggested: number;
  acceptanceRate: number;
  totalInteractions: number;
  usedAgent: boolean;
  usedChat: boolean;
  usedCli: boolean;
  topIde: string;
}
```

---

## `config.ts`

Runtime configuration. Values are read from environment variables at module load time.

```ts
export const config = {
  githubToken: process.env.GITHUB_TOKEN || "",
  orgName: process.env.ORG_NAME || "octodemo",
  enterpriseSlug: process.env.ENTERPRISE_SLUG || "octodemo",
  cacheTtlSeconds: parseInt(process.env.CACHE_TTL_SECONDS || "3600", 10),
  apiVersion: "2026-03-10",
  apiBaseUrl: "https://api.github.com",
};

export function getHeaders(): Record<string, string>;
```

`getHeaders()` returns the standard GitHub API request headers including `Authorization: Bearer <token>` and `X-GitHub-Api-Version`.

---

## `cache.ts`

In-memory TTL cache, exported as a singleton.

```ts
export const cache: MemoryCache;
```

### `MemoryCache` methods

| Method | Signature | Description |
|---|---|---|
| `get` | `<T>(key: string) => T \| null` | Returns the cached value or `null` if missing or expired. Expired entries are deleted on access. |
| `set` | `<T>(key: string, data: T, ttlSeconds: number) => void` | Stores a value with a TTL. |
| `delete` | `(key: string) => boolean` | Removes a single entry. Returns `true` if it existed. |
| `clear` | `() => void` | Removes all entries. |
| `stats` | `() => { entries: number; keys: string[] }` | Prunes expired entries, then returns the count and list of live keys. |

---

## `github-api.ts`

Wraps GitHub API calls with caching. All functions check the cache before making a network request and populate it on a miss.

```ts
// Organisation metrics
export async function getOrgMetricsForDay(day: string): Promise<OrgMetricsRecord[]>
export async function getOrgMetrics28Day(): Promise<OrgMetricsRecord[]>

// Enterprise metrics
export async function getEnterpriseMetricsForDay(day: string): Promise<EnterpriseMetricsRecord[]>
export async function getEnterpriseMetrics28Day(): Promise<EnterpriseMetricsRecord[]>

// User-level metrics
export async function getUserMetricsForDay(day: string): Promise<UserMetricsRecord[]>
export async function getUserMetrics28Day(): Promise<UserMetricsRecord[]>
```

Each function:
1. Builds a cache key from the function type, org/enterprise slug, and optional day.
2. Returns the cached value if present.
3. Calls `GET /orgs/{org}/copilot/metrics/reports/…` (or the enterprise equivalent) to obtain download links.
4. Downloads and parses all NDJSON files in parallel via `downloadAllNdjson`.
5. Stores the result in the cache and returns it.

Errors from the GitHub API are re-thrown as `Error` with the status code and body included in the message.

---

## `ndjson-parser.ts`

Utilities for handling NDJSON (newline-delimited JSON) responses.

```ts
export function parseNdjson<T>(text: string): T[]
```
Splits `text` on newlines, filters blank lines, and `JSON.parse`s each line. Returns a typed array.

```ts
export async function downloadAndParseNdjson<T>(url: string): Promise<T[]>
```
Fetches `url`, reads the response body as text, then calls `parseNdjson`. Throws on non-2xx responses.

---

## `transformers.ts`

Pure functions that aggregate raw NDJSON records into dashboard-ready shapes.

```ts
// Flatten and sort daily totals from potentially multiple org report records
export function flattenOrgDayTotals(records: OrgMetricsRecord[]): OrgDayTotals[]

// KPIs from the most recent day + period totals
export function computeKpis(days: OrgDayTotals[]): DashboardKpis

// Per-day series for charts
export function buildDailyTrends(days: OrgDayTotals[]): DailyTrend[]

// Aggregate across all days, sorted by locAdded desc
export function aggregateFeatures(days: OrgDayTotals[]): FeatureBreakdown[]
export function aggregateIdes(days: OrgDayTotals[]): IdeBreakdown[]
export function aggregateLanguages(days: OrgDayTotals[]): LanguageBreakdown[]

// Sum PR counts; median-of-medians for time-to-merge values
export function aggregatePullRequests(days: OrgDayTotals[]): PullRequestMetrics

// User metric aggregation
export function summarizeUsers(records: UserMetricsRecord[]): UserSummary[]
export function getUserDailyTrends(records: UserMetricsRecord[], login: string): DailyTrend[]
```

**`computeKpis` notes:**
- `totalActiveUsers`, `weeklyActiveUsers`, `monthlyActive*` come from the *last* day in `days`.
- `locAdded`, `locSuggested`, `codeGenerations`, `codeAcceptances`, `interactions` are summed across all days.
- `acceptanceRate` = `(totalLocAdded / totalLocSuggested) × 100`, rounded to 1 decimal.

**`aggregatePullRequests` notes:**
- Additive fields are summed across days.
- `median_minutes_to_merge` is the median of all non-zero daily median values.

**`summarizeUsers` notes:**
- Groups records by `user_login`.
- `topIde` is the IDE with the highest total `loc_added_sum` for the user.
- Result is sorted by `totalLocAdded` descending.

---

## `copilot-chat.ts`

Manages `CopilotClient` and `CopilotSession` instances from `@github/copilot-sdk`.

```ts
export async function sendChatMessage(
  sessionId: string | undefined,
  message: string,
): Promise<ReadableStream<Uint8Array>>
```

- If `sessionId` is provided, tries `client.resumeSession()`, falling back to a new session.
- If `sessionId` is `undefined`, always creates a new session.
- Sessions are stored in a module-level `Map` keyed by session ID.
- Returns a `ReadableStream` that emits SSE-formatted events: `delta`, `done`, and `error`.
- Only `custom-tool` and `read` permission requests are approved; all others are denied.

The system message instructs the assistant to use the provided tools to look up real metrics data and present it clearly with tables or bullet points.

---

## `chat-tools.ts`

Defines the Copilot SDK tools available to the chat assistant.

```ts
export function createChatTools(): Tool<any>[]
```

Returns an array of three tools:

| Tool name | Description | Parameters |
|---|---|---|
| `get_org_metrics` | Org-level KPIs, trends, features, IDEs, languages, and PR stats | `period?: "28d" \| "day"`, `day?: string` |
| `get_user_list` | Summary of all users' Copilot usage | `period?: "28d" \| "day"`, `day?: string` |
| `get_user_detail` | Detailed stats + daily trends for a specific user | `login: string`, `period?: "28d" \| "day"`, `day?: string` |

All tools have `skipPermission: true`. Parameter validation uses Zod schemas.

---

## `tool-logger.ts`

Appends tool execution records to `tool-execution.log` in the project root.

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

export function logToolExecution(entry: ToolLogEntry): void
export function getToolLogs(limit?: number): ToolLogEntry[]
export function truncateArgs(args: unknown): unknown
```

- `logToolExecution` sanitises `args` (truncated to 500 characters) and `result.summary` (truncated to 200 characters) before appending JSON to the log file. Write errors are swallowed.
- `getToolLogs` reads the log file, parses entries, reverses the order (newest first), and optionally limits the result count.
- `truncateArgs` recursively truncates strings in any data structure.
