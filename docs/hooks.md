# Hooks

Custom React hooks live in `src/hooks/`. All hooks are client-side (`"use client"`).

---

## `useDateRange`

**File:** `src/hooks/useDateRange.ts`

Manages the date-range selection state shared across dashboard pages. Two modes are supported:
- `"28d"` — use the rolling 28-day report (no `day` query parameter sent to the API)
- `"custom"` — use a specific calendar day (YYYY-MM-DD)

### Signature

```ts
function useDateRange(): {
  mode: "28d" | "custom";
  day: string;               // currently selected day (YYYY-MM-DD)
  queryDay: string | undefined; // undefined when mode === "28d"; day string when mode === "custom"
  setCustomDay: (value: string) => void; // switches to "custom" mode and sets the day
  setRolling28d: () => void;             // switches back to "28d" mode
  setMode: Dispatch<SetStateAction<"28d" | "custom">>;
  setDay: Dispatch<SetStateAction<string>>;
}
```

### Behaviour

- `day` is initialised to **yesterday's date** (today minus one day in local time) to avoid requesting data for the current (incomplete) day.
- `setCustomDay` always switches `mode` to `"custom"` before setting the day, so callers do not need to do both.
- `queryDay` is the value to pass as the `?day=` query parameter; it is `undefined` for 28-day mode, which causes the API to return the latest 28-day rolling report.

### Usage

```tsx
const { mode, queryDay, setCustomDay, setRolling28d } = useDateRange();

// Pass queryDay to useOrgMetrics
const { data } = useOrgMetrics(queryDay);
```

---

## `useOrgMetrics`

**File:** `src/hooks/useMetrics.ts`

SWR-powered hook that fetches `GET /api/metrics/org`.

### Signature

```ts
function useOrgMetrics(day?: string): SWRResponse<OrgMetricsApiResponse>
```

### Parameters

| Parameter | Type | Description |
|---|---|---|
| `day` | `string \| undefined` | YYYY-MM-DD. `undefined` fetches the 28-day rolling report. |

### SWR options

| Option | Value |
|---|---|
| `revalidateOnFocus` | `false` |
| `dedupingInterval` | `60000` ms |

---

## `useUserMetrics`

**File:** `src/hooks/useMetrics.ts`

SWR-powered hook that fetches `GET /api/metrics/users` (list mode, no `login` parameter).

### Signature

```ts
function useUserMetrics(day?: string): SWRResponse<UsersListApiResponse>
```

### Parameters

| Parameter | Type | Description |
|---|---|---|
| `day` | `string \| undefined` | YYYY-MM-DD. `undefined` fetches the 28-day rolling report. |

---

## `useUserDetail`

**File:** `src/hooks/useMetrics.ts`

SWR-powered hook that fetches `GET /api/metrics/users?login=<login>` for a single user's detail view.

### Signature

```ts
function useUserDetail(login: string, day?: string): SWRResponse<UserDetailApiResponse>
```

### Parameters

| Parameter | Type | Description |
|---|---|---|
| `login` | `string` | GitHub login of the user to retrieve |
| `day` | `string \| undefined` | YYYY-MM-DD. `undefined` fetches the 28-day rolling data. |
