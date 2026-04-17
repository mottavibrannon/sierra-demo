"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ESCALATION_REASON_LABELS,
  type EscalationEvent,
  type AgentAttempt,
  type SuggestedAction,
} from "@/lib/types";
import {
  AlertTriangleIcon,
  BookOpenIcon,
  ChevronDownIcon,
  FileTextIcon,
  ServerIcon,
  ShieldAlertIcon,
} from "lucide-react";
import { useState } from "react";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function AttemptOutcomeBadge({ outcome }: { outcome: string }) {
  const variant =
    outcome === "ACCESS_DENIED" || outcome === "NOT_FOUND"
      ? "destructive"
      : outcome === "PARTIAL_MATCH" || outcome === "STALE_CONTENT"
        ? "secondary"
        : "outline";

  return (
    <Badge variant={variant} className="text-xs">
      {outcome.replace("_", " ")}
    </Badge>
  );
}

function AgentAttemptCard({ attempt }: { attempt: AgentAttempt }) {
  return (
    <div className="rounded-md border bg-muted/30 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <ServerIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span>{attempt.system}</span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">{attempt.action}</span>
        </div>
        <AttemptOutcomeBadge outcome={attempt.outcome} />
      </div>
      <p className="mt-1 text-xs text-muted-foreground font-mono">
        {attempt.resource}
      </p>
      {attempt.detail && (
        <p className="mt-2 text-xs text-muted-foreground">{attempt.detail}</p>
      )}
    </div>
  );
}

function ActionCard({ action }: { action: SuggestedAction }) {
  const [showEvidence, setShowEvidence] = useState(false);
  const Icon = action.type === "DOC_CHANGE" ? FileTextIcon : ServerIcon;

  return (
    <div className="rounded-md border p-3">
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium">{action.title}</p>
            {action.confidence !== undefined && (
              <Badge variant="outline" className="shrink-0 text-xs">
                {Math.round(action.confidence * 100)}%
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground font-mono">
            {action.system} · {action.resource}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {action.description}
          </p>

          {action.evidence.length > 0 && (
            <button
              type="button"
              className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setShowEvidence(!showEvidence)}
            >
              <ChevronDownIcon
                className={`size-3 transition-transform ${showEvidence ? "rotate-180" : ""}`}
              />
              {showEvidence ? "Hide" : "Show"} evidence (
              {action.evidence.length})
            </button>
          )}

          {showEvidence && (
            <div className="mt-2 space-y-2">
              {action.evidence.map((attempt, i) => (
                <AgentAttemptCard key={i} attempt={attempt} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface EscalationDetailSheetProps {
  escalation: EscalationEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EscalationDetailSheet({
  escalation,
  open,
  onOpenChange,
}: EscalationDetailSheetProps) {
  if (!escalation) return null;

  const docChanges = escalation.suggestedActions.filter(
    (a) => a.type === "DOC_CHANGE"
  );
  const apiChanges = escalation.suggestedActions.filter(
    (a) => a.type === "API_CHANGE"
  );
  const hasAttempts = escalation.agentAttempts.length > 0;
  const hasActions = escalation.suggestedActions.length > 0;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              {ESCALATION_REASON_LABELS[escalation.reason]}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {escalation.id}
            </span>
          </div>
          <SheetTitle className="text-base">{escalation.summary}</SheetTitle>
          <SheetDescription>
            Agent: {escalation.agentId} · Conversation:{" "}
            {escalation.conversationId} ·{" "}
            {new Date(escalation.createdAt).toLocaleString()}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4 pb-6">
          {/* Section: What the agent tried */}
          {hasAttempts && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangleIcon className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold">What the agent tried</h3>
              </div>
              <div className="space-y-2">
                {escalation.agentAttempts.map((attempt, i) => (
                  <AgentAttemptCard key={i} attempt={attempt} />
                ))}
              </div>
            </section>
          )}

          {!hasAttempts && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangleIcon className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold">What the agent tried</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                No agent attempts recorded. Customer requested escalation before
                the agent could begin resolution.
              </p>
            </section>
          )}

          {hasActions && <Separator />}

          {/* Section: What to fix */}
          {hasActions && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlertIcon className="size-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold">What to fix</h3>
              </div>

              {docChanges.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpenIcon className="size-3.5 text-muted-foreground" />
                    <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Documentation Changes
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {docChanges.map((action, i) => (
                      <ActionCard key={i} action={action} />
                    ))}
                  </div>
                </div>
              )}

              {apiChanges.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <ServerIcon className="size-3.5 text-muted-foreground" />
                    <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      System / API Changes
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {apiChanges.map((action, i) => (
                      <ActionCard key={i} action={action} />
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {!hasActions && (
            <>
              <Separator />
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <ShieldAlertIcon className="size-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold">What to fix</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  No changes recommended. This escalation is by-design behavior.
                </p>
              </section>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
