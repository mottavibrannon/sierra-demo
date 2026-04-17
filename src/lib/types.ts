import { z } from "zod";

// ---------------------------------------------------------------------------
// Escalation Reason — the 4 categories of escalation
// ---------------------------------------------------------------------------

export const ESCALATION_REASONS = [
  "KNOWLEDGE_GAP",
  "POLICY_RULE",
  "SYSTEM_ACCESS",
  "CUSTOMER_REQUEST",
] as const;

export const EscalationReasonSchema = z.enum(ESCALATION_REASONS);
export type EscalationReason = z.infer<typeof EscalationReasonSchema>;

/** Human-readable labels for each reason. */
export const ESCALATION_REASON_LABELS: Record<EscalationReason, string> = {
  KNOWLEDGE_GAP: "Knowledge Gap",
  POLICY_RULE: "Policy Rule",
  SYSTEM_ACCESS: "System Access",
  CUSTOMER_REQUEST: "Customer Request",
};

/** Short descriptions for each reason. */
export const ESCALATION_REASON_DESCRIPTIONS: Record<EscalationReason, string> =
  {
    KNOWLEDGE_GAP: "Documentation is missing or incomplete",
    POLICY_RULE: "Inquiry type warrants escalation per policy",
    SYSTEM_ACCESS: "Lack of access to a system of record",
    CUSTOMER_REQUEST: "Customer asked to speak with someone",
  };

// ---------------------------------------------------------------------------
// Agent Attempt — what the agent tried before escalating
// ---------------------------------------------------------------------------

export const ATTEMPT_OUTCOMES = [
  "NOT_FOUND",
  "ACCESS_DENIED",
  "PARTIAL_MATCH",
  "STALE_CONTENT",
  "ERROR",
] as const;

export const AttemptOutcomeSchema = z.enum(ATTEMPT_OUTCOMES);
export type AttemptOutcome = z.infer<typeof AttemptOutcomeSchema>;

export const AgentAttemptSchema = z.object({
  system: z.string(), // e.g. "knowledge_base", "OMS", "CRM"
  resource: z.string(), // specific doc ID, API endpoint, or search query
  action: z.string(), // e.g. "search", "api_call", "lookup"
  outcome: AttemptOutcomeSchema,
  detail: z.string().optional(), // raw error, empty result, etc.
});

export type AgentAttempt = z.infer<typeof AgentAttemptSchema>;

// ---------------------------------------------------------------------------
// Suggested Action — a concrete recommendation tied to evidence
// ---------------------------------------------------------------------------

export const ACTION_TYPES = ["DOC_CHANGE", "API_CHANGE"] as const;
export const ActionTypeSchema = z.enum(ACTION_TYPES);
export type ActionType = z.infer<typeof ActionTypeSchema>;

export const ACTION_STATUSES = ["PENDING", "ACCEPTED", "DISMISSED"] as const;
export const ActionStatusSchema = z.enum(ACTION_STATUSES);
export type ActionStatus = z.infer<typeof ActionStatusSchema>;

export const SuggestedActionSchema = z.object({
  type: ActionTypeSchema,
  system: z.string(), // which system needs the change
  resource: z.string(), // specific doc or endpoint to create/update
  title: z.string(),
  description: z.string(),
  evidence: z.array(AgentAttemptSchema), // attempts justifying this recommendation
  confidence: z.number().min(0).max(1).optional(),
  status: ActionStatusSchema.optional().default("PENDING"),
});

export type SuggestedAction = z.infer<typeof SuggestedActionSchema>;

// ---------------------------------------------------------------------------
// Escalation Event — the core domain entity
// ---------------------------------------------------------------------------

export const EscalationEventSchema = z.object({
  id: z.string(),
  createdAt: z.string(), // ISO 8601
  agentId: z.string(),
  conversationId: z.string(),
  reason: EscalationReasonSchema,
  summary: z.string(),
  handleTimeMinutes: z.number().positive(), // time human agent spent resolving after handoff
  agentAttempts: z.array(AgentAttemptSchema),
  suggestedActions: z.array(SuggestedActionSchema),
});

