import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(request) {
  const url = new URL(request.url);
  const origin = `${url.protocol}//${url.host}`;
  const script = `#!/usr/bin/env node
const os = require("node:os");
const crypto = require("node:crypto");

const token = process.env.EVI_SHELL_TOKEN;
const endpoint = process.env.EVI_SHELL_URL || "${origin}/api/shell/agents/heartbeat";
const agentId = process.env.EVI_SHELL_AGENT_ID || crypto.randomUUID();

if (!token) {
  console.error("EVI_SHELL_TOKEN is required.");
  process.exit(1);
}

async function heartbeat() {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      agentId,
      hostname: os.hostname(),
      platform: os.platform() + " " + os.release(),
      nodeVersion: process.version,
      pid: String(process.pid),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Heartbeat failed.");
  }
}

(async () => {
  await heartbeat();
  console.log("evi-shell connected as " + agentId);
  setInterval(() => heartbeat().catch((error) => console.error(error.message)), 15000);
})();
`;

  return new NextResponse(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
