# Components

All components are React Server or Client Components. Charts and interactive components use `"use client"`. Chart rendering uses [Recharts](https://recharts.org).

---

## Charts

### `ActiveUsersChart`

**File:** `src/components/charts/ActiveUsersChart.tsx`

Line chart showing **Daily Active Users** and **Weekly Active Users** over time.

```ts
interface ActiveUsersChartProps {
  data: DailyTrend[];
}
```

- Renders a `LineChart` (Recharts) at 300 px height.
- X-axis: formatted date (`Mon D`). Y-axis: user count.
- Returns a "No data available" paragraph when `data` is empty.

---

### `CodeCompletionsChart`

**File:** `src/components/charts/CodeCompletionsChart.tsx`

Area chart showing **LoC Suggested** vs **LoC Accepted** over time.

```ts
interface CodeCompletionsChartProps {
  data: DailyTrend[];
}
```

- Renders an `AreaChart` at 300 px height.
- Also used on the individual user detail page (`/users/:login`).

---

### `FeatureBreakdownChart`

**File:** `src/components/charts/FeatureBreakdownChart.tsx`

Grouped bar chart comparing **LoC Added**, **LoC Suggested**, and **Interactions** per Copilot feature.

```ts
interface FeatureBreakdownChartProps {
  data: FeatureBreakdown[];
}
```

Feature key → display label mapping:

| Key | Label |
|---|---|
| `code_completion` | Code Completion |
| `chat_panel` | Chat Panel |
| `inline_chat` | Inline Chat |
| `agent_edit` | Agent/Edit |

Unknown feature keys are displayed as-is.

---

### `IdeDistributionChart`

**File:** `src/components/charts/IdeDistributionChart.tsx`

Donut (pie) chart showing the distribution of **LoC Added** by IDE.

```ts
interface IdeDistributionChartProps {
  data: IdeBreakdown[];
}
```

- Uses a fixed 7-colour palette cycling through IDEs.
- Labels show `name (X%)` inside the chart.

---

### `LanguageBreakdownChart`

**File:** `src/components/charts/LanguageBreakdownChart.tsx`

Horizontal bar chart showing **LoC Added** per programming language.

```ts
interface LanguageBreakdownChartProps {
  data: LanguageBreakdown[];
  limit?: number;  // default: 10
}
```

- `limit` truncates the list to the top N languages (sorted descending by `locAdded`).
- Chart height scales dynamically: `max(200, limit * 35)` px.

---

### `PullRequestsChart`

**File:** `src/components/charts/PullRequestsChart.tsx`

Grouped bar chart comparing **Total** vs **By Copilot** counts for PR activities.

```ts
interface PullRequestsChartProps {
  data: PullRequestMetrics;
}
```

Categories displayed: Created, Reviewed, Merged, Suggestions, Applied.

---

## Chat

### `ChatMessage`

**File:** `src/components/chat/ChatMessage.tsx`

Renders a single chat bubble for a user or assistant message.

```ts
interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;  // shows animated dots when true and content is empty
}
```

- User messages are right-aligned with a blue background.
- Assistant messages are left-aligned with a grey background.
- Inline content formatting: `**bold**`, `` `code` ``, and `\n` → `<br>` are parsed and rendered.
- When `isStreaming` is `true` and `content` is empty, shows a three-dot animated loading indicator.

---

### `ChatPanel`

**File:** `src/components/chat/ChatPanel.tsx`

Full-featured floating chat interface. Renders as a slide-in panel anchored to the bottom-right of the viewport.

- Manages local message history and streaming state.
- Posts to `POST /api/chat` and consumes the SSE stream.
- Persists the `sessionId` returned in the `done` event so multi-turn conversations work across messages.
- Auto-scrolls to the latest message.
- Keyboard shortcut: **Enter** sends the message (Shift+Enter inserts a newline).

---

## Dashboard

### `DateRangePicker`

**File:** `src/components/dashboard/DateRangePicker.tsx`

Controlled picker that switches between 28-day rolling and a specific calendar day.

```ts
interface DateRangePickerProps {
  value: string;
  onChange: (day: string) => void;
  mode: "28d" | "custom";
}
```

---

### `KpiCard`

**File:** `src/components/dashboard/KpiCard.tsx`

Compact metric card displaying a single KPI.

```ts
interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;   // positive = green, negative = red (% change indicator)
  icon?: string;    // emoji icon displayed in top-right
}
```

---

## Layout

### `Header`

**File:** `src/components/layout/Header.tsx`

Page-level header bar with title, optional subtitle, and an optional actions slot.

```ts
interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}
```

---

### `Sidebar`

**File:** `src/components/layout/Sidebar.tsx`

Fixed navigation sidebar with links to Overview (`/`), Users (`/users`), and Settings (`/settings`).

- Sticky on desktop (`md:sticky`), drawer-style on mobile (hamburger toggle with overlay).
- Active link is highlighted using `usePathname()`.
- No props.

---

## UI Primitives

### `Badge`

**File:** `src/components/ui/Badge.tsx`

Small coloured label for categorical tags.

```ts
interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "info" | "success" | "warning" | "danger";
}
```

---

### `Card`

**File:** `src/components/ui/Card.tsx`

Bordered container card with an optional title.

```ts
interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}
```

---

### `ErrorMessage`

**File:** `src/components/ui/ErrorMessage.tsx`

Displays an error string with an optional retry button.

```ts
interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}
```

---

### `LoadingSpinner`

**File:** `src/components/ui/LoadingSpinner.tsx`

Animated spinner with a configurable label.

```ts
// Props (inline interface)
{ text?: string }  // default: "Loading..."
```
