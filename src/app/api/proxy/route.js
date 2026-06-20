import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { getProxySettings, saveProxySettings } from "@/lib/db.js";
import { maskProxyUrl, normalizeProxyInput } from "@/lib/proxy.js";

export const runtime = "nodejs";

function serializeProxy(proxy) {
  return {
    ...proxy,
    enabled: Boolean(proxy.enabled),
    masked_url: maskProxyUrl(proxy.proxy_url),
  };
}

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ proxy: serializeProxy(getProxySettings(user.id)) });
}

export async function PUT(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const enabled = body.enabled !== false;

  try {
    const normalizedProxyUrl = normalizeProxyInput(body.proxyUrl);
    const proxy = saveProxySettings(user.id, normalizedProxyUrl, enabled);

    return NextResponse.json({ proxy: serializeProxy(proxy) });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
