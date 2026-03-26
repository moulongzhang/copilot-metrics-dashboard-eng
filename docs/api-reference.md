# API Reference

All routes are Next.js Route Handlers under `src/app/api/`. Authentication is handled server-side using the `GITHUB_TOKEN` environment variable; clients do not need to pass any credentials.

---

## `GET /api/metrics/org`

Returns aggregated organization-level Copilot metrics.

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `day` | `string` (YYYY-MM-DD) | No | Fetch data for a specific day. Omit to fetch the rolling 28-day report. |

### Response `200 OK`

```ts
{
  kpis: DashboardKpis;
  trends: DailyTrend[];
  features: FeatureBreakdown[];
  ides: IdeBreakdown[];
  languages: LanguageBreakdown[];
  pullRequests: PullRequestMetrics;
  reportRange: { start: string; end: string } | null;
}
```

See [`src/lib/types.ts`](../src/lib/types.ts) for full type definitions.

### Response `500`

```json
{ "error": "<message>" }
```

---

## `GET /api/metrics/enterprise`

Returns raw enterprise-level Copilot metrics records (untransformed).

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `day` | `string` (YYYY-MM-DD) | No | Fetch data for a specific day. Omit to fetch the rolling 28-day report. |

### Response `200 OK`

```ts
{ records: EnterpriseMetricsRecord[] }
```

### Response `500`

```json
{ "error": "<message>" }
```

---

## `GET /api/metrics/users`

Returns user-level Copilot metrics. Supports both a summary list and a single-user detail view.

### Query Parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `day` | `string` (YYYY-MM-DD) | No | Fetch data for a specific day. Omit for 28-day rolling. |
| `login` | `string` | No | When provided, returns detail for a single user instead of the full list. |

### Response `200 OK` — without `login`

```ts
{
  users: UserSummary[];
  totalRecords: number;
}
```

### Response `200 OK` — with `login`

```ts
{
  user: string;
  records: UserMetricsRecord[];
  trends: DailyTrend[];
  summary: UserSummary | null;
}
```

### Response `500`

```json
{ "error": "<message>" }
```

---

## `GET /api/cache`

Returns current cache statistics.

### Response `200 OK`

```ts
{
  entries: number;   // number of live (non-expired) entries
  keys: string[];    // cache key names
}
```

---

## `DELETE /api/cache`

Clears all entries from the in-memory cache.

### Response `200 OK`

```json
{ "message": "Cache cleared" }
```

---

## `POST /api/chat`

Sends a message to the Copilot chat assistant and streams back the response as Server-Sent Events.

### Request Body

```ts
{
  message: string;     // Required. Non-empty user message.
  sessionId?: string;  // Optional. Resume an existing chat session.
}
```

### Response `200 OK`

`Content-Type: text/event-stream`

Each SSE event is a JSON-encoded payload:

| Event `type` | Additional fields | Description |
|---|---|---|
| `delta` | `content: string` | A streamed chunk of the assistant's reply |
| `done` | `sessionId: string` | Stream complete; contains the session ID for resuming later |
| `error` | `message: string` | An error occurred during streaming |

### Response `400`

```json
{ "error": "message is required and must be a non-empty string" }
```

### Response `500`

```json
{ "error": "<message>" }
```

---

## Authentication & Permissions

All GitHub API calls are made server-side with `Authorization: Bearer <GITHUB_TOKEN>`. The token must have:

- `read:org` (for org-level endpoints)
- Access to the Copilot Metrics Reports API for the configured enterprise/org

No client-side credentials are ever exposed.
