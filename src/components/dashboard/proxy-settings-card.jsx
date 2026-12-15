"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Card, CardContent } from "@/components/ui/card.jsx";
import { Input } from "@/components/ui/input.jsx";
import { cn } from "@/lib/utils.js";

const statusStyles = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-700",
  bad: "border-red-200 bg-red-50 text-red-700",
  checking: "border-[#c9dddb] bg-[#eef7f6] text-primary",
  unchecked: "border-zinc-200 bg-zinc-50 text-zinc-700",
};

function statusLabel(status) {
  if (status === "good") {
    return "Good";
  }

  if (status === "bad") {
    return "Bad";
  }

  if (status === "checking") {
    return "Checking";
  }

  return "Unchecked";
}

export function ProxySettingsCard({ proxy }) {
  const [proxyUrl, setProxyUrl] = useState(proxy?.proxy_url ?? "");
  const [status, setStatus] = useState(proxy?.status ?? "unchecked");
  const [message, setMessage] = useState(proxy?.last_message ?? "");
  const [lastIp, setLastIp] = useState(proxy?.last_ip ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const saveProxy = async () => {
    setIsSaving(true);
    setMessage("");

    const response = await fetch("/api/proxy", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ proxyUrl }),
    });
    const payload = await response.json().catch(() => ({}));

    setIsSaving(false);

    if (!response.ok) {
      setStatus("bad");
      setMessage(payload.error ?? "Could not save proxy.");
      return false;
    }

    setStatus(payload.proxy.status);
    setMessage(payload.proxy.last_message ?? "Saved.");
    setLastIp(payload.proxy.last_ip ?? "");
    return true;
  };

  const checkProxy = async () => {
    setIsChecking(true);
    setStatus("checking");
    setMessage("");

    const response = await fetch("/api/proxy/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ proxyUrl }),
    });
    const payload = await response.json().catch(() => ({}));

    setIsChecking(false);

    if (!response.ok) {
      setStatus("bad");
      setMessage(payload.error ?? "Proxy check failed.");
      setLastIp("");
      return;
    }

    setStatus(payload.proxy.status);
    setMessage(payload.proxy.last_message ?? payload.result?.message ?? "");
    setLastIp(payload.proxy.last_ip ?? "");
  };

  return (
    <Card className="glass-surface">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold">Custom proxy</h3>
            <p className="text-sm text-muted-foreground">http, https, socks, pac</p>
          </div>
          <Badge className={cn("border", statusStyles[status] ?? statusStyles.unchecked)} variant="outline">
            {statusLabel(status)}
          </Badge>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
          <Input
            aria-label="Custom proxy URL"
            onChange={(event) => setProxyUrl(event.target.value)}
            placeholder="socks5://user:pass@host:1080"
            value={proxyUrl}
          />
          <Button disabled={isSaving || isChecking} onClick={saveProxy} type="button" variant="secondary">
            {isSaving ? "Saving" : "Save"}
          </Button>
          <Button
            aria-label="Check proxy"
            disabled={isChecking}
            onClick={checkProxy}
            size="icon"
            type="button"
            variant={status === "good" ? "default" : "secondary"}
          >
            <RefreshCw className={cn("h-4 w-4", isChecking && "animate-spin")} />
          </Button>
        </div>

        <div className="mt-4 min-h-5 rounded-lg border border-white/70 bg-white/46 px-3 py-2 text-sm text-muted-foreground backdrop-blur">
          {lastIp ? <span>Exit IP: {lastIp}</span> : null}
          {message ? <span className={lastIp ? "ml-3" : ""}>{message}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
