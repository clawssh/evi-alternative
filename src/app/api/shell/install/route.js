import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { getShellInstall, rotateShellToken } from "@/lib/db.js";

export const runtime = "nodejs";

function requestBaseUrl(request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL;

  if (configured) {
    return configured;
  }

  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

export async function GET(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ shell: getShellInstall(user.id, requestBaseUrl(request)) });
}

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  rotateShellToken(user.id, requestBaseUrl(request));
  return NextResponse.json({ shell: getShellInstall(user.id, requestBaseUrl(request)) });
}
