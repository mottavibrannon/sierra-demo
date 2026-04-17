import { NextResponse } from "next/server";
import { seedEscalations } from "@/lib/escalation-repository";

// ---------------------------------------------------------------------------
// POST /api/seed — dev-only convenience for reliable demo reset
// ---------------------------------------------------------------------------

export async function POST() {
  try {
    const count = seedEscalations();
    console.log("[api/seed] seeded escalation data", { count });
    return NextResponse.json({ seeded: count });
  } catch (error: unknown) {
    console.error("[api/seed] failed", error);
    return NextResponse.json(
      { error: "Failed to seed data" },
      { status: 500 }
    );
  }
}
