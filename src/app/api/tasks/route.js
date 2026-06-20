import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { createTask } from "@/lib/db.js";

export const runtime = "nodejs";

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title ?? "").trim();

  if (title.length < 2) {
    return NextResponse.json({ error: "Capture needs at least 2 characters." }, { status: 400 });
  }

  return NextResponse.json({ task: createTask(user.id, title) }, { status: 201 });
}