export type EscalationEvent = z.infer<typeof EscalationEventSchema>;

// ---------------------------------------------------------------------------
// API Request Schemas
// ---------------------------------------------------------------------------

/** POST /api/escalations — create a new escalation event. */
export const CreateEscalationSchema = z.object({
  agentId: z.string().min(1),
  conversationId: z.string().min(1),
  reason: EscalationReasonSchema,
  summary: z.string().min(1),
  handleTimeMinutes: z.number().positive(),
  agentAttempts: z.array(AgentAttemptSchema).default([]),
  suggestedActions: z.array(SuggestedActionSchema).default([]),
});

export type CreateEscalationInput = z.infer<typeof CreateEscalationSchema>;

// ---------------------------------------------------------------------------
// Trend Direction — week-over-week movement
// ---------------------------------------------------------------------------

export const TREND_DIRECTIONS = [
  "rising",
  "falling",
  "stable",
  "new",
] as const;

export const TrendDirectionSchema = z.enum(TREND_DIRECTIONS);
export type TrendDirection = z.infer<typeof TrendDirectionSchema>;

// ---------------------------------------------------------------------------
// Weekly Count — per-week breakdown for trend visualization
// ---------------------------------------------------------------------------

export const WeeklyCountSchema = z.object({
  weekStart: z.string(), // ISO 8601 Monday of the week
  count: z.number().int().nonnegative(),
  totalHandleTimeMinutes: z.number().nonnegative(),
});

export type WeeklyCount = z.infer<typeof WeeklyCountSchema>;

// ---------------------------------------------------------------------------
// Action Cluster — aggregated remediation target across multiple escalations
// ---------------------------------------------------------------------------

/** A single distinct query/attempt observed across events in the cluster. */
export const DistinctQuerySchema = z.object({
  query: z.string(),
  outcome: AttemptOutcomeSchema,
  count: z.number().int().positive(),
});

export type DistinctQuery = z.infer<typeof DistinctQuerySchema>;

/** Aggregated remediation target grouped by (type, system, resource). */
export const ActionClusterSchema = z.object({
  key: z.string(),
  type: ActionTypeSchema,
  system: z.string(),
  resource: z.string(),
  title: z.string(),
  description: z.string(),
  escalationCount: z.number().int().nonnegative(),
  distinctQueries: z.array(DistinctQuerySchema),
  topOutcome: AttemptOutcomeSchema,
  firstSeen: z.string(), // ISO 8601
  lastSeen: z.string(), // ISO 8601
  escalationIds: z.array(z.string()),
  // Trend fields
  weeklyBreakdown: z.array(WeeklyCountSchema),
  trend: TrendDirectionSchema,
  periodOverPeriodChange: z.number(), // e.g. 0.5 = +50%, -0.33 = -33%
  // Operational cost fields
  avgHandleTimeMinutes: z.number().nonnegative(),
  weeklyAgentHours: z.number().nonnegative(), // most recent week's burden in hours
  handleTimeTrend: TrendDirectionSchema, // is per-incident time rising/falling?
});

export type ActionCluster = z.infer<typeof ActionClusterSchema>;

// ---------------------------------------------------------------------------
// Reason Summary — per-reason aggregate stats for summary cards
// ---------------------------------------------------------------------------

export interface ReasonSummary {
  count: number;
  priorWeekCount: number;
  currentWeekCount: number;
  trend: TrendDirection;
  weeklyAgentHours: number;
  priorWeekAgentHours: number;
  agentHoursTrend: TrendDirection;
}

// ---------------------------------------------------------------------------
// API Request Schemas
// ---------------------------------------------------------------------------

/** POST /api/escalations/:id/actions — attach actions to an escalation. */
export const AttachActionsSchema = z.object({
  actions: z.array(SuggestedActionSchema).min(1),
});

export type AttachActionsInput = z.infer<typeof AttachActionsSchema>;
