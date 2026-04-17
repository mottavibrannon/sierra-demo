import type {
  EscalationEvent,
  ActionCluster,
  AttemptOutcome,
  DistinctQuery,
  TrendDirection,
  WeeklyCount,
  ReasonSummary,
  EscalationReason,
} from "./types";
import { ESCALATION_REASONS } from "./types";

// ---------------------------------------------------------------------------
// Week helpers
// ---------------------------------------------------------------------------

/** Returns the ISO Monday (start-of-week) for a given date string. */
export function getWeekStart(isoDate: string): string {
  const d = new Date(isoDate);
  const day = d.getUTCDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? 6 : day - 1; // days since Monday
  d.setUTCDate(d.getUTCDate() - diff);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10); // "YYYY-MM-DD"
}

/**
 * Returns the last N Monday dates (most recent first), ending with
 * the Monday of the current week.
 */
function getRecentWeekStarts(n: number): string[] {
  const now = new Date();
  const currentWeekStart = getWeekStart(now.toISOString());
  const weeks: string[] = [];
  const d = new Date(currentWeekStart);
  for (let i = 0; i < n; i++) {
    weeks.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() - 7);
  }
  return weeks.reverse(); // oldest first
}

// ---------------------------------------------------------------------------
// Trend classification
// ---------------------------------------------------------------------------

function classifyTrend(
  currentCount: number,
  priorCount: number,
  allInCurrentWeek: boolean
): TrendDirection {
  if (allInCurrentWeek && currentCount > 0) return "new";
  if (currentCount > priorCount) return "rising";
  if (currentCount < priorCount) return "falling";
  return "stable";
}

function computePeriodChange(current: number, prior: number): number {
  if (prior === 0) return current > 0 ? 1 : 0; // 100% increase if new, 0 if both zero
  return (current - prior) / prior;
}

// ---------------------------------------------------------------------------
// Outcome helpers
// ---------------------------------------------------------------------------

