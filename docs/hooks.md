# Hooks

Custom React hooks live under `src/hooks/`. All hooks are client-only (`"use client"`).

---

## `useDateRange`

**Path:** `src/hooks/useDateRange.ts`

Manages the date range selection state shared between a mode toggle (`28d` / `custom`) and a specific day picker.

### Signature

```ts
function useDateRange(): {
  mode: "28d" | "custom";
  day: string;           // ISO date string (YYYY-MM-DD), initialised to yesterday
  queryDay: string | undefined;  // undefined when mode === "28d"
  setCustomDay: (value: string) => void;
  setRolling28d: () => void;
  setMode: React.Dispatch<React.SetStateAction<"28d" | "custom">>;
  setDay: React.Dispatch<React.SetStateAction<string>>;
}
```

### Return values

| Field | Type | Description |
|---|---|---|
| `mode` | `"28d" \| "custom"` | Current selection mode. |
| `day` | `string` | The selected date (`YYYY-MM-DD`). Defaults to yesterday. |
| `queryDay` | `string \| undefined` | Pass directly to API hooks. `undefined` triggers the 28-day report; a date string triggers a single-day report. |
| `setCustomDay(value)` | `(string) => void` | Sets `day` and switches `mode` to `"custom"`. |
| `setRolling28d()` | `() => void` | Switches `mode` back to `"28d"`. |
| `setMode` | setter | Low-level mode setter (from `useState`). |
| `setDay` | setter | Low-level day setter (from `useState`). |

### Usage

```tsx
const { mode, day, queryDay, setCustomDay, setRolling28d } = useDateRange();
const { data } = useOrgMetrics(queryDay);
```

> **Note:** `useDateRange` is defined but the current dashboard pages manage their own local date state inline rather than using this hook. It is available for use in new pages or refactors.

---

## `useOrgMetrics`

**Path:** `src/hooks/useMetrics.ts`

Fetches aggregated organisation metrics from `/api/metrics/org` using [SWR](https://swr.vercel.app/).

### Signature

```ts
function useOrgMetrics(day?: string): SWRResponse<OrgMetricsApiResponse>
```

| Parameter | Type | Description |
|---|---|---|
| `day` | `string \| undefined` | `YYYY-MM-DD` for a single-day report. Omit for 28-day rolling. |

### SWR options

| Option | Value |
|---|---|
| `revalidateOnFocus` | `false` |
| `dedupingInterval` | 60 000 ms |

### Response shape

The `data` field mirrors the `/api/metrics/org` JSON response (see [API Reference](./api-reference.md)).

---

## `useUserMetrics`

**Path:** `src/hooks/useMetrics.ts`

Fetches the user summary list from `/api/metrics/users`.

### Signature

```ts
function useUserMetrics(day?: string): SWRResponse<UserMetricsListResponse>
```

| Parameter | Type | Description |
|---|---|---|
| `day` | `string \| undefined` | `YYYY-MM-DD` for a single-day report. Omit for 28-day rolling. |

### Response shape (`data`)

```ts
{
  users: UserSummary[];
  totalRecords: number;
}
```

---

## `useUserDetail`

**Path:** `src/hooks/useMetrics.ts`

Fetches detailed metrics for a single user from `/api/metrics/users?login=<login>`.

### Signature

```ts
function useUserDetail(login: string, day?: string): SWRResponse<UserDetailResponse>
```

| Parameter | Type | Description |
|---|---|---|
| `login` | `string` | GitHub username. |
| `day` | `string \| undefined` | Optional single-day filter. |

### Response shape (`data`)

```ts
{
  user: string;
  records: UserMetricsRecord[];
  trends: DailyTrend[];
  summary: UserSummary | null;
}
```
