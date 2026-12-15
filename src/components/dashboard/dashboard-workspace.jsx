"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

import { BrandMark } from "@/components/brand-mark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { cn } from "@/lib/utils.js";

const navGroups = [
  {
    label: "Overview",
    items: [{ id: "dashboard", label: "Dashboard", icon: "ri:dashboard-fill" }, { id: "activity", label: "Activity", icon: "ri:pulse-fill" }],
  },
  {
    label: "Workspace",
    items: [
      { id: "connections", label: "Connections", icon: "ri:links-fill" },
      { id: "cron", label: "Cron Jobs", icon: "ri:time-fill" },
      { id: "automations", label: "Auto Jobs", icon: "ri:flashlight-fill" },
      { id: "calendar", label: "Calendar", icon: "ri:calendar-event-fill" },
    ],
  },
];

const activityFilters = ["All", "Messages", "Actions", "Memory", "Cron"];
const integrationCategories = ["All", "Messaging", "Social", "Communication", "Productivity", "Developer", "Business", "Lifestyle"];

const accent = "text-accent";
const chipButton = "rounded-lg border border-white/80 bg-white/70 px-3 py-2 text-xs font-semibold text-muted-foreground shadow-sm shadow-black/5 backdrop-blur transition hover:bg-white hover:text-foreground";

function todayLabel() {
  return new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(new Date());
}

