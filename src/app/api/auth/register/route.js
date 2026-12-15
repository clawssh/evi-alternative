import { NextResponse } from "next/server";

import { getSessionCookieOptions, hashPassword, SESSION_COOKIE, startSession } from "@/lib/auth.js";
import { createUser, getUserByEmail, setUserPasswordHash } from "@/lib/db.js";

export const runtime = "nodejs";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email.includes("@")) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  if (password.length < 8) {
    return NextResponse.json({ error: "Use at least 8 characters for your password." }, { status: 400 });
  }

  const existingUser = getUserByEmail(email);
  const passwordHash = hashPassword(password);
  let user = existingUser;

  if (existingUser?.password_hash) {
    return NextResponse.json({ error: "An account already exists. Sign in instead." }, { status: 409 });
  }

  if (existingUser) {
    setUserPasswordHash(existingUser.id, passwordHash);
  } else {
    user = createUser(email, passwordHash);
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
