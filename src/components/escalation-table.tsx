import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  ESCALATION_REASON_LABELS,
  type EscalationEvent,
  type EscalationReason,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Format ISO date to a short human-readable string. */
function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Extract unique system names from agent attempts. */
function getSystems(event: EscalationEvent): string[] {
  const systems = new Set(event.agentAttempts.map((a) => a.system));
  return Array.from(systems);
}

/** Truncate text to a max length. */
function truncate(text: string, max: number): string {
  return text.length > max ? text.slice(0, max) + "..." : text;
}

/** Map reason to badge variant. */
function reasonVariant(
  reason: EscalationReason
): "default" | "secondary" | "outline" | "destructive" {
  switch (reason) {
    case "KNOWLEDGE_GAP":
      return "destructive";
    case "SYSTEM_ACCESS":
      return "destructive";
    case "POLICY_RULE":
      return "secondary";
    case "CUSTOMER_REQUEST":
      return "outline";
  }
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface EscalationTableProps {
  escalations: EscalationEvent[];
  reasonFilter: EscalationReason | null;
  onSelectEscalation: (escalation: EscalationEvent) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EscalationTable({
  escalations,
  reasonFilter,
  onSelectEscalation,
}: EscalationTableProps) {
  const filtered = reasonFilter
    ? escalations.filter((e) => e.reason === reasonFilter)
    : escalations;

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border bg-card p-12 text-center">
        <p className="text-muted-foreground">No escalation events found.</p>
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
            <TableHead>Reason</TableHead>
            <TableHead>Summary</TableHead>
            <TableHead>Systems</TableHead>
            <TableHead>Agent</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((event) => (
            <TableRow
              key={event.id}
              className="cursor-pointer"
              onClick={() => onSelectEscalation(event)}
            >
              <TableCell>
                <Badge variant={reasonVariant(event.reason)}>
                  {ESCALATION_REASON_LABELS[event.reason]}
                </Badge>
              </TableCell>
              <TableCell className="max-w-xs">
                <span className="whitespace-normal">
                  {truncate(event.summary, 80)}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1">
                  {getSystems(event).map((sys) => (
                    <Badge key={sys} variant="outline" className="text-xs">
                      {sys}
                    </Badge>
                  ))}
                  {event.agentAttempts.length === 0 && (
                    <span className="text-xs text-muted-foreground">--</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {event.agentId}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(event.createdAt)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {event.suggestedActions.length}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
