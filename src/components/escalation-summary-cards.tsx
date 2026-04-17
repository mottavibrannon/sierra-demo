import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ESCALATION_REASONS,
  ESCALATION_REASON_LABELS,
  type EscalationReason,
  type ReasonSummary,
  type TrendDirection,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  BookOpenIcon,
  ShieldCheckIcon,
  ServerIcon,
  UserIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  MinusIcon,
  SparklesIcon,
  ClockIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Reason -> icon mapping
// ---------------------------------------------------------------------------

const REASON_ICONS: Record<EscalationReason, React.ElementType> = {
  KNOWLEDGE_GAP: BookOpenIcon,
  POLICY_RULE: ShieldCheckIcon,
  SYSTEM_ACCESS: ServerIcon,
  CUSTOMER_REQUEST: UserIcon,
};

// ---------------------------------------------------------------------------
// Trend icon
// ---------------------------------------------------------------------------

function TrendIcon({ trend, className }: { trend: TrendDirection; className?: string }) {
  const base = cn("size-3.5", className);
  switch (trend) {
    case "rising":
      return <TrendingUpIcon className={cn(base, "text-red-500")} />;
    case "falling":
      return <TrendingDownIcon className={cn(base, "text-green-500")} />;
    case "new":
      return <SparklesIcon className={cn(base, "text-amber-500")} />;
    case "stable":
      return <MinusIcon className={cn(base, "text-muted-foreground")} />;
  }
}

// ---------------------------------------------------------------------------
// Volume delta text
// ---------------------------------------------------------------------------

function formatPctChange(current: number, prior: number): string {
  if (prior === 0 && current === 0) return "0%";
  if (prior === 0) return "+100%";
  const pct = Math.round(((current - prior) / prior) * 100);
  return pct > 0 ? `+${pct}%` : `${pct}%`;
}

function VolumeDelta({ current, prior }: { current: number; prior: number }) {
  const delta = current - prior;
  if (delta === 0) {
    return (
      <span className="text-xs text-muted-foreground tabular-nums">
        {current} this week, same as last
      </span>
    );
  }

  const isUp = delta > 0;
  const pct = formatPctChange(current, prior);

  return (
    <span
      className={cn(
        "text-xs tabular-nums",
        isUp ? "text-red-500" : "text-green-500"
      )}
    >
      {current} this week ({pct} vs last)
    </span>
  );
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface EscalationSummaryCardsProps {
  summaries: Record<EscalationReason, ReasonSummary>;
  selectedReason: EscalationReason | null;
  onSelectReason: (reason: EscalationReason | null) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EscalationSummaryCards({
  summaries,
  selectedReason,
  onSelectReason,
}: EscalationSummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ESCALATION_REASONS.map((reason) => {
        const Icon = REASON_ICONS[reason];
        const isSelected = selectedReason === reason;
        const summary = summaries[reason];

        return (
          <button
            key={reason}
            type="button"
            onClick={() => onSelectReason(isSelected ? null : reason)}
            className="text-left"
          >
            <Card
              className={cn(
                "cursor-pointer transition-colors",
                isSelected && "ring-2 ring-primary"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardDescription>
                    {ESCALATION_REASON_LABELS[reason]}
                  </CardDescription>
                  <Icon className="size-4 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-2xl tabular-nums">
                    {summary.count}
                  </CardTitle>
                  <TrendIcon trend={summary.trend} />
                </div>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {/* Volume change vs last week */}
                <VolumeDelta
                  current={summary.currentWeekCount}
                  prior={summary.priorWeekCount}
                />

                {/* Agent hours with trend */}
                {(summary.weeklyAgentHours > 0 ||
                  summary.priorWeekAgentHours > 0) && (
                  <div className="flex items-center gap-1.5">
                    <ClockIcon className="size-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {summary.weeklyAgentHours} hrs this week
                    </span>
                    <TrendIcon trend={summary.agentHoursTrend} className="size-3" />
                  </div>
                )}
              </CardContent>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
