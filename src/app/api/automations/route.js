import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { createAutomation, setAutomationStatus } from "@/lib/db.js";

export const runtime = "nodejs";

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const action = String(body.action ?? "create");

  try {
    if (action === "status") {
      const id = Number(body.id);
      const status = body.status === "paused" ? "paused" : "active";

      if (!Number.isFinite(id)) {
        return NextResponse.json({ error: "Automation id is required." }, { status: 400 });
      }

      return NextResponse.json({ automation: setAutomationStatus(user.id, id, status) });
    }

    const title = String(body.title ?? "").trim();

    if (title.length < 2) {
      return NextResponse.json({ error: "Automation name needs at least 2 characters." }, { status: 400 });
    }

    return NextResponse.json({ automation: createAutomation(user.id, title) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
