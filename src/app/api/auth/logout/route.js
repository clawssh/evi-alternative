import { NextResponse } from "next/server";

import { endSession, getSessionToken, SESSION_COOKIE } from "@/lib/auth.js";

export const runtime = "nodejs";

export async function POST() {
  const token = await getSessionToken();
  endSession(token);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
