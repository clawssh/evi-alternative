import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

import { createSession, deleteSession, getUserBySessionToken } from "@/lib/db.js";

export const SESSION_COOKIE = "evi_session";
const SESSION_DAYS = 30;

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export async function getSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

export async function getCurrentUser() {
  const token = await getSessionToken();
  return getUserBySessionToken(token);
}

export function startSession(userId) {
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();

  createSession(userId, token, expiresAt);
  return token;
}

export function endSession(token) {
  deleteSession(token);
}
