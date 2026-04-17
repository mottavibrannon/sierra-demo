"use client";

import { useMemo } from "react";
import { EscalationSummaryCards } from "@/components/escalation-summary-cards";
import { ActionClusterTable } from "@/components/action-cluster-table";
import { ActionClusterDetailSheet } from "@/components/action-cluster-detail-sheet";
import type {
  ActionCluster,
  EscalationEvent,
  EscalationReason,
  ReasonSummary,
} from "@/lib/types";
import { CalendarIcon, Loader2Icon } from "lucide-react";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface OpsReviewDashboardProps {
  escalations: EscalationEvent[];
  clusters: ActionCluster[];
  reasonSummaries: Record<EscalationReason, ReasonSummary>;
  loading: boolean;
  error: string | null;
  // Controlled filter / selection state (lifted to parent)
  selectedReason: EscalationReason | null;
  onSelectReason: (reason: EscalationReason | null) => void;
  selectedCluster: ActionCluster | null;
  sheetOpen: boolean;
  onSelectCluster: (cluster: ActionCluster) => void;
  onSheetOpenChange: (open: boolean) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function OpsReviewDashboard({
  escalations,
  clusters,
  reasonSummaries,
  loading,
  error,
  selectedReason,
  onSelectReason,
  selectedCluster,
  sheetOpen,
  onSelectCluster,
  onSheetOpenChange,
}: OpsReviewDashboardProps) {
  // Derived: map from escalation ID -> reason (used by table for filtering)
  const escalationReasonMap = useMemo(() => {
    const map = new Map<string, EscalationReason>();
    for (const e of escalations) {
      map.set(e.id, e.reason);
    }
    return map;
  }, [escalations]);

  return (
    <div className="flex flex-col gap-6">
      {/* Error state */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center p-12">
          <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Content */}
      {!loading && (
        <>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarIcon className="size-4" />
            <span>Last 4 weeks</span>
          </div>

          <EscalationSummaryCards
            summaries={reasonSummaries}
            selectedReason={selectedReason}
            onSelectReason={onSelectReason}
          />

          <ActionClusterTable
            clusters={clusters}
            reasonFilter={selectedReason}
            escalationReasonMap={escalationReasonMap}
            onSelectCluster={onSelectCluster}
          />
        </>
      )}

      {/* Detail sheet */}
      <ActionClusterDetailSheet
        cluster={selectedCluster}
        escalations={escalations}
        open={sheetOpen}
        onOpenChange={onSheetOpenChange}
      />
    </div>
  );
}
