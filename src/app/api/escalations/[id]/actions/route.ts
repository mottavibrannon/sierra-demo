import { NextRequest, NextResponse } from "next/server";
import { AttachActionsSchema } from "@/lib/types";
import {
  getEscalationById,
  updateSuggestedActions,
} from "@/lib/escalation-repository";

// ---------------------------------------------------------------------------
// POST /api/escalations/:id/actions
// ---------------------------------------------------------------------------

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check escalation exists
    const existing = getEscalationById(id);
    if (!existing) {
      return NextResponse.json(
        { error: `Escalation with id '${id}' not found` },
        { status: 404 }
      );
    }

    // Validate request body
    const body: unknown = await request.json();
    const parsed = AttachActionsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = updateSuggestedActions(id, parsed.data.actions);
    return NextResponse.json({ escalation: updated });
  } catch (error: unknown) {
    console.error("[api/escalations/actions] POST failed", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
