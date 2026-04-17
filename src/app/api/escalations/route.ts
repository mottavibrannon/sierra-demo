import { NextRequest, NextResponse } from "next/server";
import { CreateEscalationSchema } from "@/lib/types";
import { listEscalations, addEscalation } from "@/lib/escalation-repository";

// ---------------------------------------------------------------------------
// GET /api/escalations?from=&to=
// ---------------------------------------------------------------------------

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const filter: { from?: Date; to?: Date } = {};
    if (fromParam) {
      const from = new Date(fromParam);
      if (isNaN(from.getTime())) {
        return NextResponse.json(
          { error: "Invalid 'from' date format. Use ISO 8601." },
          { status: 400 }
        );
      }
      filter.from = from;
    }
    if (toParam) {
      const to = new Date(toParam);
      if (isNaN(to.getTime())) {
        return NextResponse.json(
          { error: "Invalid 'to' date format. Use ISO 8601." },
          { status: 400 }
        );
      }
      filter.to = to;
    }

    const escalations = listEscalations(filter);
    return NextResponse.json({ escalations });
  } catch (error: unknown) {
    console.error("[api/escalations] GET failed", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/escalations
// ---------------------------------------------------------------------------

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = CreateEscalationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const escalation = addEscalation(parsed.data);
    return NextResponse.json({ escalation }, { status: 201 });
  } catch (error: unknown) {
    console.error("[api/escalations] POST failed", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
