import type {
  EscalationEvent,
  CreateEscalationInput,
  SuggestedAction,
} from "./types";
import { SEED_ESCALATIONS } from "./seed-data";

// ---------------------------------------------------------------------------
// In-memory store
// TODO: production would use Postgres/DynamoDB with proper indexing
// ---------------------------------------------------------------------------

const store = new Map<string, EscalationEvent>();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let idCounter = 100;

function nextId(): string {
  idCounter += 1;
  return `esc-${String(idCounter).padStart(3, "0")}`;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface ListEscalationsFilter {
  from?: Date;
  to?: Date;
}

/**
 * Return all escalation events, optionally filtered by date range.
 * Results are sorted newest-first.
 */
export function listEscalations(
  filter?: ListEscalationsFilter
): EscalationEvent[] {
  const all = Array.from(store.values());

  const filtered = all.filter((e) => {
    const created = new Date(e.createdAt);
    if (filter?.from && created < filter.from) return false;
    if (filter?.to && created > filter.to) return false;
    return true;
  });

  return filtered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

/**
 * Get a single escalation by ID, or null if not found.
 */
export function getEscalationById(id: string): EscalationEvent | null {
  return store.get(id) ?? null;
}

/**
 * Create a new escalation event from validated input.
 */
export function addEscalation(input: CreateEscalationInput): EscalationEvent {
  const event: EscalationEvent = {
    id: nextId(),
    createdAt: new Date().toISOString(),
    agentId: input.agentId,
    conversationId: input.conversationId,
    reason: input.reason,
    summary: input.summary,
    handleTimeMinutes: input.handleTimeMinutes,
    agentAttempts: input.agentAttempts,
    suggestedActions: input.suggestedActions,
  };

  store.set(event.id, event);
  console.log("[repository] addEscalation", { id: event.id, reason: event.reason });
  return event;
}

/**
 * Replace the suggested actions on an existing escalation.
 * Returns the updated event, or null if the escalation was not found.
 */
export function updateSuggestedActions(
  id: string,
  actions: SuggestedAction[]
): EscalationEvent | null {
  const existing = store.get(id);
  if (!existing) return null;

  const updated: EscalationEvent = {
    ...existing,
    suggestedActions: actions,
  };

  store.set(id, updated);
  console.log("[repository] updateSuggestedActions", {
    id,
    actionCount: actions.length,
  });
  return updated;
}

/**
 * Clear the store and load seed data.
 * Idempotent — safe to call multiple times.
 */
export function seedEscalations(): number {
  store.clear();
  for (const event of SEED_ESCALATIONS) {
    store.set(event.id, event);
  }
  console.log("[repository] seeded", { count: SEED_ESCALATIONS.length });
  return SEED_ESCALATIONS.length;
}
