import type { EscalationEvent } from "./types";

/**
 * Realistic seed data for demo purposes.
 *
 * Spans ~4 weeks to support temporal trend analysis. Each cluster has a
 * deliberate narrative arc (rising, falling, new, stable) so the trend
 * visualizations are immediately meaningful in the demo.
 *
 * ~85 events across 12 action clusters:
 *  - KB-1234 Electronics Returns (17 events, RISING)
 *  - KB-2050 Price Match (8 events, FALLING)
 *  - OMS Inventory 403 (8 events, NEW)
 *  - Appliance Warranty (9 events, RISING)
 *  - Hazmat Shipping (2 events, STABLE)
 *  - CRM Loyalty Access (4 events, STABLE)
 *  - Refund Policy (6 events, STABLE — by-design)
 *  - Lost Package Claims (4 events, STABLE — by-design)
 *  - Customer Request (11 events, STABLE — background noise)
 *  - Payment Gateway Timeout (7 events, NEW)
 *  - BOPIS Store Pickup (6 events, RISING)
 *  - Gift Card Balance (4 events, STABLE)
 *
 * Every event includes `handleTimeMinutes` — the time the human agent
 * spent resolving after handoff — to support operational cost analysis.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns an ISO string for N days ago at a given hour. */
function daysAgo(days: number, hours = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hours, 0, 0, 0);
  return d.toISOString();
}

// Week references (approximate, for readability):
//   Week 1 = 22-28 days ago
//   Week 2 = 15-21 days ago
//   Week 3 =  8-14 days ago
//   Week 4 =  0-7  days ago (current week)

