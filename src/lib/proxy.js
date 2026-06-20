import https from "node:https";
import { ProxyAgent } from "proxy-agent";

const SUPPORTED_PROTOCOLS = new Set([
  "http:",
  "https:",
  "socks:",
  "socks4:",
  "socks4a:",
  "socks5:",
  "socks5h:",
  "pac+data:",
  "pac+file:",
  "pac+ftp:",
  "pac+http:",
  "pac+https:",
]);
const CHECK_URL = "https://api.ipify.org?format=json";

export function normalizeProxyInput(input) {
  const value = String(input ?? "").trim();

  if (!value) {
    throw new Error("Enter a proxy URL.");
  }

  const withProtocol = value.includes("://") ? value : `http://${value}`;
  let proxyUrl;

  try {
    proxyUrl = new URL(withProtocol);
  } catch {
    throw new Error("Use a valid proxy URL.");
  }

  if (!SUPPORTED_PROTOCOLS.has(proxyUrl.protocol)) {
    throw new Error("Use http, https, socks, or pac.");
  }

  if (!proxyUrl.hostname || !proxyUrl.port) {
    throw new Error("Proxy needs a host and port.");
  }

  return proxyUrl.toString();
}

export function maskProxyUrl(proxyUrl) {
  if (!proxyUrl) {
    return "";
  }

  try {
    const url = new URL(proxyUrl);

    if (url.username) {
      url.username = "user";
    }

    if (url.password) {
      url.password = "password";
    }

    return url.toString();
  } catch {
    return "";
  }
}

export async function checkProxyConnection(proxyUrl) {
  const startedAt = Date.now();
  const agent = new ProxyAgent({
    getProxyForUrl: () => proxyUrl,
  });

  return new Promise((resolve) => {
    const request = https.get(
      CHECK_URL,
      {
        agent,
        headers: {
          "user-agent": "EviProxyChecker/0.1",
        },
        timeout: 10000,
      },
      (response) => {
        let body = "";

        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          const latencyMs = Date.now() - startedAt;

          if (response.statusCode < 200 || response.statusCode >= 300) {
            resolve({
              status: "bad",
              message: `Check failed with HTTP ${response.statusCode}.`,
              latencyMs,
            });
            return;
          }

          try {
            const parsed = JSON.parse(body);

            resolve({
              status: "good",
              ip: parsed.ip,
              message: `Connected in ${latencyMs}ms.`,
              latencyMs,
            });
          } catch {
            resolve({
              status: "bad",
              message: "Proxy connected, but the response was not readable.",
              latencyMs,
            });
          }
        });
      },
    );

    request.on("timeout", () => {
      request.destroy(new Error("Timed out checking proxy."));
    });

    request.on("error", (error) => {
      resolve({
        status: "bad",
        message: error.message || "Proxy check failed.",
        latencyMs: Date.now() - startedAt,
      });
    });
  });
}
