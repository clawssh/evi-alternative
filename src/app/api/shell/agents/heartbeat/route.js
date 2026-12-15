import { NextResponse } from "next/server";

import { recordShellHeartbeat } from "@/lib/db.js";

export const runtime = "nodejs";

export async function POST(request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const body = await request.json().catch(() => ({}));

  try {
    const heartbeat = recordShellHeartbeat(token, body);
    return NextResponse.json(heartbeat);
  } catch (error) {
    return NextResponse.json({ error: error.message ?? "Invalid shell heartbeat." }, { status: 401 });
  }
}