export const SEED_ESCALATIONS: EscalationEvent[] = [
  // =========================================================================
  // KB-1234 (Electronics Returns) — RISING trend, 13 events
  // Story: growing knowledge gap, agents spending longer on workarounds
  // W1→2, W2→2, W3→4, W4→5. Handle times rising: ~10→13→17.5→23 min avg
  // =========================================================================

  // Week 1 (1 event, short handle time — agents notice the gap but move on)
  {
    id: "esc-001",
    createdAt: daysAgo(25, 9),
    agentId: "agent-retail-01",
    conversationId: "conv-w1-001",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about the return window for electronics. Agent found the General Return Policy but it had no electronics-specific section.",
    handleTimeMinutes: 10,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "electronics return window" — matched KB-1234 but article only covers general merchandise (30 days). No mention of electronics-specific 15-day window.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Add a section to KB-1234 specifying the 15-day return window for electronics, distinct from the standard 30-day general merchandise policy.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "electronics return window" — matched KB-1234 but no electronics-specific window mentioned.',
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },

  // Week 2 (1 event, slightly longer handle time)
  {
    id: "esc-002",
    createdAt: daysAgo(18, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w2-002",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wanted to confirm the return period for a tablet. Agent found general return policy but couldn't verify electronics exception.",
    handleTimeMinutes: 12,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "tablet return period" — found KB-1234 with 30-day general window. No electronics-specific info.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "electronics return policy" — no additional articles found.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "KB-1234 needs an electronics-specific section covering the 15-day return window for tablets, laptops, TVs, and phones.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "tablet return period" — found KB-1234 but no electronics-specific info.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },

  // Week 3 (2 events, agents now trying harder — longer handle times)
  {
    id: "esc-003",
    createdAt: daysAgo(12, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w3-003",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about the return policy for a 65-inch TV purchased last week. Agent found the general return article but it doesn't specify electronics timelines.",
    handleTimeMinutes: 16,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "TV return policy" — matched KB-1234 but no electronics-specific return window mentioned.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "KB-1234 needs an electronics-specific section covering the 15-day return window for TVs, laptops, and other consumer electronics.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "TV return policy" — matched KB-1234 but no electronics-specific return window mentioned.',
          },
        ],
        confidence: 0.94,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-004",
    createdAt: daysAgo(9, 15),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-004",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wanted to return a laptop purchased 20 days ago. Agent spent significant time trying to find the electronics-specific return window.",
    handleTimeMinutes: 18,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "laptop return period" — found KB-1234 which states 30 days for general merchandise. No mention of different window for electronics.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Broadened search to "electronics return exception" — no results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Add a dedicated section to KB-1234 covering electronics returns (15-day window) vs. general merchandise (30-day window).",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "laptop return period" — found KB-1234 but no electronics exception.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },

  // Week 4 (3 events, handle times now 20-25 min — agents exhausting workarounds)
  {
    id: "esc-005",
    createdAt: daysAgo(5, 9),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-005",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer purchased a smart speaker and wants to know the return deadline. Agent tried multiple KB searches and spent time calling a supervisor.",
    handleTimeMinutes: 20,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "smart speaker return" — matched KB-1234 general policy only.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "electronics return exception smart home" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Add electronics category section to KB-1234 including smart home devices, covering the 15-day return window.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "smart speaker return" — matched KB-1234 general policy only.',
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-006",
    createdAt: daysAgo(3, 11),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-006",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about returning a gaming console. Agent couldn't find electronics-specific return info after extensive searching.",
    handleTimeMinutes: 22,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "gaming console return" — matched KB-1234, no electronics section.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "KB-1234 lacks any electronics-specific return guidance. Add section covering gaming consoles, TVs, laptops, phones with 15-day window.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "gaming console return" — matched KB-1234, no electronics section.',
          },
        ],
        confidence: 0.96,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-007",
    createdAt: daysAgo(1, 14),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-007",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer angry about being told '30 days' for a phone return when store policy is 15 days for electronics. Agent spent time de-escalating after giving wrong info from KB.",
    handleTimeMinutes: 25,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "phone return window" — KB-1234 says 30 days, but customer insists store told them 15 days for electronics.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "electronics 15 day return" — no results confirming the shorter window.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "URGENT: Agents are actively giving incorrect return window info (30 days instead of 15) for electronics. KB-1234 must be updated with electronics-specific section immediately.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "phone return window" — KB-1234 says 30 days but actual policy is 15 for electronics.',
          },
        ],
        confidence: 0.98,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // KB-2050 (Price Match) — FALLING trend, 6 events
  // Story: was bad weeks 1-2, content team partially addressed it
  // W1→3, W2→2, W3→1, W4→0. Handle times also declining (good sign).
  // =========================================================================

  // Week 1 (2 events)
  {
    id: "esc-008",
    createdAt: daysAgo(26, 11),
    agentId: "agent-retail-01",
    conversationId: "conv-w1-008",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about price-match policy for online competitors. Agent found an outdated article that hadn't been updated in 14 months.",
    handleTimeMinutes: 14,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          "Found KB-2050 last updated 14 months ago. Article references old competitor list and doesn't include current online-only retailers.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "Update KB-2050 to reflect the current approved competitor list, including online-only retailers. Add review cadence note (quarterly refresh).",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "Found KB-2050 last updated 14 months ago. Competitor list outdated.",
          },
        ],
        confidence: 0.88,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-009",
    createdAt: daysAgo(23, 16),
    agentId: "agent-retail-02",
    conversationId: "conv-w1-009",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wanted to price-match a Temu listing. Agent found price-match article but Temu wasn't on the approved list.",
    handleTimeMinutes: 12,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          'Searched "price match Temu" — found KB-2050 but the approved competitor list doesn\'t include Temu or other newer online retailers.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "KB-2050 competitor list is stale. Add Temu, Shein, and other current online-only retailers.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "KB-2050 competitor list doesn't include Temu.",
          },
        ],
        confidence: 0.87,
        status: "PENDING",
      },
    ],
  },

  // Week 2 (1 event — starting to decline)
  {
    id: "esc-010",
    createdAt: daysAgo(16, 9),
    agentId: "agent-retail-01",
    conversationId: "conv-w2-010",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about price-matching against an online retailer. Agent found the price-match article but it didn't list the retailer in question.",
    handleTimeMinutes: 11,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          'Searched "price match online retailer" — found KB-2050 but the approved competitor list is outdated.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "KB-2050 competitor list is stale. Update to include current online-only retailers and set a quarterly review cadence.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "KB-2050 approved competitor list is outdated.",
          },
        ],
        confidence: 0.87,
        status: "PENDING",
      },
    ],
  },

  // Week 3 (1 event — content team partially fixed it, residual edge case)
  {
    id: "esc-011",
    createdAt: daysAgo(10, 13),
    agentId: "agent-retail-03",
    conversationId: "conv-w3-011",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about price-matching a marketplace seller on Amazon. Updated competitor list includes Amazon but doesn't address third-party marketplace sellers.",
    handleTimeMinutes: 9,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Found KB-2050 with updated competitor list (Amazon included), but no guidance on third-party marketplace sellers vs. Amazon direct.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Clarify marketplace seller policy in price-match article",
        description:
          "KB-2050 now lists Amazon but doesn't distinguish Amazon-direct vs. third-party marketplace sellers. Add clarification.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              "Amazon listed but third-party marketplace seller handling unclear.",
          },
        ],
        confidence: 0.82,
        status: "PENDING",
      },
    ],
  },

  // Week 4 — no events (problem mostly resolved)

  // =========================================================================
  // OMS Inventory 403 — NEW trend, 5 events all in week 4
  // Story: just appeared this week, urgent new access issue
  // W4→5. Handle times 15-22min. Agents hitting same 403 repeatedly.
  // =========================================================================
  {
    id: "esc-012",
    createdAt: daysAgo(5, 10),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-012",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wanted to know if an item was in stock at their local store. Agent couldn't access warehouse inventory in OMS.",
    handleTimeMinutes: 18,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — agent service account lacks `inventory:read` scope.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "Add `inventory:read` scope to the AI agent service account in the OMS IAM configuration to enable real-time store-level inventory checks.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 Forbidden — missing `inventory:read` scope.",
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-013",
    createdAt: daysAgo(3, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-013",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asked if a specific sneaker size was available at their nearest store. Agent couldn't query OMS inventory.",
    handleTimeMinutes: 15,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — agent service account does not have `inventory:read` scope. Unable to check store-level stock.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "The AI agent service account needs `inventory:read` scope to answer real-time store inventory questions without escalating.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 Forbidden — missing `inventory:read` scope.",
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-014",
    createdAt: daysAgo(1, 9),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-014",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wanted to check if a furniture item was in stock before driving to the store. Agent hit OMS 403 again.",
    handleTimeMinutes: 20,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — `inventory:read` scope not granted. Third occurrence this week.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "Recurring 403 on inventory endpoint. Grant `inventory:read` scope to the AI agent service account ASAP.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 — third occurrence this week.",
          },
        ],
        confidence: 0.97,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // Appliance Warranty — RISING trend, 6 events (week 3 + week 4)
  // Story: recently appeared, accelerating rapidly
  // W3→2, W4→4. Handle times rising: 15→24 min.
  // =========================================================================

  // Week 3 (1 event)
  {
    id: "esc-015",
    createdAt: daysAgo(11, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w3-015",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer needed help filing a warranty claim for a kitchen appliance. No KB article exists for the appliance warranty process.",
    handleTimeMinutes: 15,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "appliance warranty claim" — zero results. Also tried "warranty process kitchen" — zero results.',
      },
      {
        system: "knowledge_base",
        resource: "KB-3010 (Extended Warranty Plans)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Broadened to "warranty" — found KB-3010 (Extended Warranty Plans) but it covers sales, not claims.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "Create a new knowledge base article documenting the step-by-step warranty claim process for kitchen appliances: eligibility check, required proof of purchase, claim submission, and expected turnaround time.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "appliance warranty claim" — zero results.',
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },

  // Week 4 (2 events)
  {
    id: "esc-016",
    createdAt: daysAgo(4, 10),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-016",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's dishwasher broke within warranty period. Agent couldn't find any article on how to process appliance warranty claims.",
    handleTimeMinutes: 18,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "dishwasher warranty claim process" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "No article exists for appliance warranty claims. Create one covering eligibility, required documentation, and the claims submission flow.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "dishwasher warranty claim process" — zero results.',
          },
        ],
        confidence: 0.91,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-017",
    createdAt: daysAgo(2, 15),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-017",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wants to file a warranty claim for a refrigerator. Agent searched extensively but no warranty claims process exists in the KB.",
    handleTimeMinutes: 22,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "refrigerator warranty" and "appliance claim" — zero results for both.',
      },
      {
        system: "knowledge_base",
        resource: "KB-3010 (Extended Warranty Plans)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-3010 but it's about selling extended warranties, not processing claims.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "Agents keep hitting dead ends on appliance warranty claims. Create a comprehensive article urgently.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "refrigerator warranty" — zero results.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // Hazmat Shipping — STABLE trend, 1 event in week 2
  // Story: one-off, not recurring
  // =========================================================================
  {
    id: "esc-018",
    createdAt: daysAgo(19, 8),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-018",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about international shipping restrictions for lithium batteries. No policy article covers hazmat shipping rules.",
    handleTimeMinutes: 20,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "lithium battery shipping international" — zero results. Searched "hazmat shipping" — zero results.',
      },
      {
        system: "knowledge_base",
        resource: "KB-4001 (International Shipping FAQ)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found general international shipping FAQ but no mention of restricted items or hazardous materials.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Hazardous Materials Shipping Restrictions",
        description:
          "Create a new article covering shipping restrictions for hazardous materials (lithium batteries, aerosols, flammables) with domestic vs. international rules.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "lithium battery shipping international" — zero results.',
          },
        ],
        confidence: 0.91,
        status: "PENDING",
      },
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-4001 (International Shipping FAQ)",
        title: "Add restricted items section to International Shipping FAQ",
        description:
          "Add a 'Restricted & Prohibited Items' section to the existing international shipping FAQ, cross-linking to the new hazmat article.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-4001 (International Shipping FAQ)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              "Found general international shipping FAQ but no mention of restricted items.",
          },
        ],
        confidence: 0.85,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // CRM Loyalty Access — STABLE trend, 2 events (W2, W3)
  // Story: known issue, not growing but not fixed either
  // =========================================================================
  {
    id: "esc-019",
    createdAt: daysAgo(17, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-019",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asked about their loyalty tier and available rewards. Agent couldn't pull loyalty data from CRM.",
    handleTimeMinutes: 14,
    agentAttempts: [
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "Endpoint not in agent's API allowlist. Request blocked by API gateway: 'Route not permitted for service: ai-agent'.",
      },
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}",
        action: "api_call",
        outcome: "PARTIAL_MATCH",
        detail:
          "Basic customer profile accessible, but loyalty_tier and rewards_balance fields are redacted (null).",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        title: "Add loyalty endpoint to agent API allowlist",
        description:
          "Add `/crm/customers/{id}/loyalty` to the AI agent's permitted routes in the API gateway configuration.",
        evidence: [
          {
            system: "CRM",
            resource: "GET /crm/customers/{id}/loyalty",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "Endpoint not in agent's API allowlist. Blocked by API gateway.",
          },
          {
            system: "CRM",
            resource: "GET /crm/customers/{id}",
            action: "api_call",
            outcome: "PARTIAL_MATCH",
            detail:
              "Loyalty fields redacted on base customer profile.",
          },
        ],
        confidence: 0.9,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // POLICY_RULE — Refund Policy — STABLE trend, 4 events (W1, W2, W3, W4)
  // Story: by-design escalation, consistent low volume (~1/week)
  // =========================================================================
  {
    id: "esc-020",
    createdAt: daysAgo(24, 15),
    agentId: "agent-retail-03",
    conversationId: "conv-w1-020",
    reason: "POLICY_RULE",
    summary:
      "Customer requested a $200 refund for a damaged shipment. Policy requires human approval for refunds over $100.",
    handleTimeMinutes: 5,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2001 — policy states refunds above $100 require manager sign-off. Escalation is correct by-design behavior.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        title: "Policy working as intended — consider threshold review",
        description:
          "Escalation is correct behavior per current policy ($100 threshold). If these escalations are too frequent, consider whether the threshold should be raised.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2001 (Refund Authorization Policy)",
            action: "lookup",
            outcome: "PARTIAL_MATCH",
            detail:
              "Policy states refunds above $100 require manager sign-off.",
          },
        ],
        confidence: 0.6,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-021",
    createdAt: daysAgo(10, 11),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-021",
    reason: "POLICY_RULE",
    summary:
      "Customer requested $350 refund for a defective product. Escalated per refund authorization policy ($100 threshold).",
    handleTimeMinutes: 4,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2001 — $350 exceeds $100 threshold, manager approval required. Correct escalation.",
      },
    ],
    suggestedActions: [],
  },

  // =========================================================================
  // POLICY_RULE — Lost Package Claims — STABLE, 2 events (W1, W3)
  // Story: by-design, low but consistent volume
  // =========================================================================
  {
    id: "esc-022",
    createdAt: daysAgo(22, 16),
    agentId: "agent-retail-02",
    conversationId: "conv-w1-022",
    reason: "POLICY_RULE",
    summary:
      "Customer reported a lost package with high-value items ($450+). Policy requires fraud review for loss claims over $250.",
    handleTimeMinutes: 6,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2015 (Lost Package Claims)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2015 — claims over $250 require fraud team review before reshipment or refund. Escalation is correct.",
      },
    ],
    suggestedActions: [],
  },

  // =========================================================================
  // CUSTOMER_REQUEST — STABLE, 7 events scattered
  // Story: background noise, not actionable (customers just want a human)
  // W1→1, W2→2, W3→1, W4→3. Consistent low volume, various reasons.
  // =========================================================================
  {
    id: "esc-023",
    createdAt: daysAgo(20, 9),
    agentId: "agent-retail-02",
    conversationId: "conv-w2-023",
    reason: "CUSTOMER_REQUEST",
    summary:
      'Customer explicitly asked to speak to a manager after agent offered a solution. Customer said: "I want to talk to a real person."',
    handleTimeMinutes: 7,
    agentAttempts: [],
    suggestedActions: [],
  },
  {
    id: "esc-024",
    createdAt: daysAgo(13, 13),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-024",
    reason: "CUSTOMER_REQUEST",
    summary:
      "Customer requested human assistance before the agent could begin troubleshooting. Stated preference for speaking with a person on a billing issue.",
    handleTimeMinutes: 8,
    agentAttempts: [],
    suggestedActions: [],
  },
  {
    id: "esc-025",
    createdAt: daysAgo(2, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-025",
    reason: "CUSTOMER_REQUEST",
    summary:
      'Customer immediately asked for a supervisor when connected to AI agent. Said "I don\'t want to talk to a bot."',
    handleTimeMinutes: 5,
    agentAttempts: [],
    suggestedActions: [],
  },

  // =========================================================================
  // ADDITIONAL EVENTS — adds depth and realism to each cluster
  // =========================================================================

  // -------------------------------------------------------------------------
  // KB-1234 (Electronics Returns) — 6 additional events to strengthen RISING arc
  // New totals: W1→2, W2→2, W3→4, W4→5 = 13 events
  // -------------------------------------------------------------------------

  // Week 1 — second agent notices the gap independently
  {
    id: "esc-026",
    createdAt: daysAgo(27, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w1-026",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer purchased wireless headphones and asked about the return window. Agent found general policy but no electronics-specific guidance.",
    handleTimeMinutes: 11,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "headphones return window" — matched KB-1234 general 30-day policy. No mention of electronics-specific return period.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "KB-1234 lacks electronics-specific return guidance. Headphones, earbuds, and audio equipment should be covered under the 15-day electronics return window.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "headphones return window" — matched KB-1234 but no electronics section.',
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },

  // Week 2 — another device type, slightly longer handle time
  {
    id: "esc-027",
    createdAt: daysAgo(19, 11),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-027",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wanted to return a smartwatch purchased 12 days ago. Agent found general return policy but couldn't confirm if smartwatches fall under electronics.",
    handleTimeMinutes: 14,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "smartwatch return" — found KB-1234 but no electronics category list. Unclear if smartwatches qualify as electronics or accessories.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "wearable device return policy" — no results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "KB-1234 needs a clear electronics category list including wearables (smartwatches, fitness trackers) under the 15-day return window.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "smartwatch return" — found KB-1234 but no electronics category list.',
          },
        ],
        confidence: 0.91,
        status: "PENDING",
      },
    ],
  },

  // Week 3 — two more events, agents spending more time each time
  {
    id: "esc-028",
    createdAt: daysAgo(13, 9),
    agentId: "agent-retail-02",
    conversationId: "conv-w3-028",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer returning a DSLR camera bought 18 days ago. Agent found general return article but couldn't determine if cameras have a different return window.",
    handleTimeMinutes: 17,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "camera return policy" — matched KB-1234 with 30-day general window only.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Cameras and photography equipment need to be explicitly listed in an electronics-specific return section of KB-1234.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "camera return policy" — matched KB-1234, no electronics section.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-029",
    createdAt: daysAgo(8, 16),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-029",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer bought wireless earbuds that are defective and wants to return them. Agent spent time checking multiple KB articles and calling supervisor for the electronics return window.",
    handleTimeMinutes: 19,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "earbuds return" — matched KB-1234, 30-day general window only.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "defective electronics return procedure" — no results found.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "KB-1234 must include electronics return window. Agent had to call supervisor — this is now a recurring time sink.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "earbuds return" — matched KB-1234, no electronics-specific info.',
          },
        ],
        confidence: 0.94,
        status: "PENDING",
      },
    ],
  },

  // Week 4 — two more events, handle times now consistently 20+ minutes
  {
    id: "esc-030",
    createdAt: daysAgo(4, 13),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-030",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wants to return a 27-inch computer monitor. Agent tried multiple search terms but couldn't find electronics-specific return info anywhere in the KB.",
    handleTimeMinutes: 23,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "monitor return" — matched KB-1234, general 30-day policy only.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "computer peripheral return" and "display return policy" — zero results for both.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Computer monitors and peripherals must be included in the electronics return section. Agent exhausted all search paths with no result.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "monitor return" — matched KB-1234 but no electronics section.',
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-031",
    createdAt: daysAgo(2, 9),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-031",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asking about returning a drone. Agent couldn't find any drone or electronics return guidance, spent time researching with supervisor before escalating.",
    handleTimeMinutes: 24,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "drone return policy" — matched KB-1234, 30-day general only. No electronics or hobby electronics category.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "hobby electronics return" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Drones and hobby electronics are not covered at all. KB-1234 needs a comprehensive electronics category section covering all device types.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "drone return policy" — matched KB-1234 but no electronics category.',
          },
        ],
        confidence: 0.94,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // KB-2050 (Price Match) — 2 additional events to strengthen FALLING arc
  // New totals: W1→3, W2→2, W3→1, W4→0 = 6 events
  // -------------------------------------------------------------------------

  // Week 1 — third event showing the problem was widespread
  {
    id: "esc-032",
    createdAt: daysAgo(25, 14),
    agentId: "agent-retail-03",
    conversationId: "conv-w1-032",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wanted to price-match an item found cheaper on Best Buy's website. Agent found KB-2050 but the competitor list was outdated and didn't address current Best Buy online pricing.",
    handleTimeMinutes: 13,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          'Searched "price match Best Buy online" — found KB-2050 but competitor comparison guidance is 14 months stale. Best Buy online vs in-store distinction not covered.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "KB-2050 competitor list is outdated. Needs to address online vs. in-store pricing for major competitors like Best Buy.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "KB-2050 doesn't distinguish online vs in-store pricing for competitors.",
          },
        ],
        confidence: 0.86,
        status: "PENDING",
      },
    ],
  },

  // Week 2 — second event that week, volume already declining
  {
    id: "esc-033",
    createdAt: daysAgo(17, 15),
    agentId: "agent-retail-02",
    conversationId: "conv-w2-033",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer asked about price-matching a Walmart.com listing. Agent found updated mention of Walmart in KB-2050 but the article still lacked clarity on online marketplace sellers vs. direct retail.",
    handleTimeMinutes: 10,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          'Searched "price match Walmart.com" — found KB-2050. Walmart is listed but no guidance on marketplace third-party sellers on Walmart.com vs. Walmart direct.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "KB-2050 needs to clarify marketplace seller policies across major retailers (Walmart, Amazon) — direct retail vs. third-party sellers.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "KB-2050 lists Walmart but doesn't address marketplace seller distinction.",
          },
        ],
        confidence: 0.84,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // OMS Inventory 403 — 2 additional events to make the NEW cluster more urgent
  // New totals: W4→5 = 5 events (all this week)
  // -------------------------------------------------------------------------
  {
    id: "esc-034",
    createdAt: daysAgo(4, 16),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-034",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asked about outdoor patio furniture availability at their local store. Agent hit OMS 403 again when trying to check warehouse stock levels.",
    handleTimeMinutes: 22,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — agent service account does not have `inventory:read` scope. Fourth occurrence this week.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "Recurring 403 on OMS inventory endpoint. This is blocking all real-time stock checks. Grant `inventory:read` scope urgently.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 — fourth occurrence this week.",
          },
        ],
        confidence: 0.97,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-035",
    createdAt: daysAgo(2, 11),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-035",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wanted to check if a specific laptop configuration was available at their nearest store before visiting. Agent blocked by OMS 403.",
    handleTimeMinutes: 17,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — `inventory:read` scope still not granted. Fifth occurrence this week — customers are getting frustrated.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "Fifth OMS 403 this week. Customers leaving negative feedback about inability to check stock. Scope grant is critical.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 — fifth occurrence this week.",
          },
        ],
        confidence: 0.98,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Appliance Warranty — 3 additional events to strengthen RISING arc
  // New totals: W3→2, W4→4 = 6 events
  // -------------------------------------------------------------------------

  // Week 3 — second event confirms it's not a one-off
  {
    id: "esc-036",
    createdAt: daysAgo(13, 11),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-036",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's washing machine broke within the warranty period. Agent searched KB extensively but found nothing about processing appliance warranty claims.",
    handleTimeMinutes: 16,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "washing machine warranty claim" — zero results.',
      },
      {
        system: "knowledge_base",
        resource: "KB-3010 (Extended Warranty Plans)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-3010 but it covers selling extended warranties, not processing manufacturer warranty claims.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "Second instance this week — no KB article exists for processing manufacturer warranty claims on appliances. Needs step-by-step claims guide.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "washing machine warranty claim" — zero results.',
          },
        ],
        confidence: 0.91,
        status: "PENDING",
      },
    ],
  },

  // Week 4 — two more events, handle times rising as agents try harder
  {
    id: "esc-037",
    createdAt: daysAgo(3, 9),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-037",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's oven stopped heating within warranty. Agent couldn't find warranty claims documentation and spent 20 minutes working with supervisor to handle manually.",
    handleTimeMinutes: 20,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "oven warranty claim process" — zero results. Also tried "appliance manufacturer warranty" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "Agents are manually handling warranty claims with supervisor help because no KB article exists. This is costing significant agent time.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "oven warranty claim process" — zero results.',
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-038",
    createdAt: daysAgo(1, 11),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-038",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's dryer making grinding noise, still under manufacturer warranty. Agent spent 24 minutes trying to figure out the claims process without any KB guidance.",
    handleTimeMinutes: 24,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "dryer warranty" and "appliance defect claim" — zero results for both queries.',
      },
      {
        system: "knowledge_base",
        resource: "KB-3010 (Extended Warranty Plans)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-3010 again — only covers selling extended warranties, not manufacturer warranty claims.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "This is now the 6th appliance warranty escalation. Agent handle times are rising sharply. Urgent need for a KB article.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "dryer warranty" — zero results.',
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // CRM Loyalty Access — 1 additional event (STABLE, confirms pattern)
  // New totals: W2→1, W3→1 = 2 events
  // -------------------------------------------------------------------------
  {
    id: "esc-039",
    createdAt: daysAgo(12, 15),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-039",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wanted to check loyalty points balance and tier status before making a large purchase. Agent blocked from CRM loyalty endpoint.",
    handleTimeMinutes: 12,
    agentAttempts: [
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "Endpoint still not in agent's API allowlist. Request blocked: 'Route not permitted for service: ai-agent'. Known issue from 2 weeks ago.",
      },
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}",
        action: "api_call",
        outcome: "PARTIAL_MATCH",
        detail:
          "Basic customer profile accessible but loyalty_tier and rewards_balance remain null (redacted).",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        title: "Add loyalty endpoint to agent API allowlist",
        description:
          "Still blocked after 2 weeks. Customer wanted loyalty tier info to make a purchase decision. Add `/crm/customers/{id}/loyalty` to AI agent's permitted routes.",
        evidence: [
          {
            system: "CRM",
            resource: "GET /crm/customers/{id}/loyalty",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "Endpoint not in agent's API allowlist. Blocked by API gateway.",
          },
        ],
        confidence: 0.91,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Refund Policy — 2 additional events (fills W2 and W4 for consistency)
  // New totals: W1→1, W2→1, W3→1, W4→1 = 4 events (steady by-design volume)
  // -------------------------------------------------------------------------
  {
    id: "esc-040",
    createdAt: daysAgo(18, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w2-040",
    reason: "POLICY_RULE",
    summary:
      "Customer requesting $175 refund for a damaged furniture delivery. Policy requires human approval for refunds exceeding $100.",
    handleTimeMinutes: 5,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2001 — $175 exceeds $100 threshold, manager approval required. Correct by-design escalation.",
      },
    ],
    suggestedActions: [],
  },
  {
    id: "esc-041",
    createdAt: daysAgo(3, 16),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-041",
    reason: "POLICY_RULE",
    summary:
      "Customer requesting $280 refund for a defective piece of jewelry. Escalated per refund authorization policy ($100 threshold).",
    handleTimeMinutes: 6,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2001 — $280 exceeds $100 threshold. Manager sign-off required. Correct escalation.",
      },
    ],
    suggestedActions: [],
  },

  // -------------------------------------------------------------------------
  // Lost Package Claims — 1 additional event (fills W3 for consistency)
  // New totals: W1→1, W3→1 = 2 events
  // -------------------------------------------------------------------------
  {
    id: "esc-042",
    createdAt: daysAgo(11, 10),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-042",
    reason: "POLICY_RULE",
    summary:
      "Customer reported lost package containing electronics worth $350. Policy requires fraud review for loss claims above $250.",
    handleTimeMinutes: 7,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2015 (Lost Package Claims)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2015 — $350 claim exceeds $250 fraud review threshold. Routed to fraud team per policy. Correct escalation.",
      },
    ],
    suggestedActions: [],
  },

  // -------------------------------------------------------------------------
  // Customer Request — 4 additional events (more background noise)
  // New totals: W1→1, W2→2, W3→1, W4→3 = 7 events
  // -------------------------------------------------------------------------

  // Week 1
  {
    id: "esc-043",
    createdAt: daysAgo(26, 14),
    agentId: "agent-retail-01",
    conversationId: "conv-w1-043",
    reason: "CUSTOMER_REQUEST",
    summary:
      'Customer said "I prefer talking to a real person" as their first message. Declined to interact with the AI agent.',
    handleTimeMinutes: 6,
    agentAttempts: [],
    suggestedActions: [],
  },

  // Week 2
  {
    id: "esc-044",
    createdAt: daysAgo(15, 11),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-044",
    reason: "CUSTOMER_REQUEST",
    summary:
      "Customer said the AI bot couldn't help with their complex multi-order issue and requested a human agent who could view all their orders.",
    handleTimeMinutes: 9,
    agentAttempts: [],
    suggestedActions: [],
  },

  // Week 4
  {
    id: "esc-045",
    createdAt: daysAgo(5, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-045",
    reason: "CUSTOMER_REQUEST",
    summary:
      "Elderly customer said they are not comfortable with AI and asked to be transferred to a human immediately.",
    handleTimeMinutes: 5,
    agentAttempts: [],
    suggestedActions: [],
  },
  {
    id: "esc-046",
    createdAt: daysAgo(1, 16),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-046",
    reason: "CUSTOMER_REQUEST",
    summary:
      'Customer filing a formal complaint about a previous interaction and insisted on speaking to a human manager. Said "I need a supervisor, not a chatbot."',
    handleTimeMinutes: 10,
    agentAttempts: [],
    suggestedActions: [],
  },

  // =========================================================================
  // NEW CLUSTERS — emerging patterns not in original seed
  // =========================================================================

  // =========================================================================
  // Payment Gateway Timeout — NEW trend, 4 events all in week 4
  // Story: payment processor started timing out this week, agents can't
  //        process refunds or verify payment status. High handle time because
  //        agents are retrying and working manual workarounds.
  // =========================================================================
  {
    id: "esc-047",
    createdAt: daysAgo(6, 10),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-047",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer's refund has been pending for 3 days. Agent tried to check payment status but the payment gateway timed out. Had to tell customer to wait.",
    handleTimeMinutes: 25,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — refund status request to payment processor timed out after 30s. Retry also failed.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "Payment processor is returning 504 Gateway Timeout on the refund endpoint. Agent service account cannot process or verify refunds. Needs infrastructure investigation.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "POST /payments/api/v1/refunds",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 Gateway Timeout — refund request timed out after 30s.",
          },
        ],
        confidence: 0.88,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-048",
    createdAt: daysAgo(4, 14),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-048",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asking why their refund hasn't appeared. Agent tried to verify payment status through gateway but received timeout. Customer is upset.",
    handleTimeMinutes: 28,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — payment status check timed out. Second known occurrence this week.",
      },
      {
        system: "Payment Gateway",
        resource: "GET /payments/api/v1/status/{transactionId}",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — even read-only status check is timing out.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "Both refund processing and status check endpoints are timing out. This is blocking all refund-related customer interactions.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "POST /payments/api/v1/refunds",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 Gateway Timeout — refund and status endpoints both failing.",
          },
        ],
        confidence: 0.9,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-049",
    createdAt: daysAgo(2, 13),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-049",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wants a refund for a cancelled order. Agent attempted to process through payment gateway but it returned intermittent 504s. Had to create manual ticket.",
    handleTimeMinutes: 30,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — intermittent. First attempt timed out, second returned partial response, third timed out again.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "Intermittent 504s suggest upstream payment processor degradation. Agents are creating manual tickets as a workaround, adding 30+ min per interaction.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "POST /payments/api/v1/refunds",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 — intermittent timeouts, third occurrence this week.",
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-050",
    createdAt: daysAgo(1, 10),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-050",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer's return was processed in-store but refund not appearing on card. Agent tried to verify through payment gateway — timed out. Fourth time this week.",
    handleTimeMinutes: 26,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — agent service cannot reach payment processor. Fourth occurrence this week, affecting customer satisfaction.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "CRITICAL: Fourth payment gateway failure this week. Customers are leaving with unresolved refund issues. Immediate infrastructure investigation needed.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "POST /payments/api/v1/refunds",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 — fourth occurrence this week.",
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // BOPIS / Store Pickup — RISING trend, 4 events (W3: 1, W4: 3)
  // Story: Buy Online Pick Up In Store process has no KB documentation.
  //        Recently launched feature but agents have no guidance — escalations
  //        are increasing as more customers use the service.
  // =========================================================================

  // Week 3 — first report
  {
    id: "esc-051",
    createdAt: daysAgo(12, 11),
    agentId: "agent-retail-03",
    conversationId: "conv-w3-051",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer placed an online order for store pickup and wants to know when it will be ready. Agent searched KB for BOPIS process but found nothing.",
    handleTimeMinutes: 14,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "buy online pick up in store" — zero results. Also tried "BOPIS" and "store pickup" — zero results.',
      },
      {
        system: "knowledge_base",
        resource: "KB-4001 (International Shipping FAQ)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Broadened to "order fulfillment" — found shipping FAQ but nothing about in-store pickup.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed: BOPIS Process",
        title: "Create KB article: Buy Online Pick Up In Store (BOPIS)",
        description:
          "No documentation exists for the BOPIS process. Create an article covering order readiness timelines, notification process, pickup window, and what happens if customer doesn't pick up.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "buy online pick up in store" — zero results.',
          },
        ],
        confidence: 0.9,
        status: "PENDING",
      },
    ],
  },

  // Week 4 — three events, accelerating as more customers use BOPIS
  {
    id: "esc-052",
    createdAt: daysAgo(5, 13),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-052",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer ordered online for store pickup but never got a 'ready' notification. Agent had no KB article to reference for BOPIS timelines or troubleshooting.",
    handleTimeMinutes: 16,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "store pickup order status" — zero results. No BOPIS documentation in KB.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed: BOPIS Process",
        title: "Create KB article: Buy Online Pick Up In Store (BOPIS)",
        description:
          "Second BOPIS escalation — customer never received pickup notification. Agents need documentation on order readiness timelines and troubleshooting missing notifications.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "store pickup order status" — zero results.',
          },
        ],
        confidence: 0.91,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-053",
    createdAt: daysAgo(3, 10),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-053",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wants to change their BOPIS order to a different store location. Agent has no idea if this is possible — no KB article exists for the BOPIS process.",
    handleTimeMinutes: 18,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "change store pickup location" — zero results. Also tried "BOPIS modify order" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed: BOPIS Process",
        title: "Create KB article: Buy Online Pick Up In Store (BOPIS)",
        description:
          "Customers are now asking about BOPIS order modifications (location changes). No guidance exists — create article covering the full BOPIS lifecycle.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "change store pickup location" — zero results.',
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-054",
    createdAt: daysAgo(1, 15),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-054",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's BOPIS order shows 'ready' but store staff says they can't find it. Agent has no troubleshooting documentation for BOPIS issues.",
    handleTimeMinutes: 20,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "store pickup order not found" — zero results. Searched "BOPIS troubleshooting" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed: BOPIS Process",
        title: "Create KB article: Buy Online Pick Up In Store (BOPIS)",
        description:
          "URGENT: 4th BOPIS escalation, handle times rising. Create comprehensive article including troubleshooting (order shows ready but not found in store).",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "BOPIS troubleshooting" — zero results.',
          },
        ],
        confidence: 0.94,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // Gift Card Balance — STABLE trend, 2 events (W1: 1, W3: 1)
  // Story: known system access issue, not growing but not fixed either.
  //        Agent can't look up gift card balances through the GiftCard system.
  // =========================================================================
  {
    id: "esc-055",
    createdAt: daysAgo(24, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w1-055",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wanted to check the remaining balance on a gift card before making a purchase. Agent couldn't access the gift card balance system.",
    handleTimeMinutes: 12,
    agentAttempts: [
      {
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — AI agent service account not authorized for gift card balance lookups. Endpoint requires `giftcard:read` scope.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        title: "Grant giftcard:read scope to agent service account",
        description:
          "Agent cannot look up gift card balances. Grant `giftcard:read` scope to the AI agent service account to enable balance inquiries without escalation.",
        evidence: [
          {
            system: "GiftCard System",
            resource: "GET /giftcards/api/v1/balance/{cardId}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "HTTP 403 — agent lacks `giftcard:read` scope.",
          },
        ],
        confidence: 0.89,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-056",
    createdAt: daysAgo(9, 14),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-056",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer received a gift card as a birthday present and wants to know the balance. Agent hit the same 403 on the gift card balance endpoint.",
    handleTimeMinutes: 14,
    agentAttempts: [
      {
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — `giftcard:read` scope still not granted. Same issue as 2 weeks ago.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        title: "Grant giftcard:read scope to agent service account",
        description:
          "Second occurrence — gift card balance lookup still blocked. Customers asking about gift card balances cannot be helped without escalation.",
        evidence: [
          {
            system: "GiftCard System",
            resource: "GET /giftcards/api/v1/balance/{cardId}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "HTTP 403 — `giftcard:read` scope not granted.",
          },
        ],
        confidence: 0.9,
        status: "PENDING",
      },
    ],
  },

  // =========================================================================
  // ADDITIONAL EVENTS — Round 2: deepening each cluster's data
  // =========================================================================

  // -------------------------------------------------------------------------
  // KB-1234 (Electronics Returns) — 4 more events
  // Strengthens RISING arc: +1 W2, +1 W3, +2 W4
  // New totals: W1→2, W2→3, W3→5, W4→7 = 17 events
  // -------------------------------------------------------------------------

  {
    id: "esc-057",
    createdAt: daysAgo(20, 10),
    agentId: "agent-retail-01",
    conversationId: "conv-w2-057",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer bought a portable Bluetooth speaker and is unsure of the return deadline. Agent found general return policy but no guidance for electronics accessories.",
    handleTimeMinutes: 13,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "Bluetooth speaker return" — matched KB-1234 with 30-day general window. No electronics accessories section.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Portable electronics and audio accessories are not classified in KB-1234. Need a clear electronics category list.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "Bluetooth speaker return" — no electronics-specific section.',
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-058",
    createdAt: daysAgo(10, 16),
    agentId: "agent-retail-03",
    conversationId: "conv-w3-058",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer returning a VR headset purchased 13 days ago wants to confirm the return window. Agent could not determine if VR headsets count as electronics in the return policy.",
    handleTimeMinutes: 18,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "VR headset return policy" — matched KB-1234. No electronics-specific timeline or VR category.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "virtual reality return" — no additional results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "VR headsets are an uncategorized product type for returns. KB-1234 must include a comprehensive electronics category list.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "VR headset return policy" — no electronics category in KB-1234.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-059",
    createdAt: daysAgo(6, 11),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-059",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wants to return a robot vacuum purchased 16 days ago. Agent told customer 30 days based on general policy, but customer says the store told them 15 days for electronics.",
    handleTimeMinutes: 21,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "robot vacuum return" — found KB-1234 with 30-day general window. Customer disputes this for electronics.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "Agent gave incorrect return information again. Robot vacuums and smart home devices must be classified under electronics returns.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "robot vacuum return" — only found general 30-day policy.',
          },
        ],
        confidence: 0.96,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-060",
    createdAt: daysAgo(0, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-060",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer purchased a streaming stick and wants to know the return deadline. Agent found no electronics guidance and had to place the customer on hold while confirming with a supervisor.",
    handleTimeMinutes: 26,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          'Searched "streaming device return" — KB-1234 matched but no electronics category at all.',
      },
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "media device return window" — no results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-1234 (General Return Policy)",
        title: "Add electronics return window to General Return Policy",
        description:
          "CRITICAL: Handle times now 25+ min. Streaming devices, smart home tech, and all consumer electronics must be added to KB-1234 immediately.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-1234 (General Return Policy)",
            action: "search",
            outcome: "PARTIAL_MATCH",
            detail:
              'Searched "streaming device return" — no electronics section in KB-1234.',
          },
        ],
        confidence: 0.97,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // KB-2050 (Price Match) — 2 more events to make the early spike more visible
  // +1 W1, +1 W2. New totals: W1→4, W2→3, W3→1, W4→0 = 8 events
  // -------------------------------------------------------------------------
  {
    id: "esc-061",
    createdAt: daysAgo(24, 9),
    agentId: "agent-retail-01",
    conversationId: "conv-w1-061",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer found a lower price on Target.com and asked for a price match. Agent found KB-2050 but Target was not on the approved competitor list despite being a major retailer.",
    handleTimeMinutes: 15,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          'Searched "price match Target" — found KB-2050 but Target.com is not on the approved competitor list. Article last updated 14 months ago.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "KB-2050 is missing major retailers like Target.com from the approved competitor list. Needs immediate refresh.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "Target.com not on approved competitor list in KB-2050.",
          },
        ],
        confidence: 0.88,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-062",
    createdAt: daysAgo(15, 16),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-062",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wants to price-match an item from Costco's website. Agent found KB-2050 but it doesn't mention warehouse clubs or membership retailers at all.",
    handleTimeMinutes: 12,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        action: "search",
        outcome: "STALE_CONTENT",
        detail:
          'Searched "price match Costco" — KB-2050 found but no mention of warehouse clubs or membership retailers. Agent unsure if Costco qualifies.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "KB-2050 (Price Match Guarantee)",
        title: "Update price-match policy with current competitor list",
        description:
          "KB-2050 doesn't address warehouse clubs (Costco, Sam's Club). Add policy guidance for membership-gated pricing.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB-2050 (Price Match Guarantee)",
            action: "search",
            outcome: "STALE_CONTENT",
            detail:
              "KB-2050 missing guidance on warehouse clubs and membership retailers.",
          },
        ],
        confidence: 0.85,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // OMS Inventory 403 — 3 more events (all W4)
  // New totals: W4→8 = 8 events. Makes the NEW cluster feel very urgent.
  // -------------------------------------------------------------------------
  {
    id: "esc-063",
    createdAt: daysAgo(6, 14),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-063",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asking if a holiday toy is in stock at their nearby store. Agent attempted OMS inventory lookup and received 403.",
    handleTimeMinutes: 16,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — agent service account lacks `inventory:read` scope. Sixth occurrence this week.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "OMS 403 continues to block all real-time inventory checks. Sixth occurrence — grant `inventory:read` scope immediately.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 — sixth occurrence this week.",
          },
        ],
        confidence: 0.98,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-064",
    createdAt: daysAgo(1, 11),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-064",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wants to know if an exercise bike is available at any store within 20 miles. Agent hit OMS 403 on every inventory lookup attempt.",
    handleTimeMinutes: 19,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — `inventory:read` scope denied. Tried checking three store locations, all returned 403.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "Agent tried multiple store locations — all returned 403. Customers are driving to stores only to find items out of stock.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 — three store locations checked, all denied.",
          },
        ],
        confidence: 0.98,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-065",
    createdAt: daysAgo(0, 9),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-065",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asking about availability of a limited-edition item. Agent blocked by OMS 403 — customer left frustrated without an answer.",
    handleTimeMinutes: 21,
    agentAttempts: [
      {
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — eighth OMS 403 this week. Customer expressed frustration and asked to file a formal complaint.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "OMS",
        resource: "GET /oms/api/v2/inventory/{sku}",
        title: "Grant inventory:read scope to agent service account",
        description:
          "CRITICAL: Eighth OMS 403 this week. Customer complaints mounting. This is now impacting CSAT scores. Scope grant is overdue.",
        evidence: [
          {
            system: "OMS",
            resource: "GET /oms/api/v2/inventory/{sku}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail: "HTTP 403 — eighth occurrence, customer filed complaint.",
          },
        ],
        confidence: 0.99,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Appliance Warranty — 3 more events
  // +1 W3, +2 W4. New totals: W3→3, W4→6 = 9 events
  // -------------------------------------------------------------------------
  {
    id: "esc-066",
    createdAt: daysAgo(9, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w3-066",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's microwave stopped working 3 months after purchase. Wants to file a warranty claim. Agent found no warranty claims article in KB.",
    handleTimeMinutes: 17,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "microwave warranty claim" — zero results. Also tried "small appliance warranty" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "Third appliance warranty escalation in week 3. Small appliances like microwaves need coverage too — create comprehensive claims article.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "microwave warranty claim" — zero results.',
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-067",
    createdAt: daysAgo(5, 11),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-067",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's washing machine leaking water, wants warranty repair. Agent found no claims process documentation and spent 19 minutes coordinating with supervisor for manual escalation.",
    handleTimeMinutes: 19,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "washing machine warranty repair" — zero results.',
      },
      {
        system: "knowledge_base",
        resource: "KB-3010 (Extended Warranty Plans)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-3010 about selling extended warranties, not filing manufacturer warranty claims.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "Agents repeatedly searching for warranty claims process that doesn't exist. Supervisor coordination adding 15-20 min per case.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "washing machine warranty repair" — zero results.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-068",
    createdAt: daysAgo(0, 14),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-068",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's range hood making loud noise within warranty. Agent spent 25 minutes trying to find any warranty claims process. Had to manually create a ticket and promise a callback.",
    handleTimeMinutes: 25,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "range hood warranty" and "appliance defect process" — zero results for both.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Appliance Warranty Claim Process",
        description:
          "9th appliance warranty escalation. Handle times approaching 25 min. This is now the second fastest-growing cluster. Immediate KB article needed.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "range hood warranty" — zero results.',
          },
        ],
        confidence: 0.96,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Hazmat Shipping — 1 more event (W3, keeps it STABLE at 2 total)
  // -------------------------------------------------------------------------
  {
    id: "esc-069",
    createdAt: daysAgo(8, 14),
    agentId: "agent-retail-01",
    conversationId: "conv-w3-069",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer wants to ship aerosol spray paint to a friend in another state. Agent couldn't find shipping restrictions for pressurized containers in the KB.",
    handleTimeMinutes: 18,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "aerosol shipping restrictions" — zero results. Also tried "pressurized container shipping" — zero results.',
      },
      {
        system: "knowledge_base",
        resource: "KB-4001 (International Shipping FAQ)",
        action: "search",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found general shipping FAQ but no mention of domestic hazmat restrictions for aerosols.",
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed",
        title: "Create KB article: Hazardous Materials Shipping Restrictions",
        description:
          "Second instance of agents unable to answer hazmat shipping questions. Aerosols, batteries, and flammables all need documented shipping guidance.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "aerosol shipping restrictions" — zero results.',
          },
        ],
        confidence: 0.89,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // CRM Loyalty Access — 2 more events (W1, W4)
  // New totals: W1→1, W2→1, W3→1, W4→1 = 4 events (steady stable pattern)
  // -------------------------------------------------------------------------
  {
    id: "esc-070",
    createdAt: daysAgo(23, 11),
    agentId: "agent-retail-02",
    conversationId: "conv-w1-070",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asked how many points they need for a $25 rewards certificate. Agent couldn't access loyalty tier data from CRM.",
    handleTimeMinutes: 13,
    agentAttempts: [
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "Endpoint not in agent's API allowlist. Blocked by API gateway: 'Route not permitted for service: ai-agent'.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        title: "Add loyalty endpoint to agent API allowlist",
        description:
          "Customer wanted to know their rewards progress. Agent blocked from loyalty endpoint — this is a high-value customer touchpoint.",
        evidence: [
          {
            system: "CRM",
            resource: "GET /crm/customers/{id}/loyalty",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "Endpoint not in agent's API allowlist.",
          },
        ],
        confidence: 0.89,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-071",
    createdAt: daysAgo(4, 9),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-071",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asked if their recent purchases would push them to the next loyalty tier. Agent blocked from CRM loyalty endpoint — still not in the allowlist after 4 weeks.",
    handleTimeMinutes: 15,
    agentAttempts: [
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "Endpoint still not in agent's API allowlist after 4 weeks. Request blocked: 'Route not permitted for service: ai-agent'.",
      },
      {
        system: "CRM",
        resource: "GET /crm/customers/{id}",
        action: "api_call",
        outcome: "PARTIAL_MATCH",
        detail:
          "Basic profile accessible but loyalty_tier and rewards_balance remain redacted (null).",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "CRM",
        resource: "GET /crm/customers/{id}/loyalty",
        title: "Add loyalty endpoint to agent API allowlist",
        description:
          "This issue has persisted for 4 weeks. Loyalty-related questions are a top customer inquiry and remain unresolvable without escalation.",
        evidence: [
          {
            system: "CRM",
            resource: "GET /crm/customers/{id}/loyalty",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "Endpoint not in allowlist. Fourth week of same block.",
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Refund Policy — 2 more events (W2, W4)
  // New totals: W1→1, W2→2, W3→1, W4→2 = 6 events (steady by-design)
  // -------------------------------------------------------------------------
  {
    id: "esc-072",
    createdAt: daysAgo(16, 10),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-072",
    reason: "POLICY_RULE",
    summary:
      "Customer requesting $145 refund for shoes that didn't fit. Policy requires human approval for refunds over $100.",
    handleTimeMinutes: 4,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2001 — $145 exceeds $100 threshold, manager approval required. Correct by-design escalation.",
      },
    ],
    suggestedActions: [],
  },
  {
    id: "esc-073",
    createdAt: daysAgo(1, 9),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-073",
    reason: "POLICY_RULE",
    summary:
      "Customer wants a $220 refund for a coat that was the wrong color. Escalated per refund authorization policy ($100 threshold).",
    handleTimeMinutes: 5,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2001 (Refund Authorization Policy)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2001 — $220 exceeds $100 threshold. Manager sign-off required. Correct escalation.",
      },
    ],
    suggestedActions: [],
  },

  // -------------------------------------------------------------------------
  // Lost Package Claims — 2 more events (W2, W4)
  // New totals: W1→1, W2→1, W3→1, W4→1 = 4 events (steady by-design)
  // -------------------------------------------------------------------------
  {
    id: "esc-074",
    createdAt: daysAgo(19, 14),
    agentId: "agent-retail-03",
    conversationId: "conv-w2-074",
    reason: "POLICY_RULE",
    summary:
      "Customer says their package containing a $300 kitchen appliance was never delivered. Policy requires fraud review for claims over $250.",
    handleTimeMinutes: 7,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2015 (Lost Package Claims)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2015 — $300 exceeds $250 fraud review threshold. Routed to fraud team. Correct escalation.",
      },
    ],
    suggestedActions: [],
  },
  {
    id: "esc-075",
    createdAt: daysAgo(3, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-075",
    reason: "POLICY_RULE",
    summary:
      "Customer claims a package with a $500 camera kit was marked delivered but never arrived. Fraud review required per lost package policy ($250 threshold).",
    handleTimeMinutes: 8,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB-2015 (Lost Package Claims)",
        action: "lookup",
        outcome: "PARTIAL_MATCH",
        detail:
          "Found KB-2015 — $500 claim well exceeds $250 fraud review threshold. Escalation is correct.",
      },
    ],
    suggestedActions: [],
  },

  // -------------------------------------------------------------------------
  // Customer Request — 4 more events (spread evenly)
  // New totals: W1→2, W2→3, W3→2, W4→4 = 11 events
  // -------------------------------------------------------------------------
  {
    id: "esc-076",
    createdAt: daysAgo(27, 11),
    agentId: "agent-retail-03",
    conversationId: "conv-w1-076",
    reason: "CUSTOMER_REQUEST",
    summary:
      'Customer dealing with a complex insurance claim on a damaged order immediately asked for a human. Said "This is too important for a bot."',
    handleTimeMinutes: 8,
    agentAttempts: [],
    suggestedActions: [],
  },
  {
    id: "esc-077",
    createdAt: daysAgo(18, 10),
    agentId: "agent-retail-01",
    conversationId: "conv-w2-077",
    reason: "CUSTOMER_REQUEST",
    summary:
      "Customer with a hearing impairment asked to be transferred to a human agent who could communicate via TTY relay service.",
    handleTimeMinutes: 6,
    agentAttempts: [],
    suggestedActions: [],
  },
  {
    id: "esc-078",
    createdAt: daysAgo(11, 15),
    agentId: "agent-retail-02",
    conversationId: "conv-w3-078",
    reason: "CUSTOMER_REQUEST",
    summary:
      'Customer asked for a human agent three times in rapid succession. Said "I already tried the bot yesterday and it couldn\'t help me."',
    handleTimeMinutes: 7,
    agentAttempts: [],
    suggestedActions: [],
  },
  {
    id: "esc-079",
    createdAt: daysAgo(4, 15),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-079",
    reason: "CUSTOMER_REQUEST",
    summary:
      "Business customer placing a bulk order asked to speak with a dedicated account rep. Said the AI wasn't equipped for B2B purchase negotiations.",
    handleTimeMinutes: 9,
    agentAttempts: [],
    suggestedActions: [],
  },

  // -------------------------------------------------------------------------
  // Payment Gateway Timeout — 3 more events (W4)
  // New totals: W4→7 = 7 events. Really reinforces the NEW/urgent signal.
  // -------------------------------------------------------------------------
  {
    id: "esc-080",
    createdAt: daysAgo(5, 16),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-080",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer wants to split a refund across two payment methods. Agent tried to process but payment gateway timed out. Customer waited 10 minutes on hold.",
    handleTimeMinutes: 32,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — split refund request failed. Both attempts timed out after 30s each.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "Split refund processing also affected by 504 timeouts. Customer held for 10 minutes while agent retried. Degradation worsening.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "POST /payments/api/v1/refunds",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 — split refund request timed out on both attempts.",
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-081",
    createdAt: daysAgo(3, 9),
    agentId: "agent-retail-03",
    conversationId: "conv-w4-081",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer asking why a refund from 5 days ago hasn't posted. Agent tried payment status check — timed out. Customer threatened to dispute with their credit card company.",
    handleTimeMinutes: 27,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "GET /payments/api/v1/status/{transactionId}",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — status endpoint still degraded. Sixth payment gateway failure this week.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "Customer threatening credit card dispute. Status endpoint also timing out. Six failures this week — potential chargeback risk.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "GET /payments/api/v1/status/{transactionId}",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 — sixth payment gateway failure this week.",
          },
        ],
        confidence: 0.94,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-082",
    createdAt: daysAgo(0, 11),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-082",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer's refund was partially processed but remaining amount stuck. Payment gateway returning intermittent 504s — agent created manual ticket after 35 min of attempts.",
    handleTimeMinutes: 35,
    agentAttempts: [
      {
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 Gateway Timeout — partial refund went through but remainder keeps timing out. Seventh occurrence this week.",
      },
      {
        system: "Payment Gateway",
        resource: "GET /payments/api/v1/status/{transactionId}",
        action: "api_call",
        outcome: "ERROR",
        detail:
          "HTTP 504 — unable to verify status of partial refund. Agent cannot confirm what amount was actually refunded.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "Payment Gateway",
        resource: "POST /payments/api/v1/refunds",
        title: "Investigate payment gateway timeout on refund endpoint",
        description:
          "CRITICAL: Seventh failure this week. Partial refunds creating financial discrepancies. Agent handle time now 35 min. Infrastructure team must investigate immediately.",
        evidence: [
          {
            system: "Payment Gateway",
            resource: "POST /payments/api/v1/refunds",
            action: "api_call",
            outcome: "ERROR",
            detail:
              "HTTP 504 — seventh occurrence. Partial refund stuck in limbo.",
          },
        ],
        confidence: 0.97,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // BOPIS Store Pickup — 2 more events (W4)
  // New totals: W3→1, W4→5 = 6 events. Strengthens RISING arc.
  // -------------------------------------------------------------------------
  {
    id: "esc-083",
    createdAt: daysAgo(2, 14),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-083",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer's BOPIS order was cancelled by the store due to item unavailability, but customer was never notified. Agent has no KB article explaining the BOPIS cancellation process.",
    handleTimeMinutes: 22,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "BOPIS order cancelled" and "store pickup cancellation" — zero results for both.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed: BOPIS Process",
        title: "Create KB article: Buy Online Pick Up In Store (BOPIS)",
        description:
          "5th BOPIS escalation — now including cancellation scenarios. Article must cover full lifecycle: order readiness, notifications, modifications, cancellations, and troubleshooting.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "BOPIS order cancelled" — zero results.',
          },
        ],
        confidence: 0.93,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-084",
    createdAt: daysAgo(0, 15),
    agentId: "agent-retail-02",
    conversationId: "conv-w4-084",
    reason: "KNOWLEDGE_GAP",
    summary:
      "Customer placed a BOPIS order but arrived at the store and the pickup counter couldn't locate the order. Agent searched for BOPIS troubleshooting steps — nothing exists.",
    handleTimeMinutes: 24,
    agentAttempts: [
      {
        system: "knowledge_base",
        resource: "KB search index",
        action: "search",
        outcome: "NOT_FOUND",
        detail:
          'Searched "store pickup order missing" and "BOPIS not found at counter" — zero results.',
      },
    ],
    suggestedActions: [
      {
        type: "DOC_CHANGE",
        system: "knowledge_base",
        resource: "New article needed: BOPIS Process",
        title: "Create KB article: Buy Online Pick Up In Store (BOPIS)",
        description:
          "6th BOPIS escalation — handle times now 22-24 min. BOPIS is a launched feature with zero agent documentation. Needs urgent article with troubleshooting section.",
        evidence: [
          {
            system: "knowledge_base",
            resource: "KB search index",
            action: "search",
            outcome: "NOT_FOUND",
            detail:
              'Searched "BOPIS not found at counter" — zero results.',
          },
        ],
        confidence: 0.95,
        status: "PENDING",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Gift Card Balance — 2 more events (W2, W4)
  // New totals: W1→1, W2→1, W3→1, W4→1 = 4 events (steady stable)
  // -------------------------------------------------------------------------
  {
    id: "esc-085",
    createdAt: daysAgo(16, 14),
    agentId: "agent-retail-02",
    conversationId: "conv-w2-085",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer has multiple gift cards and wants to consolidate balances before making a purchase. Agent blocked from gift card balance API.",
    handleTimeMinutes: 13,
    agentAttempts: [
      {
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — agent service account lacks `giftcard:read` scope. Cannot look up any of the customer's gift card balances.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        title: "Grant giftcard:read scope to agent service account",
        description:
          "Customer wanted to consolidate multiple gift cards. Agent couldn't check balance on any of them. Common use case needs API access.",
        evidence: [
          {
            system: "GiftCard System",
            resource: "GET /giftcards/api/v1/balance/{cardId}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "HTTP 403 — agent lacks `giftcard:read` scope.",
          },
        ],
        confidence: 0.9,
        status: "PENDING",
      },
    ],
  },
  {
    id: "esc-086",
    createdAt: daysAgo(2, 16),
    agentId: "agent-retail-01",
    conversationId: "conv-w4-086",
    reason: "SYSTEM_ACCESS",
    summary:
      "Customer received a corporate gift card and wants to check the balance. Agent hit 403 on the gift card API — same issue that's been open for 4 weeks.",
    handleTimeMinutes: 11,
    agentAttempts: [
      {
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        action: "api_call",
        outcome: "ACCESS_DENIED",
        detail:
          "HTTP 403 Forbidden — `giftcard:read` scope still not granted after 4 weeks. Customer directed to check balance on website instead.",
      },
    ],
    suggestedActions: [
      {
        type: "API_CHANGE",
        system: "GiftCard System",
        resource: "GET /giftcards/api/v1/balance/{cardId}",
        title: "Grant giftcard:read scope to agent service account",
        description:
          "Fourth gift card balance 403 over 4 weeks. Customers are being told to use the website — this defeats the purpose of the AI agent for a simple lookup.",
        evidence: [
          {
            system: "GiftCard System",
            resource: "GET /giftcards/api/v1/balance/{cardId}",
            action: "api_call",
            outcome: "ACCESS_DENIED",
            detail:
              "HTTP 403 — `giftcard:read` scope not granted. 4 weeks and counting.",
          },
        ],
        confidence: 0.92,
        status: "PENDING",
      },
    ],
  },
];
