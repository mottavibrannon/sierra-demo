import { ESCALATION_REASON_LABELS, type EscalationReason } from "@/lib/types";
import type { TriageBrief as TriageBriefData } from "@/lib/analysis";
import { LightbulbIcon } from "lucide-react";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface TriageBriefProps {
  brief: TriageBriefData | null;
  onSelectReason?: (reason: EscalationReason) => void;
  onSelectCluster?: (clusterKey: string) => void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function pctColor(label: string): string {
  if (label.startsWith("+")) return "text-red-500";
  if (label.startsWith("-")) return "text-green-500";
  return "text-muted-foreground";
}

function reasonLabel(reason: EscalationReason): string {
  return ESCALATION_REASON_LABELS[reason];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TriageBrief({ brief, onSelectReason, onSelectCluster }: TriageBriefProps) {
  if (!brief) return null;

  const { totalThisWeek, pctChangeLabel, topReason, topCluster, recoverableHours } =
    brief;

  return (
    <div className="flex items-start gap-3 rounded-lg border bg-muted/30 px-4 py-3">
      <LightbulbIcon className="mt-0.5 size-4 shrink-0 text-amber-500" />
      <p className="text-sm text-muted-foreground leading-relaxed">
        <span className="font-semibold text-foreground">
          {totalThisWeek} escalation{totalThisWeek !== 1 ? "s" : ""} this week
        </span>{" "}
        <span className={pctColor(pctChangeLabel)}>
          ({pctChangeLabel} vs last)
        </span>
        .{" "}
        {topCluster ? (
          <>
            Your biggest lever is{" "}
            <button
              type="button"
              onClick={() => onSelectReason?.(topReason)}
              className="cursor-pointer font-medium text-foreground underline decoration-dotted underline-offset-2 hover:text-primary transition-colors"
            >
              {reasonLabel(topReason)}
            </button>{" "}
            — the top cluster{" "}
            <button
              type="button"
              onClick={() => onSelectCluster?.(topCluster.key)}
              className="cursor-pointer font-medium text-foreground underline decoration-dotted underline-offset-2 hover:text-primary transition-colors"
            >
              &ldquo;{topCluster.title}&rdquo;
            </button>{" "}
            alone costs{" "}
            <span className="font-semibold text-foreground tabular-nums">
              {topCluster.weeklyAgentHours} agent hrs/week
            </span>
            .{" "}
            {recoverableHours > 0 && (
              <>
                Resolving the top 3 clusters would recover{" "}
                <span className="font-semibold text-foreground tabular-nums">
                  ~{recoverableHours} hrs/week
                </span>
                .
              </>
            )}
          </>
        ) : (
          <>
            Top reason:{" "}
            <button
              type="button"
              onClick={() => onSelectReason?.(topReason)}
              className="cursor-pointer font-medium text-foreground underline decoration-dotted underline-offset-2 hover:text-primary transition-colors"
            >
              {reasonLabel(topReason)}
            </button>
            .
          </>
        )}
      </p>
    </div>
  );
}
