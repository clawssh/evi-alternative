import { NextResponse } from "next/server";

import { getSessionCookieOptions, SESSION_COOKIE, startSession } from "@/lib/auth.js";
import { getOrCreateUser } from "@/lib/db.js";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email.includes("@") || password.length < 1) {
    return NextResponse.json({ error: "Enter an email and password." }, { status: 400 });
  }

  const user = getOrCreateUser(email);
  const token = startSession(user.id);
  const response = NextResponse.json({ user });

  response.cookies.set(SESSION_COOKIE, token, getSessionCookieOptions());
  return response;
}
