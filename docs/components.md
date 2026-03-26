# Components

All components live under `src/components/` and are grouped by responsibility.

---

## Charts

All chart components are client components (`"use client"`), built on [Recharts](https://recharts.org/). They return a `<p>No data available</p>` fallback when the `data` prop is empty.

### `ActiveUsersChart`

**Path:** `src/components/charts/ActiveUsersChart.tsx`

Renders a line chart of daily and weekly active users over time.

```ts
interface ActiveUsersChartProps {
  data: DailyTrend[];
}
```

| Series | Key | Colour |
|---|---|---|
| Daily Active | `dailyActiveUsers` | `#3b82f6` (blue) |
| Weekly Active | `weeklyActiveUsers` | `#8b5cf6` (purple) |

Chart height: 300 px. X-axis ticks are formatted as `Mon D` (e.g. `Jan 1`).

---

### `CodeCompletionsChart`

**Path:** `src/components/charts/CodeCompletionsChart.tsx`

Renders a stacked area chart of lines-of-code suggested vs. accepted.

```ts
interface CodeCompletionsChartProps {
  data: DailyTrend[];
}
```

| Series | Key | Stroke / Fill |
|---|---|---|
| LoC Suggested | `locSuggested` | `#94a3b8` / `#e2e8f0` |
| LoC Accepted | `locAdded` | `#22c55e` / `#bbf7d0` |

Also used on the user detail page to visualise an individual user's activity.

---

### `FeatureBreakdownChart`

**Path:** `src/components/charts/FeatureBreakdownChart.tsx`

Grouped bar chart comparing LoC Added, LoC Suggested, and Interactions per Copilot feature.

```ts
interface FeatureBreakdownChartProps {
  data: FeatureBreakdown[];
}
```

Known feature keys are mapped to display labels:

| API key | Display label |
|---|---|
| `code_completion` | Code Completion |
| `chat_panel` | Chat Panel |
| `inline_chat` | Inline Chat |
| `agent_edit` | Agent/Edit |

Unknown keys are displayed as-is.

---

### `IdeDistributionChart`

**Path:** `src/components/charts/IdeDistributionChart.tsx`

Donut (pie with inner radius) chart showing LoC Added split by IDE.

```ts
interface IdeDistributionChartProps {
  data: IdeBreakdown[];
}
```

Uses a 7-colour rotation: `#3b82f6`, `#8b5cf6`, `#f59e0b`, `#ef4444`, `#10b981`, `#ec4899`, `#6366f1`. Slice labels show the IDE name and percentage.

---

### `LanguageBreakdownChart`

**Path:** `src/components/charts/LanguageBreakdownChart.tsx`

Horizontal bar chart of LoC Added by programming language, capped at the top `limit` entries.

```ts
interface LanguageBreakdownChartProps {
  data: LanguageBreakdown[];
  limit?: number;   // default: 10
}
```

Chart height scales dynamically: `max(200, languages.length × 35)` px.

---

### `PullRequestsChart`

**Path:** `src/components/charts/PullRequestsChart.tsx`

Grouped bar chart comparing total vs. Copilot-attributed pull request activity.

```ts
interface PullRequestsChartProps {
  data: PullRequestMetrics;
}
```

Categories rendered: Created, Reviewed, Merged, Suggestions, Applied.

---

## Chat

### `ChatPanel`

**Path:** `src/components/chat/ChatPanel.tsx`

A floating chat interface that communicates with `/api/chat` over SSE. It renders as a fixed button (`💬`) in the bottom-right corner. Clicking it opens a 320–384 px side panel.

Features:
- Maintains a local `sessionId` to enable multi-turn conversations.
- Displays four pre-built suggestion prompts when no messages have been sent.
- Streams assistant responses incrementally via SSE delta events.
- Auto-scrolls to the latest message.

No props — self-contained stateful component.

---

### `ChatMessage`

**Path:** `src/components/chat/ChatMessage.tsx`

Renders a single chat bubble for a user or assistant message.

```ts
interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
}
```

- User messages are right-aligned with a blue background.
- Assistant messages are left-aligned with a grey background.
- When `isStreaming` is `true` and `content` is empty, an animated `...` typing indicator is shown.
- Inline markdown is supported: `**bold**` → `<strong>`, `` `code` `` → `<code>`, and newlines → `<br>`.

---

## Dashboard

### `KpiCard`

**Path:** `src/components/dashboard/KpiCard.tsx`

A white bordered card for displaying a single key performance indicator.

```ts
interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  icon?: string;
}
```

- Numeric `value` is formatted with `toLocaleString()`.
- `trend` colours the `subtitle` text: `"up"` → green, `"down"` → red, `"neutral"` → grey.

---

### `DateRangePicker`

**Path:** `src/components/dashboard/DateRangePicker.tsx`

A controlled input that renders either a date picker or a rolling-period selector.

```ts
interface DateRangePickerProps {
  value: string;
  onChange: (value: string) => void;
  mode: "day" | "range";
}
```

- `mode="day"` renders an `<input type="date">`.
- `mode="range"` renders a `<select>` with options `28d` and `custom`.

> **Note:** This component is defined but not currently used by any page. Pages implement their own inline controls directly.

---

## Layout

### `Header`

**Path:** `src/components/layout/Header.tsx`

A full-width page header with a title, optional subtitle, and optional action slot.

```ts
interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}
```

---

### `Sidebar`

**Path:** `src/components/layout/Sidebar.tsx`

Fixed navigation sidebar (dark grey, 240 px wide). Collapsed to a hamburger menu on mobile (`md` breakpoint).

Navigation items:

| Label | Route | Icon |
|---|---|---|
| Overview | `/` | 📊 |
| Users | `/users` | 👥 |
| Settings | `/settings` | ⚙️ |

Active state is determined by `usePathname()`. The root `/` only matches exactly; all other routes use `startsWith`.

---

## UI Primitives

### `Badge`

**Path:** `src/components/ui/Badge.tsx`

```ts
interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
}
```

| Variant | Colours |
|---|---|
| `default` | Grey |
| `success` | Green |
| `warning` | Yellow |
| `danger` | Red |
| `info` | Blue |

---

### `Card`

**Path:** `src/components/ui/Card.tsx`

```ts
interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}
```

White rounded card with a subtle border and shadow. When `title` is provided, a header section is rendered above the body.

---

### `ErrorMessage`

**Path:** `src/components/ui/ErrorMessage.tsx`

```ts
interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}
```

Red-tinted alert box. When `onRetry` is provided, a "Try again" link is rendered.

---

### `LoadingSpinner`

**Path:** `src/components/ui/LoadingSpinner.tsx`

```ts
// Props
{ text?: string }  // default: "Loading..."
```

Centred spinning circle with an optional status message below.
