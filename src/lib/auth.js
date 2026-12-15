import { cookies } from "next/headers";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

import { createSession, deleteSession, getUserBySessionToken } from "@/lib/db.js";

export const SESSION_COOKIE = "evi_session";
const SESSION_DAYS = 30;
const PASSWORD_KEYLEN = 64;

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

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, PASSWORD_KEYLEN).toString("hex");

  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password, passwordHash) {
  if (!passwordHash) {
    return false;
  }

  const [algorithm, salt, storedHash] = passwordHash.split(":");

  if (algorithm !== "scrypt" || !salt || !/^[a-f0-9]+$/i.test(storedHash) || storedHash.length !== PASSWORD_KEYLEN * 2) {
    return false;
  }

  const storedBuffer = Buffer.from(storedHash, "hex");
  const candidateBuffer = scryptSync(password, salt, storedBuffer.length);

  return storedBuffer.length === candidateBuffer.length && timingSafeEqual(storedBuffer, candidateBuffer);
}