function formatTime(value) {
  if (!value) {
    return "Pending";
  }

  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export function DashboardWorkspace({ dashboard }) {
  const router = useRouter();
  const [activeView, setActiveView] = useState("dashboard");
  const [data, setData] = useState(dashboard);
  const [query, setQuery] = useState("");
  const [activityFilter, setActivityFilter] = useState("All");
  const [category, setCategory] = useState("All");
  const [sortLabel, setSortLabel] = useState("A-Z");
  const [jobFilter, setJobFilter] = useState("All");
  const [automationFilter, setAutomationFilter] = useState("All");
  const [newJob, setNewJob] = useState("");
  const [newAutomation, setNewAutomation] = useState("");
  const [pendingKey, setPendingKey] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [shellInstall, setShellInstall] = useState(null);
  const [shellPlatform, setShellPlatform] = useState("Windows");
  const [isLoadingShellInstall, setIsLoadingShellInstall] = useState(false);
  const [shellCopyLabel, setShellCopyLabel] = useState("Copy command");
  const [profileOpen, setProfileOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const pushToast = (message, tone = "success") => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts((current) => [...current, { id, message, tone }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 4000);
  };

  useEffect(() => {
    const pendingConnect = window.sessionStorage.getItem("evi-pending-connect");

    if (!pendingConnect) {
      return;
    }

    window.sessionStorage.removeItem("evi-pending-connect");
    const integration = data.integrations.find((item) => item.key === pendingConnect);

    if (integration && integration.status === "connected") {
      pushToast(`${integration.name} connected successfully`);
    } else if (integration) {
      pushToast(`Could not finish connecting ${integration.name}`, "error");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const composioConfigured = Boolean(data.composioConfigured);
  const integrations = composioConfigured
    ? data.integrations
    : data.integrations.map((item) => ({ ...item, status: item.status === "pending" ? "pending" : "disconnected" }));
  const connected = integrations.filter((item) => item.status === "connected");
  const calendarConnected = integrations.some((item) => item.key === "google-calendar" && item.status === "connected");

  const filteredActivities = useMemo(() => {
    const normalized = query.toLowerCase();
    return data.activities.filter((activity) => {
      const matchesFilter = activityFilter === "All" || activity.type.toLowerCase() === activityFilter.toLowerCase();
      const matchesQuery = `${activity.title} ${activity.detail} ${activity.source}`.toLowerCase().includes(normalized);
      return matchesFilter && matchesQuery;
    });
  }, [activityFilter, data.activities, query]);

  const filteredIntegrations = useMemo(() => {
    const normalized = query.toLowerCase();
    const list = integrations.filter((integration) => {
      const matchesCategory = category === "All" || integration.category === category;
      const matchesQuery = `${integration.name} ${integration.description}`.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });

    return [...list].sort((a, b) => (sortLabel === "A-Z" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));
  }, [category, integrations, query, sortLabel]);

  const filteredJobs = data.jobs.filter((job) => jobFilter === "All" || job.status === jobFilter.toLowerCase());
  const filteredAutomations = data.automations.filter((automation) => automationFilter === "All" || automation.status === automationFilter.toLowerCase());

  const refreshDashboard = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/dashboard");
      if (response.ok) {
        setData(await response.json());
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const updateIntegration = async (providerKey, action) => {
    const integrationName = integrations.find((item) => item.key === providerKey)?.name ?? "Integration";
    setPendingKey(providerKey);
    const response = await fetch("/api/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerKey, action }),
    });
    const payload = await response.json().catch(() => ({}));
    setPendingKey("");

    if (!response.ok) {
      pushToast(payload.error ?? `Could not update ${integrationName}.`, "error");
      return;
    }

    if (payload.redirectUrl) {
      window.sessionStorage.setItem("evi-pending-connect", providerKey);
      window.location.href = payload.redirectUrl;
      return;
    }

    if (action === "disconnect") {
      pushToast(`${integrationName} disconnected`);
    }

    await refreshDashboard();
  };

  const syncIntegrations = async () => {
    await fetch("/api/integrations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "sync", providerKey: "gmail" }),
    });
    await refreshDashboard();
  };

  const createItem = async (endpoint, title, reset) => {
    const cleanTitle = title.trim();
    if (cleanTitle.length < 2) {
      return;
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: cleanTitle }),
    });

    if (response.ok) {
      reset("");
      await refreshDashboard();
    }
  };

  const setStatus = async (endpoint, id, status) => {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status", id, status }),
    });

    if (response.ok) {
      await refreshDashboard();
    }
  };

  const loadShellInstall = async (rotate = false) => {
    setIsLoadingShellInstall(true);
    const response = await fetch("/api/shell/install", { method: rotate ? "POST" : "GET" });
    const payload = await response.json().catch(() => ({}));

    if (response.ok) {
      setShellInstall(payload.shell);
      setShellCopyLabel("Copy command");
    } else {
      setShellInstall({ error: payload.error ?? "Could not generate shell command." });
    }

    setIsLoadingShellInstall(false);
  };

  const copyShellCommand = async () => {
    const command = shellPlatform === "Windows" ? shellInstall?.commands?.windows : shellInstall?.commands?.macosLinux;

    if (!command) {
      return;
    }

    await navigator.clipboard.writeText(command);
    setShellCopyLabel("Copied");
    setTimeout(() => setShellCopyLabel("Copy command"), 1400);
  };

  return (
    <main className="subtle-grid h-screen overflow-hidden bg-background text-foreground">
      <div className="grid h-screen lg:grid-cols-[14rem_1fr]">
        <aside className="hidden min-h-0 lg:flex lg:flex-col">
          <div className="px-5 py-7">
            <Link href="/" className="inline-flex">
              <BrandMark className="[&>div]:h-7 [&>div]:w-7 [&>span]:text-sm" />
            </Link>
          </div>

          <nav className="flex-1 space-y-7 px-3">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-2 text-[0.68rem] font-semibold uppercase tracking-wide text-muted-foreground/80">{group.label}</p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-sm font-semibold text-muted-foreground transition hover:bg-black/[0.045] hover:text-foreground",
                        activeView === item.id && "bg-primary text-primary-foreground shadow-sm shadow-black/10 hover:bg-primary hover:text-primary-foreground",
                      )}
                      onClick={() => {
                        setActiveView(item.id);
                        setQuery("");
                      }}
                      type="button"
                    >
                      <Icon icon={item.icon} className="h-4 w-4" />
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="relative p-4">
            {profileOpen ? <div aria-hidden className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} /> : null}
            {profileOpen ? (
              <div className="absolute bottom-full left-3 right-3 z-40 mb-1.5 overflow-hidden rounded-xl border border-white/80 bg-white/95 shadow-[var(--shadow-panel)] backdrop-blur-xl">
                <div className="border-b border-border/70 px-3.5 py-3">
                  <p className="truncate text-sm font-semibold text-foreground">{data.user?.name ?? "Workspace"}</p>
                  <p className="truncate text-xs text-muted-foreground">{data.user?.email ?? "Signed in"}</p>
                </div>
                <div className="p-1.5">
                  <button className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-foreground/85 transition hover:bg-black/[0.045] hover:text-foreground" onClick={() => { setProfileOpen(false); setActiveView("connections"); }} type="button">
                    <Icon icon="ri:links-fill" className="h-4 w-4 text-muted-foreground" />
                    Manage connections
                  </button>
                  <button className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-foreground/85 transition hover:bg-black/[0.045] hover:text-foreground" onClick={() => { setProfileOpen(false); refreshDashboard(); }} type="button">
                    <Icon icon="ri:refresh-line" className="h-4 w-4 text-muted-foreground" />
                    Refresh workspace
                  </button>
                  <Link className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-foreground/85 transition hover:bg-black/[0.045] hover:text-foreground" href="/" onClick={() => setProfileOpen(false)}>
                    <Icon icon="ri:home-5-line" className="h-4 w-4 text-muted-foreground" />
                    Home page
                  </Link>
                  <div className="my-1.5 border-t border-border/70" />
                  <button className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50" onClick={signOut} type="button">
                    <Icon icon="ri:logout-box-r-line" className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}
            <button className={cn("flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left text-sm font-semibold text-foreground/80 transition hover:bg-black/[0.045] hover:text-foreground", profileOpen && "bg-black/[0.045] text-foreground")} onClick={() => setProfileOpen((current) => !current)} type="button">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon icon="ri:user-smile-fill" className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1 truncate">{data.user?.name ?? "Workspace"}</span>
              <Icon icon={profileOpen ? "ri:arrow-up-s-fill" : "ri:arrow-down-s-fill"} className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
        </aside>

        <section className="min-w-0 overflow-hidden p-3">
          <div className="flex h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/58 shadow-[var(--shadow-panel)] backdrop-blur-2xl">
            <WorkspaceHeader activeView={activeView} connectedCount={connected.length} speed={isSyncing ? "Syncing" : "Fast"} />

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-8 sm:px-8 lg:px-10">
              {activeView === "dashboard" ? (
                <DashboardHome
                  composioConfigured={composioConfigured}
                  data={{ ...data, integrations }}
                  connected={connected}
                  onConnect={updateIntegration}
                  onOpenShell={() => {
                    setActiveView("connections");
                    setCategory("Developer");
                    loadShellInstall(false);
                  }}
                  pendingKey={pendingKey}
                />
              ) : null}
              {activeView === "activity" ? (
                <ActivityView activities={filteredActivities} filter={activityFilter} onFilter={setActivityFilter} query={query} setQuery={setQuery} />
              ) : null}
              {activeView === "connections" ? (
                <ConnectionsView
                  category={category}
                  composioConfigured={composioConfigured}
                  connectedCount={connected.length}
                  integrations={filteredIntegrations}
                  isLoadingShellInstall={isLoadingShellInstall}
                  onCategory={setCategory}
                  onConnect={updateIntegration}
                  onCopyShellCommand={copyShellCommand}
                  onOpenShell={() => loadShellInstall(false)}
                  onRotateShellToken={() => loadShellInstall(true)}
                  onSync={syncIntegrations}
                  pendingKey={pendingKey}
                  query={query}
                  setQuery={setQuery}
                  setShellPlatform={setShellPlatform}
                  setSortLabel={setSortLabel}
                  shellCopyLabel={shellCopyLabel}
                  shellInstall={shellInstall}
                  shellPlatform={shellPlatform}
                  sortLabel={sortLabel}
                />
              ) : null}
              {activeView === "cron" ? (
                <JobsView
                  emptyLabel="No scheduled jobs"
                  filter={jobFilter}
                  items={filteredJobs}
                  newValue={newJob}
                  onCreate={() => createItem("/api/jobs", newJob, setNewJob)}
                  onFilter={setJobFilter}
                  onNewValue={setNewJob}
                  onStatus={(id, status) => setStatus("/api/jobs", id, status)}
                  type="job"
                />
              ) : null}
              {activeView === "automations" ? (
                <JobsView
                  emptyLabel="No automations yet"
                  filter={automationFilter}
                  items={filteredAutomations}
                  newValue={newAutomation}
                  onCreate={() => createItem("/api/automations", newAutomation, setNewAutomation)}
                  onFilter={setAutomationFilter}
                  onNewValue={setNewAutomation}
                  onStatus={(id, status) => setStatus("/api/automations", id, status)}
                  type="automation"
                />
              ) : null}
              {activeView === "calendar" ? <CalendarView calendarConnected={calendarConnected} jobs={data.jobs} onConnect={updateIntegration} /> : null}
            </div>
          </div>
        </section>
      </div>
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-72 flex-col gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast-enter pointer-events-auto flex items-start gap-2.5 rounded-xl border border-white/80 bg-white/90 px-3.5 py-3 shadow-[var(--shadow-panel)] backdrop-blur-xl">
            <Icon icon={toast.tone === "error" ? "ri:error-warning-fill" : "ri:checkbox-circle-fill"} className={cn("mt-0.5 h-4 w-4 shrink-0", toast.tone === "error" ? "text-red-500" : "text-accent")} />
            <p className="text-sm font-medium leading-5 text-foreground">{toast.message}</p>
          </div>
        ))}
      </div>
    </main>
  );
}

