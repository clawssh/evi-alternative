import { NextResponse } from "next/server";

import { getSessionCookieOptions, SESSION_COOKIE, startSession, verifyPassword } from "@/lib/auth.js";
import { getUserByEmail } from "@/lib/db.js";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email.includes("@") || password.length < 1) {
    return NextResponse.json({ error: "Enter an email and password." }, { status: 400 });
  }

  const user = getUserByEmail(email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const token = startSession(user.id);
  const response = NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      created_at: user.created_at,
    },
  });

  response.cookies.set(SESSION_COOKIE, token, getSessionCookieOptions());
  return response;
}
