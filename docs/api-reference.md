# API Reference

All routes live under `/api/` and are Next.js App Router Route Handlers. No client-side authentication is required — the server uses `GITHUB_TOKEN` when calling GitHub.

---

## GET /api/metrics/org

Returns aggregated organisation-level Copilot metrics.

### Query parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `day` | `YYYY-MM-DD` | No | Return data for a single day. Omit to return the latest 28-day rolling report. |

### Response (200)

```json
{
  "kpis": {
    "totalActiveUsers": 42,
    "weeklyActiveUsers": 38,
    "monthlyActiveUsers": 120,
    "monthlyActiveAgentUsers": 30,
    "monthlyActiveChatUsers": 55,
    "locAdded": 12345,
    "locSuggested": 20000,
    "acceptanceRate": 61.7,
    "codeGenerations": 5000,
    "codeAcceptances": 3000,
    "interactions": 800
  },
  "trends": [
    {
      "date": "2025-01-01",
      "dailyActiveUsers": 10,
      "weeklyActiveUsers": 35,
      "locAdded": 500,
      "locSuggested": 800,
      "acceptanceRate": 62.5,
      "interactions": 40
    }
  ],
  "features": [
    {
      "feature": "code_completion",
      "locAdded": 9000,
      "locSuggested": 15000,
      "generations": 4000,
      "acceptances": 2500,
      "interactions": 300
    }
  ],
  "ides": [
    { "ide": "vscode", "locAdded": 10000, "generations": 4200 }
  ],
  "languages": [
    { "language": "TypeScript", "locAdded": 5000, "locSuggested": 8000, "generations": 2000 }
  ],
  "pullRequests": {
    "total_created": 100,
    "total_reviewed": 80,
    "total_merged": 90,
    "median_minutes_to_merge": 120,
    "total_suggestions": 200,
    "total_applied_suggestions": 150,
    "total_created_by_copilot": 10,
    "total_reviewed_by_copilot": 30,
    "total_merged_created_by_copilot": 8,
    "median_minutes_to_merge_copilot_authored": 90,
    "total_copilot_suggestions": 50,
    "total_copilot_applied_suggestions": 40
  },
  "reportRange": { "start": "2024-12-01", "end": "2024-12-28" }
}
```

`kpis.acceptanceRate` is expressed as a percentage rounded to one decimal place.
`reportRange` is `null` when no records are returned.
`pullRequests` fields are summed across all days; `median_minutes_to_merge` values are the median of daily medians.

### Error response (500)

```json
{ "error": "<message>" }
```

---

## GET /api/metrics/enterprise

Returns raw enterprise-level Copilot metric records (no aggregation).

### Query parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `day` | `YYYY-MM-DD` | No | Single-day report. Omit for the 28-day rolling report. |

### Response (200)

```json
{
  "records": [
    {
      "enterprise_id": "octodemo",
      "report_start_day": "2024-12-01",
      "report_end_day": "2024-12-28",
      "day_totals": [ /* EnterpriseDayTotals[] */ ]
    }
  ]
}
```

See `src/lib/types.ts` — `EnterpriseMetricsRecord` and `EnterpriseDayTotals` — for the full shape.

---

## GET /api/metrics/users

Returns user-level Copilot metrics. Behaviour depends on whether `login` is provided.

### Query parameters

| Parameter | Type | Required | Description |
|---|---|---|---|
| `day` | `YYYY-MM-DD` | No | Single-day report. Omit for 28-day rolling. |
| `login` | `string` | No | If provided, returns data for a single user. |

### Response — user list (no `login`)

```json
{
  "users": [
    {
      "userLogin": "octocat",
      "userId": 1,
      "daysActive": 20,
      "totalLocAdded": 4000,
      "totalLocSuggested": 6500,
      "acceptanceRate": 61.5,
      "totalInteractions": 200,
      "usedAgent": true,
      "usedChat": true,
      "usedCli": false,
      "topIde": "vscode"
    }
  ],
  "totalRecords": 560
}
```

Results are sorted by `totalLocAdded` descending.

### Response — single user (with `login`)

```json
{
  "user": "octocat",
  "records": [ /* UserMetricsRecord[] for this user */ ],
  "trends": [ /* DailyTrend[] */ ],
  "summary": { /* UserSummary | null */ }
}
```

---

## GET /api/cache

Returns current in-memory cache statistics (expired entries are pruned first).

### Response (200)

```json
{
  "entries": 3,
  "keys": [
    "org-metrics-28d-octodemo",
    "user-metrics-28d-octodemo",
    "ent-metrics-28d-octodemo"
  ]
}
```

---

## DELETE /api/cache

Clears all entries from the in-memory cache.

### Response (200)

```json
{ "message": "Cache cleared" }
```

---

## POST /api/chat

Sends a chat message to the Copilot Assistant and streams back the response as Server-Sent Events.

### Request body

```json
{
  "message": "How many active users do we have?",
  "sessionId": "optional-existing-session-id"
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `message` | `string` | Yes | Non-empty user message. |
| `sessionId` | `string` | No | Resume an existing Copilot session. A new session is created if omitted or if the ID is not found. |

### Response — SSE stream (`text/event-stream`)

Each event is a `data: <json>\n\n` line. Three event types are sent:

| `type` | Payload | Description |
|---|---|---|
| `delta` | `{ type: "delta", content: string }` | Incremental text chunk from the assistant. |
| `done` | `{ type: "done", sessionId: string }` | Stream complete; `sessionId` can be reused. |
| `error` | `{ type: "error", message: string }` | A processing error occurred. |

### Error response (400)

```json
{ "error": "message is required and must be a non-empty string" }
```

### Error response (500)

```json
{ "error": "<message>" }
```