function topOutcome(queries: DistinctQuery[]): AttemptOutcome {
  if (queries.length === 0) return "NOT_FOUND";

  const counts = new Map<AttemptOutcome, number>();
  for (const q of queries) {
    counts.set(q.outcome, (counts.get(q.outcome) ?? 0) + q.count);
  }

  let best: AttemptOutcome = queries[0].outcome;
  let bestCount = 0;
  for (const [outcome, count] of counts) {
    if (count > bestCount) {
      best = outcome;
      bestCount = count;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Composite sort score
// ---------------------------------------------------------------------------

function sortScore(cluster: ActionCluster): number {
  const trendWeight: Record<TrendDirection, number> = {
    new: 4,
    rising: 3,
    stable: 1,
    falling: 0,
  };
  return trendWeight[cluster.trend] * 1000 + cluster.escalationCount;
}

// ---------------------------------------------------------------------------
// Core clustering function
// ---------------------------------------------------------------------------

/** Build a stable compound key for grouping suggested actions. */
function clusterKey(type: string, system: string, resource: string): string {
  return `${type}::${system}::${resource}`;
}

interface ClusterAccumulator {
  type: string;
  system: string;
  resource: string;
  title: string;
  description: string;
  escalationIds: Set<string>;
  queryMap: Map<string, DistinctQuery>;
  firstSeen: string;
  lastSeen: string;
  /** All event dates + handle times for weekly bucketing */
  eventData: Array<{ createdAt: string; handleTimeMinutes: number }>;
}

/**
 * Groups escalation events by their suggested action remediation targets.
 *
 * Each `SuggestedAction` on each event is assigned to a cluster keyed by
 * `(type, system, resource)`. The result includes weekly breakdown, trend
 * classification, handle time aggregation, and is sorted by a composite
 * score (trend weight + volume).
 *
 * Events with no suggested actions (by-design escalations) are excluded
 * from the clusters since there is nothing to fix.
 * 
 */
export function buildActionClusters(
  escalations: EscalationEvent[]
): ActionCluster[] {
  const accumulators = new Map<string, ClusterAccumulator>();

  for (const event of escalations) {
    for (const action of event.suggestedActions) {
      const key = clusterKey(action.type, action.system, action.resource);

      let acc = accumulators.get(key);
      if (!acc) {
        acc = {
          type: action.type,
          system: action.system,
          resource: action.resource,
          title: action.title,
          description: action.description,
          escalationIds: new Set(),
          queryMap: new Map(),
          firstSeen: event.createdAt,
          lastSeen: event.createdAt,
          eventData: [],
        };
        accumulators.set(key, acc);
      }

      // Track which escalations contribute to this cluster
      if (!acc.escalationIds.has(event.id)) {
        acc.escalationIds.add(event.id);
        acc.eventData.push({
          createdAt: event.createdAt,
          handleTimeMinutes: event.handleTimeMinutes,
        });
      }

      // Update date range
      if (event.createdAt < acc.firstSeen) acc.firstSeen = event.createdAt;
      if (event.createdAt > acc.lastSeen) acc.lastSeen = event.createdAt;

      // Aggregate evidence queries
      for (const attempt of action.evidence) {
        const queryKey = `${attempt.resource}::${attempt.outcome}`;
        const existing = acc.queryMap.get(queryKey);
        if (existing) {
          existing.count += 1;
        } else {
          acc.queryMap.set(queryKey, {
            query: attempt.resource,
            outcome: attempt.outcome,
            count: 1,
          });
        }
      }
    }
  }

  // Build the 4-week window
  const weekStarts = getRecentWeekStarts(4);

  // Convert accumulators to ActionCluster objects
  const clusters: ActionCluster[] = [];
  for (const [key, acc] of accumulators) {
    const distinctQueries = Array.from(acc.queryMap.values()).sort(
      (a, b) => b.count - a.count
    );

    // Weekly bucketing
    const weeklyBreakdown: WeeklyCount[] = weekStarts.map((ws) => ({
      weekStart: ws,
      count: 0,
      totalHandleTimeMinutes: 0,
    }));

    // Track whether ALL events fall in the most recent week
    const currentWeek = weekStarts[weekStarts.length - 1];
    let allInCurrentWeek = true;

    for (const ed of acc.eventData) {
      const eventWeek = getWeekStart(ed.createdAt);
      if (eventWeek !== currentWeek) allInCurrentWeek = false;
      const bucket = weeklyBreakdown.find((wb) => wb.weekStart === eventWeek);
      if (bucket) {
        bucket.count += 1;
        bucket.totalHandleTimeMinutes += ed.handleTimeMinutes;
      }
      // Events outside the 4-week window are counted in totals but not bucketed
    }

    const currentWeekBucket = weeklyBreakdown[weeklyBreakdown.length - 1];
    const priorWeekBucket = weeklyBreakdown[weeklyBreakdown.length - 2];

    // Trend classification (based on escalation count)
    const trend = classifyTrend(
      currentWeekBucket.count,
      priorWeekBucket.count,
      allInCurrentWeek
    );
    const periodOverPeriodChange = computePeriodChange(
      currentWeekBucket.count,
      priorWeekBucket.count
    );

    // Handle time aggregation
    const totalHandleTime = acc.eventData.reduce(
      (sum, ed) => sum + ed.handleTimeMinutes,
      0
    );
    const avgHandleTimeMinutes =
      acc.eventData.length > 0
        ? Math.round((totalHandleTime / acc.eventData.length) * 10) / 10
        : 0;

    const weeklyAgentHours =
      Math.round((currentWeekBucket.totalHandleTimeMinutes / 60) * 10) / 10;

    // Handle time trend: compare avg handle time current vs prior week
    const currentWeekEvents = acc.eventData.filter(
      (ed) => getWeekStart(ed.createdAt) === currentWeek
    );
    const priorWeek = weekStarts[weekStarts.length - 2];
    const priorWeekEvents = acc.eventData.filter(
      (ed) => getWeekStart(ed.createdAt) === priorWeek
    );

    const currentAvgHT =
      currentWeekEvents.length > 0
        ? currentWeekEvents.reduce((s, e) => s + e.handleTimeMinutes, 0) /
          currentWeekEvents.length
        : 0;
    const priorAvgHT =
      priorWeekEvents.length > 0
        ? priorWeekEvents.reduce((s, e) => s + e.handleTimeMinutes, 0) /
          priorWeekEvents.length
        : 0;

    let handleTimeTrend: TrendDirection;
    if (currentWeekEvents.length === 0 && priorWeekEvents.length === 0) {
      handleTimeTrend = "stable";
    } else if (priorWeekEvents.length === 0 && currentWeekEvents.length > 0) {
      handleTimeTrend = "new";
    } else if (currentAvgHT > priorAvgHT * 1.1) {
      handleTimeTrend = "rising";
    } else if (currentAvgHT < priorAvgHT * 0.9) {
      handleTimeTrend = "falling";
    } else {
      handleTimeTrend = "stable";
    }

    clusters.push({
      key,
      type: acc.type as ActionCluster["type"],
      system: acc.system,
      resource: acc.resource,
      title: acc.title,
      description: acc.description,
      escalationCount: acc.escalationIds.size,
      distinctQueries,
      topOutcome: topOutcome(distinctQueries),
      firstSeen: acc.firstSeen,
      lastSeen: acc.lastSeen,
      escalationIds: Array.from(acc.escalationIds),
      weeklyBreakdown,
      trend,
      periodOverPeriodChange,
      avgHandleTimeMinutes,
      weeklyAgentHours,
      handleTimeTrend,
    });
  }

  // Sort by composite score: trend weight + volume
  clusters.sort((a, b) => sortScore(b) - sortScore(a));

  return clusters;
}

// ---------------------------------------------------------------------------
// Reason summaries for summary cards
// ---------------------------------------------------------------------------

/**
 * Computes per-reason aggregate stats for the summary cards.
 * Returns stats for all 4 reasons (including those with 0 events).
 */
export function buildReasonSummaries(
  escalations: EscalationEvent[]
): Record<EscalationReason, ReasonSummary> {
  const weekStarts = getRecentWeekStarts(4);
  const currentWeek = weekStarts[weekStarts.length - 1];
  const priorWeek = weekStarts[weekStarts.length - 2];

  const result = {} as Record<EscalationReason, ReasonSummary>;

  for (const reason of ESCALATION_REASONS) {
    const reasonEvents = escalations.filter((e) => e.reason === reason);

    const currentWeekEvents = reasonEvents.filter(
      (e) => getWeekStart(e.createdAt) === currentWeek
    );
    const priorWeekEvents = reasonEvents.filter(
      (e) => getWeekStart(e.createdAt) === priorWeek
    );

    const currentWeekHandleTime = currentWeekEvents.reduce(
      (sum, e) => sum + e.handleTimeMinutes,
      0
    );
    const priorWeekHandleTime = priorWeekEvents.reduce(
      (sum, e) => sum + e.handleTimeMinutes,
      0
    );

    const currentCount = currentWeekEvents.length;
    const priorCount = priorWeekEvents.length;

    let trend: TrendDirection;
    if (currentCount > 0 && priorCount === 0) {
      const allCurrent = reasonEvents.every(
        (e) => getWeekStart(e.createdAt) === currentWeek
      );
      trend = allCurrent ? "new" : "rising";
    } else if (currentCount > priorCount) {
      trend = "rising";
    } else if (currentCount < priorCount) {
      trend = "falling";
    } else {
      trend = "stable";
    }

    const weeklyAgentHours =
      Math.round((currentWeekHandleTime / 60) * 10) / 10;
    const priorWeekAgentHours =
      Math.round((priorWeekHandleTime / 60) * 10) / 10;

    let agentHoursTrend: TrendDirection;
    if (weeklyAgentHours > 0 && priorWeekAgentHours === 0) {
      agentHoursTrend = "new";
    } else if (weeklyAgentHours > priorWeekAgentHours) {
      agentHoursTrend = "rising";
    } else if (weeklyAgentHours < priorWeekAgentHours) {
      agentHoursTrend = "falling";
    } else {
      agentHoursTrend = "stable";
    }

    result[reason] = {
      count: reasonEvents.length,
      priorWeekCount: priorCount,
      currentWeekCount: currentCount,
      trend,
      weeklyAgentHours,
      priorWeekAgentHours,
      agentHoursTrend,
    };
  }

  return result;
}

// ---------------------------------------------------------------------------
// Triage Brief — synthesized insight for the top of the dashboard
// ---------------------------------------------------------------------------

export interface TriageBrief {
  totalThisWeek: number;
  totalLastWeek: number;
  /** e.g. "+15%" or "-8%" */
  pctChangeLabel: string;
  /** The reason with the most escalations this week */
  topReason: EscalationReason;
  /** The single highest-cost cluster by weekly agent hours */
  topCluster: {
    key: string;
    title: string;
    weeklyAgentHours: number;
  } | null;
  /** Sum of weeklyAgentHours for the top 3 clusters */
  recoverableHours: number;
}

/**
 * Builds a structured triage brief from pre-computed clusters and reason
 * summaries. Pure function — no side effects, no LLM.
 *
 * Returns `null` when there is no data to summarize.
 */
export function buildTriageBrief(
  clusters: ActionCluster[],
  reasonSummaries: Record<EscalationReason, ReasonSummary>
): TriageBrief | null {
  // Aggregate totals across all reasons
  let totalThisWeek = 0;
  let totalLastWeek = 0;
  let topReason: EscalationReason = ESCALATION_REASONS[0];
  let topReasonCount = -1;

  for (const reason of ESCALATION_REASONS) {
    const s = reasonSummaries[reason];
    totalThisWeek += s.currentWeekCount;
    totalLastWeek += s.priorWeekCount;
    if (s.currentWeekCount > topReasonCount) {
      topReasonCount = s.currentWeekCount;
      topReason = reason;
    }
  }

  // Nothing to brief on
  if (totalThisWeek === 0 && totalLastWeek === 0) return null;

  // Percentage change label
  let pctChangeLabel: string;
  if (totalLastWeek === 0) {
    pctChangeLabel = totalThisWeek > 0 ? "+100%" : "0%";
  } else {
    const pct = Math.round(
      ((totalThisWeek - totalLastWeek) / totalLastWeek) * 100
    );
    pctChangeLabel = pct > 0 ? `+${pct}%` : `${pct}%`;
  }

  // Sort a copy by weekly agent hours (most costly first) — used for
  // both the top cluster and the recoverable-hours calculation.
  const sortedByHours = [...clusters].sort(
    (a, b) => b.weeklyAgentHours - a.weeklyAgentHours
  );

  // Top cluster by weekly agent hours
  const topCluster =
    sortedByHours.length > 0
      ? {
          key: sortedByHours[0].key,
          title: sortedByHours[0].title,
          weeklyAgentHours: sortedByHours[0].weeklyAgentHours,
        }
      : null;
  const recoverableHours =
    Math.round(
      sortedByHours.slice(0, 3).reduce((s, c) => s + c.weeklyAgentHours, 0) *
        10
    ) / 10;

  return {
    totalThisWeek,
    totalLastWeek,
    pctChangeLabel,
    topReason,
    topCluster,
    recoverableHours,
  };
}
