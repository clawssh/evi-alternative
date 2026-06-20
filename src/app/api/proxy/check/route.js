import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { getProxySettings, saveProxySettings, updateProxyCheckResult } from "@/lib/db.js";
import { checkProxyConnection, maskProxyUrl, normalizeProxyInput } from "@/lib/proxy.js";

export const runtime = "nodejs";

function serializeProxy(proxy) {
  return {
    ...proxy,
    enabled: Boolean(proxy.enabled),
    masked_url: maskProxyUrl(proxy.proxy_url),
  };
}

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const savedProxy = getProxySettings(user.id);

  try {
    const proxyUrl = normalizeProxyInput(body.proxyUrl ?? savedProxy.proxy_url);

    if (body.proxyUrl !== undefined || savedProxy.proxy_url !== proxyUrl) {
      saveProxySettings(user.id, proxyUrl, true);
    }

    const result = await checkProxyConnection(proxyUrl);
    const proxy = updateProxyCheckResult(user.id, result);

    return NextResponse.json({ proxy: serializeProxy(proxy), result });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
