"use client";

import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  ActionCluster,
  AttemptOutcome,
  EscalationEvent,
  TrendDirection,
} from "@/lib/types";
import {
  FileTextIcon,
  SearchIcon,
  ServerIcon,
  MessageSquareIcon,
  BarChart3Icon,
  ClockIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  MinusIcon,
  SparklesIcon,
  ExternalLinkIcon,
  LinkIcon,
  HashIcon,
  CheckIcon,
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

function typeLabel(type: "DOC_CHANGE" | "API_CHANGE"): string {
  return type === "DOC_CHANGE" ? "Documentation Change" : "System / API Change";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatWeekLabel(weekStart: string): string {
  const d = new Date(weekStart + "T00:00:00Z");
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// ---------------------------------------------------------------------------
// Trend icon
// ---------------------------------------------------------------------------

function TrendIcon({
  trend,
  size = "sm",
}: {
  trend: TrendDirection;
  size?: "sm" | "xs";
}) {
  const cls = size === "sm" ? "size-4" : "size-3.5";
  switch (trend) {
    case "rising":
      return <TrendingUpIcon className={`${cls} text-red-500`} />;
    case "falling":
      return <TrendingDownIcon className={`${cls} text-green-500`} />;
    case "new":
      return <SparklesIcon className={`${cls} text-amber-500`} />;
    case "stable":
      return <MinusIcon className={`${cls} text-muted-foreground`} />;
  }
}

// ---------------------------------------------------------------------------
// Fake resource URL for demo — makes the resource look linked to a real system
// ---------------------------------------------------------------------------

function fakeResourceUrl(cluster: ActionCluster): string {
  const slug = cluster.resource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+$/g, "");
  if (cluster.type === "DOC_CHANGE") {
    return `https://kb.sierra.internal/articles/${slug}`;
  }
  return `https://api-docs.sierra.internal/${cluster.system.toLowerCase()}/${slug}`;
}

// ---------------------------------------------------------------------------
// Actions bar — workflow integration buttons
// ---------------------------------------------------------------------------

type ButtonFeedback = "idle" | "done";

function ActionsBar({ cluster }: { cluster: ActionCluster }) {
  const [jiraState, setJiraState] = useState<ButtonFeedback>("idle");
  const [slackState, setSlackState] = useState<ButtonFeedback>("idle");
  const [copyState, setCopyState] = useState<ButtonFeedback>("idle");

  const flash = (
    setter: (s: ButtonFeedback) => void,
    durationMs = 2000
  ) => {
    setter("done");
    setTimeout(() => setter("idle"), durationMs);
  };

  const handleJira = () => {
    // TODO: production would call JIRA API or open a pre-filled creation form
    flash(setJiraState);
  };

  const handleSlack = () => {
    // TODO: production would post to a Slack channel via webhook
    flash(setSlackState);
  };

  const handleCopyUrl = () => {
    const url = `${window.location.origin}/clusters/${cluster.key}`;
    navigator.clipboard.writeText(url).catch(() => {
      // Clipboard API may not be available in all contexts
    });
    flash(setCopyState);
  };

  return (
    <div className="flex items-center gap-2 px-4 pt-1 pb-2">
      <Button size="sm" onClick={handleJira} disabled={jiraState === "done"}>
        {jiraState === "done" ? (
          <>
            <CheckIcon className="size-3.5" />
            Ticket Created
          </>
        ) : (
          <>
            <ExternalLinkIcon className="size-3.5" />
            Create JIRA Ticket
          </>
        )}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleSlack}
        disabled={slackState === "done"}
      >
        {slackState === "done" ? (
          <>
            <CheckIcon className="size-3.5" />
            Posted
          </>
        ) : (
          <>
            <HashIcon className="size-3.5" />
            Post to Slack
          </>
        )}
      </Button>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCopyUrl}
              aria-label="Copy link"
            >
              {copyState === "done" ? (
                <CheckIcon className="size-3.5" />
              ) : (
                <LinkIcon className="size-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {copyState === "done" ? "Copied!" : "Copy link"}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function RecommendationSection({ cluster }: { cluster: ActionCluster }) {
  const Icon = cluster.type === "DOC_CHANGE" ? FileTextIcon : ServerIcon;

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Recommendation</h3>
      </div>
      <div className="rounded-md border bg-muted/30 p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <p className="text-sm font-medium">{cluster.title}</p>
          <Badge variant="outline" className="shrink-0 text-xs">
            {typeLabel(cluster.type)}
          </Badge>
        </div>
        <a
          href={fakeResourceUrl(cluster)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-primary hover:underline mb-3"
          onClick={(e) => e.preventDefault()}
        >
          {cluster.system} · {cluster.resource}
          <ExternalLinkIcon className="size-3 shrink-0" />
        </a>
        <p className="text-sm text-muted-foreground">{cluster.description}</p>

        {/* Stats row: count, agent-hours, avg handle time, date range */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-medium text-foreground">
              {cluster.escalationCount} escalation
              {cluster.escalationCount !== 1 ? "s" : ""}
            </span>
            <TrendIcon trend={cluster.trend} size="xs" />
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <ClockIcon className="size-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">
              {cluster.weeklyAgentHours} hrs/week
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-muted-foreground">
              ~{Math.round(cluster.avgHandleTimeMinutes)}m avg
            </span>
            <TrendIcon trend={cluster.handleTimeTrend} size="xs" />
          </div>
          <div className="text-xs text-muted-foreground">
            {formatDate(cluster.firstSeen)} — {formatDate(cluster.lastSeen)}
          </div>
        </div>
      </div>
    </section>
  );
}

function WeeklyTrendSection({ cluster }: { cluster: ActionCluster }) {
  const maxCount = Math.max(...cluster.weeklyBreakdown.map((w) => w.count), 1);

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <BarChart3Icon className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Weekly trend</h3>
      </div>
      <div className="rounded-md border bg-muted/30 p-4">
        <div className="flex items-end gap-2 h-20">
          {cluster.weeklyBreakdown.map((week) => {
            const heightPct =
              maxCount > 0 ? (week.count / maxCount) * 100 : 0;
            const isCurrentWeek =
              week.weekStart ===
              cluster.weeklyBreakdown[cluster.weeklyBreakdown.length - 1]
                .weekStart;

            return (
              <div
                key={week.weekStart}
                className="flex-1 flex flex-col items-center gap-1"
              >
                {/* Count label above bar */}
                <span className="text-xs tabular-nums font-medium text-muted-foreground">
                  {week.count > 0 ? week.count : ""}
                </span>
                {/* Bar */}
                <div className="w-full flex items-end" style={{ height: "48px" }}>
                  <div
                    className={`w-full rounded-sm transition-all ${
                      isCurrentWeek
                        ? "bg-primary"
                        : "bg-muted-foreground/30"
                    }`}
                    style={{
                      height: `${Math.max(heightPct, week.count > 0 ? 8 : 2)}%`,
                      minHeight: week.count > 0 ? "4px" : "1px",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        {/* Week labels */}
        <div className="flex gap-2 mt-2">
          {cluster.weeklyBreakdown.map((week) => (
            <div
              key={week.weekStart}
              className="flex-1 text-center text-[10px] text-muted-foreground"
            >
              {formatWeekLabel(week.weekStart)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EvidenceSection({ cluster }: { cluster: ActionCluster }) {
  if (cluster.distinctQueries.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <SearchIcon className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">What agents tried</h3>
      </div>
      <div className="rounded-md border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                Resource / Query
              </th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                Outcome
              </th>
              <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">
                Count
              </th>
            </tr>
          </thead>
          <tbody>
            {cluster.distinctQueries.map((q, i) => (
              <tr key={i} className="border-b last:border-b-0">
                <td className="px-3 py-2 font-mono text-xs">{q.query}</td>
                <td className="px-3 py-2">
                  <Badge
                    variant={outcomeBadgeVariant(q.outcome)}
                    className="text-xs"
                  >
                    {outcomeLabel(q.outcome)}
                  </Badge>
                </td>
                <td className="px-3 py-2 text-right tabular-nums font-medium">
                  {q.count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SampleConversationsSection({
  events,
}: {
  events: EscalationEvent[];
}) {
  if (events.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <MessageSquareIcon className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">
          Sample conversations ({events.length})
        </h3>
      </div>
      <div className="space-y-2">
        {events.map((event) => (
          <div key={event.id} className="rounded-md border bg-muted/20 p-3">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-xs font-medium text-muted-foreground">
                {event.agentId}
              </span>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{event.handleTimeMinutes}m handle time</span>
                <span>·</span>
                <span>{formatDateTime(event.createdAt)}</span>
              </div>
            </div>
            <p className="text-sm">{event.summary}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface ActionClusterDetailSheetProps {
  cluster: ActionCluster | null;
  /** All escalation events, used to look up sample conversations */
  escalations: EscalationEvent[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ActionClusterDetailSheet({
  cluster,
  escalations,
  open,
  onOpenChange,
}: ActionClusterDetailSheetProps) {
  if (!cluster) return null;

  // Look up the actual events that belong to this cluster
  const clusterEventIds = new Set(cluster.escalationIds);
  const clusterEvents = escalations
    .filter((e) => clusterEventIds.has(e.id))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto"
      >
        <SheetHeader>
          <div className="flex items-center gap-2">
            <Badge
              variant={
                cluster.type === "DOC_CHANGE" ? "default" : "outline"
              }
            >
              {cluster.type === "DOC_CHANGE" ? "Doc Change" : "API Change"}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {cluster.system}
            </Badge>
          </div>
          <SheetTitle className="text-base">{cluster.title}</SheetTitle>
          <SheetDescription>
            {cluster.escalationCount} escalation
            {cluster.escalationCount !== 1 ? "s" : ""} · {cluster.resource}
          </SheetDescription>
        </SheetHeader>

        <ActionsBar cluster={cluster} />

        <div className="flex flex-col gap-6 px-4 pb-6">
          <RecommendationSection cluster={cluster} />

          <Separator />

          <WeeklyTrendSection cluster={cluster} />

          <Separator />

          <EvidenceSection cluster={cluster} />

          {cluster.distinctQueries.length > 0 && <Separator />}

          <SampleConversationsSection events={clusterEvents} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