function WorkspaceHeader({ activeView, connectedCount, speed }) {
  const labels = {
    dashboard: "Overview",
    activity: "Activity",
    connections: "Connections",
    cron: "Schedule",
    automations: "Auto Jobs",
    calendar: "Calendar",
  };

  return (
    <header className="flex min-h-14 items-center justify-between border-b border-black/[0.05] px-4 sm:px-6">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <span className="text-muted-foreground">Workspace</span>
        <span className="text-foreground/25">/</span>
        <span>{labels[activeView]}</span>
        {activeView === "dashboard" ? (
          <>
            <span className="text-foreground/25">/</span>
            <span>{todayLabel()}</span>
          </>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {activeView === "connections" ? <Pill>{connectedCount} connected</Pill> : null}
        <Pill>
          <Icon icon="ri:flashlight-fill" className="h-3.5 w-3.5 text-accent" />
          {speed}
        </Pill>
      </div>
    </header>
  );
}

function ActivityChart({ activities }) {
  const days = useMemo(() => {
    const now = new Date();
    const buckets = Array.from({ length: 14 }, (_, index) => {
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (13 - index));
      return {
        key: `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`,
        label: new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(day),
        count: 0,
      };
    });
    const bucketMap = new Map(buckets.map((bucket) => [bucket.key, bucket]));

    for (const activity of activities) {
      const raw = activity.created_at ?? activity.createdAt ?? activity.timestamp;
      if (!raw) {
        continue;
      }

      const date = new Date(raw);
      if (Number.isNaN(date.getTime())) {
        continue;
      }

      const bucket = bucketMap.get(`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`);
      if (bucket) {
        bucket.count += 1;
      }
    }

    return buckets;
  }, [activities]);

  const max = Math.max(1, ...days.map((day) => day.count));

  return (
    <div>
      <div className="flex h-24 items-end gap-1.5">
        {days.map((day) => (
          <div key={day.key} className="group relative flex flex-1 items-end" title={`${day.label}: ${day.count} event${day.count === 1 ? "" : "s"}`}>
            <div
              className={cn("w-full rounded-sm transition-colors", day.count ? "bg-accent/75 group-hover:bg-accent" : "bg-foreground/[0.07] group-hover:bg-foreground/[0.14]")}
              style={{ height: `${Math.max(6, Math.round((day.count / max) * 96))}px` }}
            />
            <span className="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-primary px-2 py-0.5 text-[0.62rem] font-semibold text-primary-foreground group-hover:block">
              {day.count} Â· {day.label}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[0.62rem] font-medium text-muted-foreground">
        <span>{days[0].label}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

function DashboardHome({ composioConfigured, data, connected, onConnect, onOpenShell, pendingKey }) {
  const topIntegrations = ["google-calendar", "gmail", "slack", "notion"].map((key) => data.integrations.find((item) => item.key === key)).filter(Boolean);

  return (
    <div className="mx-auto grid max-w-[66rem] gap-8">
      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel className="min-h-56 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Activity</h2>
            <span className="text-xs text-muted-foreground">Past 14 days</span>
          </div>
          <div className="mt-5">
            <ActivityChart activities={data.activities} />
          </div>
          <div className="mt-4 h-px bg-[linear-gradient(90deg,transparent,rgba(7,8,8,0.12),transparent)]" />
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.72rem] text-muted-foreground">
            <span><span className="font-semibold text-foreground">{data.activities.length}</span> events</span>
            <span><span className="font-semibold text-foreground">{data.priorityTasks.length}</span> actions</span>
            <span><span className="font-semibold text-foreground">{connected.length}</span> connected</span>
            <span><span className="font-semibold text-foreground">{data.memories.length}</span> memories</span>
          </div>
        </Panel>

        <div className="space-y-2">
          {topIntegrations.map((integration) => (
            <IntegrationRow key={integration.key} composioConfigured={composioConfigured} integration={integration} onConnect={onConnect} onOpenShell={onOpenShell} pendingKey={pendingKey} compact />
          ))}
          {data.jobs.length ? (
            <IntegrationRow
              compact
              integration={{
                key: "daily-schedule",
                name: "Daily schedule",
                description: `${data.jobs.length} scheduled job${data.jobs.length === 1 ? "" : "s"}`,
                icon: "ri:time-fill",
                status: "connected",
              }}
              composioConfigured={composioConfigured}
              onConnect={() => {}}
              onOpenShell={onOpenShell}
              pendingKey={pendingKey}
            />
          ) : null}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="mb-5 text-sm font-semibold">Recent activity</h3>
          <ActivityList activities={data.activities.slice(0, 4)} empty="No activity yet" />
        </div>
        <div>
          <h3 className="mb-5 text-sm font-semibold">Conversations</h3>
          <div className="space-y-3">
            {data.conversations.length ? (
              data.conversations.slice(0, 4).map((conversation) => (
                <Panel key={conversation.id} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{conversation.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{conversation.summary}</p>
                    </div>
                    <Pill>{conversation.unread_count} unread</Pill>
                  </div>
                </Panel>
              ))
            ) : (
              <EmptyState icon="ri:chat-3-fill" title="No conversations yet" copy="Connected messages will appear here." />
            )}
          </div>
        </div>
      </section>

      {connected.length ? null : <EmptyState icon="ri:links-fill" title="No connected apps" copy="Connect apps from the Connections tab and they will show up here." />}
    </div>
  );
}

function ActivityView({ activities, filter, onFilter, query, setQuery }) {
  return (
    <CenteredLayout>
      <Toolbar>
        <SearchBox placeholder="Search activity" value={query} onChange={setQuery} />
        <Segmented options={activityFilters} value={filter} onChange={onFilter} />
      </Toolbar>
      <div className="mt-16">
        <ActivityList activities={activities} empty="No activity yet" />
      </div>
    </CenteredLayout>
  );
}

function ConnectionsView({
  category,
  composioConfigured,
  connectedCount,
  integrations,
  isLoadingShellInstall,
  onCategory,
  onConnect,
  onCopyShellCommand,
  onOpenShell,
  onRotateShellToken,
  onSync,
  pendingKey,
  query,
  setQuery,
  setShellPlatform,
  setSortLabel,
  shellCopyLabel,
  shellInstall,
  shellPlatform,
  sortLabel,
}) {
  const showShellSetup = category === "All" || category === "Developer" || query.toLowerCase().includes("shell");

  return (
    <CenteredLayout>
      <div className="mb-6 text-center">
        <p className="text-sm text-muted-foreground">Connect apps so Evi can work across your tools. Every connection uses secure OAuth you can revoke anytime.</p>
        <span className={cn("mt-3 inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold", composioConfigured ? "bg-accent/15 text-accent" : "bg-amber-100/90 text-amber-800")}>
          {composioConfigured ? "Connections live" : "Connections need setup on the server"}
        </span>
      </div>
      <Toolbar>
        <SearchBox placeholder="Search integrations" value={query} onChange={setQuery} />
        <button className={chipButton} onClick={() => setSortLabel(sortLabel === "A-Z" ? "Z-A" : "A-Z")} type="button">
          {sortLabel}
          <Icon icon="ri:arrow-down-s-fill" className="ml-1 inline h-4 w-4" />
        </button>
        <button className={chipButton} onClick={onSync} type="button">
          Sync
        </button>
      </Toolbar>
      <Segmented className="mt-5 justify-start overflow-x-auto pb-3" options={integrationCategories} value={category} onChange={onCategory} />
      <p className="mt-5 text-xs font-semibold text-accent">{connectedCount} connected</p>
      {showShellSetup ? (
        <ShellInstallPanel
          copyLabel={shellCopyLabel}
          install={shellInstall}
          isLoading={isLoadingShellInstall}
          onCopy={onCopyShellCommand}
          onGenerate={onOpenShell}
          onPlatform={setShellPlatform}
          onRotate={onRotateShellToken}
          platform={shellPlatform}
        />
      ) : null}
      <div className="mt-5 space-y-2">
        {integrations.map((integration) => (
          <IntegrationRow key={integration.key} composioConfigured={composioConfigured} integration={integration} onConnect={onConnect} onOpenShell={onOpenShell} pendingKey={pendingKey} />
        ))}
      </div>
    </CenteredLayout>
  );
}

function ShellInstallPanel({ copyLabel, install, isLoading, onCopy, onGenerate, onPlatform, onRotate, platform }) {
  const command = platform === "Windows" ? install?.commands?.windows : install?.commands?.macosLinux;

  return (
    <Panel className="mt-5 p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/12 text-accent">
            <Icon icon="ri:terminal-box-fill" className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">Shell</h2>
            <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">
              Run evi-shell on any machine you want Evi to control. The command downloads a small Node script that keeps the machine connected to this workspace.
            </p>
          </div>
        </div>
        <Button className="h-9 rounded-lg px-3 text-xs" disabled={isLoading} onClick={onGenerate} type="button">
          <Icon icon="ri:key-2-fill" className="h-4 w-4" />
          {install ? "Refresh command" : "Generate install command"}
        </Button>
      </div>

      {install?.error ? <p className="mt-4 rounded-lg bg-amber-100/90 px-3 py-2 text-xs font-semibold text-amber-800">{install.error}</p> : null}

      {install?.commands ? (
        <div className="mt-5">
          <Segmented options={["Windows", "macOS / Linux"]} value={platform} onChange={onPlatform} />
          <pre className="mt-3 max-h-44 overflow-auto whitespace-pre-wrap rounded-lg bg-[#111310] p-4 text-xs leading-5 text-[#d5dbd0]">{command}</pre>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Token ending in {install.preview}. {install.agents?.length ? `${install.agents.length} machine${install.agents.length === 1 ? "" : "s"} seen.` : "No machines connected yet."}
            </p>
            <div className="flex gap-2">
              <button className={chipButton} onClick={onRotate} type="button">
                <Icon icon="ri:refresh-line" className="mr-1 inline h-4 w-4" />
                Rotate token
              </button>
              <button className={chipButton} onClick={onCopy} type="button">
                <Icon icon="ri:file-copy-fill" className="mr-1 inline h-4 w-4" />
                {copyLabel}
              </button>
            </div>
          </div>
          {install.agents?.length ? (
            <div className="mt-4 space-y-2">
              {install.agents.map((agent) => (
                <div key={agent.agent_id} className="rounded-lg border border-white/80 bg-white/70 px-3 py-2 shadow-sm shadow-black/5">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Icon icon="ri:computer-fill" className="h-4 w-4 text-accent" />
                    <span>{agent.hostname}</span>
                    <span className="ml-auto text-muted-foreground">{formatTime(agent.last_seen_at)}</span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{agent.platform} Â· Node {agent.node_version}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </Panel>
  );
}

function JobsView({ emptyLabel, filter, items, newValue, onCreate, onFilter, onNewValue, onStatus, type }) {
  const isAutomation = type === "automation";

  return (
    <CenteredLayout>
      <Toolbar>
        <SearchBox placeholder={isAutomation ? "Search automations" : "Search jobs"} value={newValue} onChange={onNewValue} />
        <Segmented options={["All", "Active", "Paused"]} value={filter} onChange={onFilter} />
        <Button className="h-9 rounded-lg px-3 text-xs" onClick={onCreate} type="button">
          <Icon icon="ri:add-fill" className="h-4 w-4" />
          {isAutomation ? "New automation" : "New job"}
        </Button>
      </Toolbar>

      <div className="mt-14 space-y-3">
        {items.length ? (
          items.map((item) => (
            <Panel key={item.id} className="p-4">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {isAutomation ? `${item.trigger_label} -> ${item.action_label}` : `${item.cadence} -> ${item.target} -> ${formatTime(item.next_run_at)}`}
                  </p>
                </div>
                <button
                  className={chipButton}
                  onClick={() => onStatus(item.id, item.status === "active" ? "paused" : "active")}
                  type="button"
                >
                  {item.status === "active" ? "Pause" : "Resume"}
                </button>
              </div>
            </Panel>
          ))
        ) : (
          <EmptyState icon={isAutomation ? "ri:flashlight-fill" : "ri:time-fill"} title={emptyLabel} copy={isAutomation ? "Add one with New automation, or ask Evi in chat." : "Add one with New job."} />
        )}
      </div>
    </CenteredLayout>
  );
}

function CalendarView({ calendarConnected, jobs, onConnect }) {
  if (!calendarConnected) {
    return (
      <div className="mx-auto mt-8 max-w-3xl">
        <Panel className="py-16 text-center">
          <Icon icon="ri:calendar-event-fill" className="mx-auto h-10 w-10 text-foreground/20" />
          <h2 className="mt-5 text-base font-semibold">Connect Google Calendar</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">Link your Google Calendar to view and create events directly from your dashboard.</p>
          <Button className="mt-7 rounded-lg" onClick={() => onConnect("google-calendar", "connect")} type="button">
            <Icon icon="simple-icons:googlecalendar" className="h-4 w-4" />
            Go to Connections
          </Button>
        </Panel>
      </div>
    );
  }

  return (
    <CenteredLayout>
      <div className="grid gap-3">
        {jobs.map((job) => (
          <Panel key={job.id} className="p-4">
            <div className="flex items-center gap-3">
              <Icon icon="ri:calendar-check-fill" className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-semibold">{job.title}</p>
                <p className="text-xs text-muted-foreground">{formatTime(job.next_run_at)}</p>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </CenteredLayout>
  );
}

function IntegrationRow({ compact = false, composioConfigured, integration, onConnect, onOpenShell, pendingKey }) {
  const isConnected = integration.status === "connected";
  const isPending = pendingKey === integration.key;
  const isShell = integration.key === "shell";
  const canConnect = isShell || composioConfigured || isConnected;

  return (
    <Panel className={cn("p-4", compact && "py-3")}>
      <div className="flex items-center gap-3">
        <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg bg-accent/12", accent)}>
          <Icon icon={integration.icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{integration.name}</p>
            {integration.status === "pending" ? <span className="rounded bg-amber-100/90 px-1.5 py-0.5 text-[0.62rem] font-bold text-amber-800">PENDING</span> : null}
          </div>
          <p className="truncate text-xs text-muted-foreground">{integration.description}</p>
        </div>
        <button
          className={cn(
            "rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm shadow-black/5 transition disabled:cursor-not-allowed disabled:opacity-55",
            isConnected
              ? "border border-white/80 bg-white/70 text-muted-foreground backdrop-blur hover:bg-white hover:text-foreground"
              : "bg-primary text-primary-foreground hover:bg-primary/85",
          )}
          disabled={!canConnect}
          onClick={() => (isShell ? onOpenShell() : onConnect(integration.key, isConnected ? "disconnect" : "connect"))}
          type="button"
        >
          {isShell ? "Setup" : isPending ? "Saving" : isConnected ? "Disconnect" : !composioConfigured ? "Needs setup" : integration.status === "pending" ? "Finish setup" : "+ Connect"}
        </button>
      </div>
    </Panel>
  );
}

function ActivityList({ activities, empty }) {
  if (!activities.length) {
    return <EmptyState icon="ri:inbox-archive-fill" title={empty} copy="Evi's actions will show up here." />;
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <Panel key={activity.id} className="p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/14 text-accent">
              <Icon icon={activityIcon(activity.type)} className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{activity.title}</p>
              <p className="truncate text-xs text-muted-foreground">{activity.detail}</p>
            </div>
            <span className="ml-auto hidden text-xs text-foreground/35 sm:block">{activity.source}</span>
          </div>
        </Panel>
      ))}
    </div>
  );
}

function activityIcon(type) {
  return {
    messages: "ri:message-3-fill",
    actions: "ri:checkbox-circle-fill",
    memory: "ri:brain-fill",
    cron: "ri:time-fill",
  }[type] ?? "ri:pulse-fill";
}

function CenteredLayout({ children }) {
  return <div className="mx-auto max-w-[44rem]">{children}</div>;
}

function Toolbar({ children }) {
  return <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">{children}</div>;
}

function SearchBox({ onChange, placeholder, value }) {
  return (
    <div className="relative min-w-0 flex-1">
      <Icon icon="ri:search-2-fill" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        className="h-9 rounded-lg border border-white/80 bg-white/80 pl-9 text-xs text-foreground shadow-sm shadow-black/5 placeholder:text-muted-foreground focus-visible:ring-accent/25"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        value={value}
      />
    </div>
  );
}

function Segmented({ className, onChange, options, value }) {
  return (
    <div className={cn("flex items-center gap-1 rounded-lg border border-white/80 bg-white/60 p-1 shadow-sm shadow-black/5 backdrop-blur", className)}>
      {options.map((option) => (
        <button
          key={option}
          className={cn(
            "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:text-foreground",
            value === option && "bg-primary text-primary-foreground shadow-sm hover:text-primary-foreground",
          )}
          onClick={() => onChange(option)}
          type="button"
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Panel({ children, className }) {
  return <div className={cn("rounded-xl border border-white/75 bg-white/62 shadow-sm shadow-black/5 backdrop-blur-xl", className)}>{children}</div>;
}

function Pill({ children }) {
  return <span className="inline-flex items-center gap-1 rounded-lg border border-white/80 bg-white/70 px-2.5 py-1 text-xs font-semibold text-muted-foreground shadow-sm shadow-black/5 backdrop-blur">{children}</span>;
}

function EmptyState({ copy, icon, title }) {
  return (
    <div className="py-10 text-center">
      <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-muted-foreground shadow-sm shadow-black/5">
        <Icon icon={icon} className="h-5 w-5" />
      </span>
      <p className="mt-4 text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{copy}</p>
    </div>
  );
}
