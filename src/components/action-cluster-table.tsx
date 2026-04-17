"use client";

import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type {
  ActionCluster,
  AttemptOutcome,
  EscalationReason,
  TrendDirection,
} from "@/lib/types";
import {
  TrendingUpIcon,
  TrendingDownIcon,
  MinusIcon,
  SparklesIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function outcomeLabel(outcome: AttemptOutcome): string {
  switch (outcome) {
    case "ACCESS_DENIED":
      return "Access Denied";
    case "NOT_FOUND":
      return "Not Found";
    case "PARTIAL_MATCH":
      return "Partial Match";
    case "STALE_CONTENT":
      return "Stale Content";
    case "ERROR":
      return "Error";
  }
}

function outcomeBadgeVariant(
  outcome: AttemptOutcome
): "destructive" | "secondary" | "outline" {
  switch (outcome) {
    case "ACCESS_DENIED":
    case "NOT_FOUND":
    case "ERROR":
      return "destructive";
    case "PARTIAL_MATCH":
    case "STALE_CONTENT":
      return "secondary";
  }
}

function typeBadgeVariant(
  type: "DOC_CHANGE" | "API_CHANGE"
): "default" | "outline" {
  return type === "DOC_CHANGE" ? "default" : "outline";
}

function typeLabel(type: "DOC_CHANGE" | "API_CHANGE"): string {
  return type === "DOC_CHANGE" ? "Doc Change" : "API Change";
}

// ---------------------------------------------------------------------------
// Trend icon component
// ---------------------------------------------------------------------------

function TrendIcon({ trend }: { trend: TrendDirection }) {
  switch (trend) {
    case "rising":
      return <TrendingUpIcon className="size-4 text-red-500" />;
    case "falling":
      return <TrendingDownIcon className="size-4 text-green-500" />;
    case "new":
      return <SparklesIcon className="size-4 text-amber-500" />;
    case "stable":
      return <MinusIcon className="size-4 text-muted-foreground" />;
  }
}

// ---------------------------------------------------------------------------
// Sorting
// ---------------------------------------------------------------------------

type SortField = "escalations" | "agentHours";
type SortDirection = "asc" | "desc";

interface SortState {
  field: SortField;
  direction: SortDirection;
}

function SortIcon({
  field,
  activeSort,
}: {
  field: SortField;
  activeSort: SortState | null;
}) {
  if (activeSort?.field !== field) {
    return <ArrowUpDownIcon className="size-3.5 text-muted-foreground/50" />;
  }
  return activeSort.direction === "desc" ? (
    <ArrowDownIcon className="size-3.5" />
  ) : (
    <ArrowUpIcon className="size-3.5" />
  );
}

function sortClusters(
  clusters: ActionCluster[],
  sort: SortState | null
): ActionCluster[] {
  if (!sort) return clusters;

  const sorted = [...clusters];
  const accessor: (c: ActionCluster) => number =
    sort.field === "escalations"
      ? (c) => c.escalationCount
      : (c) => c.weeklyAgentHours;

  const multiplier = sort.direction === "desc" ? -1 : 1;
  sorted.sort((a, b) => multiplier * (accessor(a) - accessor(b)));
  return sorted;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ActionClusterTableProps {
  clusters: ActionCluster[];
  reasonFilter: EscalationReason | null;
  /** Map from escalation ID -> reason, used for filtering clusters by reason */
  escalationReasonMap: Map<string, EscalationReason>;
  onSelectCluster: (cluster: ActionCluster) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ActionClusterTable({
  clusters,
  reasonFilter,
  escalationReasonMap,
  onSelectCluster,
}: ActionClusterTableProps) {
  const [sort, setSort] = useState<SortState | null>(null);

  // Filter clusters by reason if a filter is active.
  // A cluster matches a reason if any of its escalation events have that reason.
  const filtered = useMemo(() => {
    const base = reasonFilter
      ? clusters.filter((c) =>
          c.escalationIds.some(
            (id) => escalationReasonMap.get(id) === reasonFilter
          )
        )
      : clusters;
    return sortClusters(base, sort);
  }, [clusters, reasonFilter, escalationReasonMap, sort]);

  const toggleSort = (field: SortField) => {
    setSort((prev) => {
      if (prev?.field === field) {
        // Cycle: desc -> asc -> off
        if (prev.direction === "desc") return { field, direction: "asc" };
        return null; // turn off
      }
      // First click on a new column defaults to desc (highest first)
      return { field, direction: "desc" };
    });
  };

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border bg-card p-12 text-center">
        <p className="text-muted-foreground">No action clusters found.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Seed demo data to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12 text-center">#</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>System</TableHead>
            <TableHead>What to fix</TableHead>
            <TableHead className="text-right">
              <button
                type="button"
                onClick={() => toggleSort("escalations")}
                className="inline-flex items-center gap-1 text-right hover:text-foreground transition-colors"
              >
                Escalations
                <SortIcon field="escalations" activeSort={sort} />
              </button>
            </TableHead>
            <TableHead className="text-right">
              <button
                type="button"
                onClick={() => toggleSort("agentHours")}
                className="inline-flex items-center gap-1 text-right hover:text-foreground transition-colors"
              >
                Agent hrs
                <SortIcon field="agentHours" activeSort={sort} />
              </button>
            </TableHead>
            <TableHead>Top Outcome</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((cluster, idx) => (
            <TableRow
              key={cluster.key}
              className="cursor-pointer"
              onClick={() => onSelectCluster(cluster)}
            >
              <TableCell className="text-center text-muted-foreground tabular-nums">
                {idx + 1}
              </TableCell>
              <TableCell>
                <Badge
                  variant={typeBadgeVariant(cluster.type)}
                  className="text-xs"
                >
                  {typeLabel(cluster.type)}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {cluster.system}
                </Badge>
              </TableCell>
              <TableCell className="max-w-sm">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{cluster.title}</span>
                  <span className="text-xs text-muted-foreground font-mono truncate">
                    {cluster.resource}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <span className="tabular-nums font-semibold">
                    {cluster.escalationCount}
                  </span>
                  <TrendIcon trend={cluster.trend} />
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <span className="tabular-nums text-sm">
                    {cluster.weeklyAgentHours}h
                  </span>
                  <TrendIcon trend={cluster.handleTimeTrend} />
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant={outcomeBadgeVariant(cluster.topOutcome)}
                  className="text-xs"
                >
                  {outcomeLabel(cluster.topOutcome)}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
