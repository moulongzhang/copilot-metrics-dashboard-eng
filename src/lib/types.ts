// ─── Report Download Response ─────────────────────────────────────────
export interface ReportDownloadResponse {
  download_links: string[];
  report_day?: string;
  report_start_day?: string;
  report_end_day?: string;
}

// ─── User-Level Metrics (NDJSON record) ───────────────────────────────
export interface UserMetricsRecord {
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

// ─── Enterprise/Org-Level Metrics (NDJSON record) ─────────────────────
export interface EnterpriseDayTotals {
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

export interface EnterpriseMetricsRecord {
  enterprise_id: string;
  report_start_day: string;
  report_end_day: string;
  day_totals: EnterpriseDayTotals[];
  etl_id?: string;
  day_partition?: string;
  entity_id_partition?: number;
}

// ─── Org-Level Metrics (NDJSON record) ────────────────────────────────
export interface OrgDayTotals {
  day: string;
  organization_id: string;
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

export interface OrgMetricsRecord {
  organization_id: string;
  report_start_day: string;
  report_end_day: string;
  day_totals: OrgDayTotals[];
  etl_id?: string;
  day_partition?: string;
  entity_id_partition?: number;
}

// ─── Shared Sub-Types ─────────────────────────────────────────────────
export interface IdeTotal {
  ide: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
  user_initiated_interaction_count: number;
  last_known_ide_version?: {
    ide_version: string;
    sampled_at: string;
  };
  last_known_plugin_version?: {
    plugin: string;
    plugin_version: string;
    sampled_at: string;
  };
}

export interface FeatureTotal {
  feature: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
  user_initiated_interaction_count: number;
}

export interface LanguageFeatureTotal {
  language: string;
  feature: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

export interface ModelFeatureTotal {
  model: string;
  feature: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
  user_initiated_interaction_count: number;
}

export interface LanguageModelTotal {
  language: string;
  model: string;
  code_generation_activity_count: number;
  code_acceptance_activity_count: number;
  loc_suggested_to_add_sum: number;
  loc_suggested_to_delete_sum: number;
  loc_added_sum: number;
  loc_deleted_sum: number;
}

export interface CliTotals {
  session_count: number;
  request_count: number;
  prompt_count: number;
  token_usage: {
    output_tokens_sum: number;
    prompt_tokens_sum: number;
    avg_tokens_per_request: number;
  };
  last_known_cli_version?: {
    cli_version: string;
    sampled_at: string;
  };
}

export interface PullRequestMetrics {
  total_created: number;
  total_reviewed: number;
  total_merged: number;
  median_minutes_to_merge: number;
  total_suggestions: number;
  total_applied_suggestions: number;
  total_created_by_copilot: number;
  total_reviewed_by_copilot: number;
  total_merged_created_by_copilot: number;
  median_minutes_to_merge_copilot_authored: number;
  total_copilot_suggestions: number;
  total_copilot_applied_suggestions: number;
}

// ─── Dashboard Aggregated Types ───────────────────────────────────────
export interface DashboardKpis {
  totalActiveUsers: number;
  weeklyActiveUsers: number;
  monthlyActiveUsers: number;
  monthlyActiveAgentUsers: number;
  monthlyActiveChatUsers: number;
  locAdded: number;
  locSuggested: number;
  acceptanceRate: number;
  codeGenerations: number;
  codeAcceptances: number;
  interactions: number;
}

export interface DailyTrend {
  date: string;
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  locAdded: number;
  locSuggested: number;
  acceptanceRate: number;
  interactions: number;
}

export interface FeatureBreakdown {
  feature: string;
  locAdded: number;
  locSuggested: number;
  generations: number;
  acceptances: number;
  interactions: number;
}

export interface IdeBreakdown {
  ide: string;
  locAdded: number;
  generations: number;
}

export interface LanguageBreakdown {
  language: string;
  locAdded: number;
  locSuggested: number;
  generations: number;
}

export interface UserSummary {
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
