import Database from "better-sqlite3";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "evi-local.sqlite");

const integrationCatalog = [
  { key: "google-calendar", composioToolkit: "googlecalendar", name: "Google Calendar", category: "Productivity", icon: "simple-icons:googlecalendar", description: "View and create events" },
  { key: "gmail", composioToolkit: "gmail", name: "Gmail", category: "Communication", icon: "simple-icons:gmail", description: "Read, send, and manage email" },
  { key: "whatsapp", composioToolkit: "whatsapp", name: "WhatsApp", category: "Messaging", icon: "simple-icons:whatsapp", description: "Text Evi and manage life from chat" },
  { key: "telegram", composioToolkit: "telegram", name: "Telegram", category: "Messaging", icon: "simple-icons:telegram", description: "Messages, channels, and bot updates" },
  { key: "discord", composioToolkit: "discord", name: "Discord", category: "Messaging", icon: "simple-icons:discord", description: "Messages and servers" },
  { key: "slack", composioToolkit: "slack", name: "Slack", category: "Messaging", icon: "simple-icons:slack", description: "Messages and channels" },
  { key: "x", composioToolkit: "twitter", name: "X", category: "Social", icon: "simple-icons:x", description: "Posts, mentions, and messages" },
  { key: "facebook", composioToolkit: "facebook", name: "Facebook", category: "Social", icon: "simple-icons:facebook", description: "Pages, posts, and messages" },
  { key: "instagram", composioToolkit: "instagram", name: "Instagram", category: "Social", icon: "simple-icons:instagram", description: "Posts, media, and insights" },
  { key: "linkedin", composioToolkit: "linkedin", name: "LinkedIn", category: "Social", icon: "simple-icons:linkedin", description: "Posts, profile, and messages" },
  { key: "youtube", composioToolkit: "youtube", name: "YouTube", category: "Social", icon: "simple-icons:youtube", description: "Channels, videos, and comments" },
  { key: "reddit", composioToolkit: "reddit", name: "Reddit", category: "Social", icon: "simple-icons:reddit", description: "Posts, comments, and communities" },
  { key: "notion", composioToolkit: "notion", name: "Notion", category: "Productivity", icon: "simple-icons:notion", description: "Pages and databases" },
  { key: "github", composioToolkit: "github", name: "GitHub", category: "Developer", icon: "simple-icons:github", description: "Repos, issues, and pull requests" },
  { key: "google-drive", composioToolkit: "googledrive", name: "Google Drive", category: "Productivity", icon: "simple-icons:googledrive", description: "Access and manage files" },
  { key: "dropbox", composioToolkit: "dropbox", name: "Dropbox", category: "Productivity", icon: "simple-icons:dropbox", description: "Store and share files" },
  { key: "figma", composioToolkit: "figma", name: "Figma", category: "Developer", icon: "simple-icons:figma", description: "Design files and comments" },
  { key: "hubspot", composioToolkit: "hubspot", name: "HubSpot", category: "Business", icon: "simple-icons:hubspot", description: "Contacts and deals" },
  { key: "tiktok", composioToolkit: "tiktok", name: "TikTok", category: "Lifestyle", icon: "simple-icons:tiktok", description: "Posts, creators, and audience signals" },
  { key: "pinterest", composioToolkit: "pinterest", name: "Pinterest", category: "Lifestyle", icon: "simple-icons:pinterest", description: "Boards, pins, and inspiration" },
  { key: "shell", name: "Shell", category: "Developer", icon: "ri:terminal-box-fill", description: "Run local commands after approval", isLocal: true },
];

function createConnection() {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      unread_count INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'Manual',
      status TEXT NOT NULL DEFAULT 'ready',
      priority INTEGER NOT NULL DEFAULT 1,
      due_label TEXT NOT NULL DEFAULT 'Today',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS memories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      source TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS proxy_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      proxy_url TEXT NOT NULL DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'unchecked',
      last_checked_at TEXT,
      last_ip TEXT,
      last_message TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS integrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      provider_key TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'disconnected',
      connected_at TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, provider_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      source TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scheduled_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      cadence TEXT NOT NULL,
      target TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      next_run_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS automations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      trigger_label TEXT NOT NULL,
      action_label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shell_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL UNIQUE,
      token TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      token_preview TEXT NOT NULL,
      created_at TEXT NOT NULL,
      rotated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shell_agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_id INTEGER NOT NULL,
      agent_id TEXT NOT NULL,
      hostname TEXT NOT NULL,
      platform TEXT NOT NULL,
      node_version TEXT NOT NULL,
      pid TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, agent_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (token_id) REFERENCES shell_tokens(id) ON DELETE CASCADE
    );
  `);

  const userColumns = db.prepare("PRAGMA table_info(users)").all();
  const hasPasswordHash = userColumns.some((column) => column.name === "password_hash");

  if (!hasPasswordHash) {
    db.prepare("ALTER TABLE users ADD COLUMN password_hash TEXT").run();
  }

  return db;
}

export function getDb() {
  if (!globalThis.__eviLocalDb) {
    globalThis.__eviLocalDb = createConnection();
  }

  return globalThis.__eviLocalDb;
}

function now() {
  return new Date().toISOString();
}

function normalizeBaseUrl(baseUrl) {
  return String(baseUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
}

function shellTokenHash(token) {
  return createHash("sha256").update(token).digest("hex");
}

function createShellToken() {
  return randomBytes(48).toString("base64url");
}

function shellInstallCommands(token, baseUrl) {
  const appUrl = normalizeBaseUrl(baseUrl);
  const clientUrl = `${appUrl}/api/shell/client.js`;

  return {
    macosLinux: `export EVI_SHELL_TOKEN="${token}"; curl -fsSL "${clientUrl}" -o /tmp/evi-shell.js; node /tmp/evi-shell.js`,
    windows: `$env:EVI_SHELL_TOKEN="${token}"; iwr -useb "${clientUrl}" -OutFile $env:TEMP\\evi-shell.js; node $env:TEMP\\evi-shell.js`,
  };
}

function displayNameFromEmail(email) {
  const [name] = email.split("@");
  return (
    name
      .split(/[._-]/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ") || "Evi User"
  );
}

export function getOrCreateUser(email) {
  const db = getDb();
  const normalizedEmail = email.trim().toLowerCase();
  let user = db.prepare("SELECT id, email, name, created_at FROM users WHERE email = ?").get(normalizedEmail);

  if (!user) {
    const createdAt = now();
    const result = db
      .prepare("INSERT INTO users (email, name, created_at) VALUES (?, ?, ?)")
      .run(normalizedEmail, displayNameFromEmail(normalizedEmail), createdAt);

    user = {
      id: result.lastInsertRowid,
      email: normalizedEmail,
      name: displayNameFromEmail(normalizedEmail),
      created_at: createdAt,
    };
  }

  ensureUserWorkspace(user.id);
  return user;
}

export function getUserByEmail(email) {
  return (
    getDb()
      .prepare("SELECT id, email, name, password_hash, created_at FROM users WHERE email = ?")
      .get(email.trim().toLowerCase()) ?? null
  );
}

export function createUser(email, passwordHash) {
  const normalizedEmail = email.trim().toLowerCase();
  const createdAt = now();
  const name = displayNameFromEmail(normalizedEmail);
  const result = getDb()
    .prepare("INSERT INTO users (email, name, password_hash, created_at) VALUES (?, ?, ?, ?)")
    .run(normalizedEmail, name, passwordHash, createdAt);

  const user = {
    id: result.lastInsertRowid,
    email: normalizedEmail,
    name,
    created_at: createdAt,
  };

  ensureUserWorkspace(user.id);
  return user;
}

export function setUserPasswordHash(userId, passwordHash) {
  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(passwordHash, userId);
}

export function getUserBySessionToken(token) {
  if (!token) {
    return null;
  }

  return (
    getDb()
      .prepare(
        `
        SELECT users.id, users.email, users.name, users.created_at
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token = ? AND sessions.expires_at > ?
      `,
      )
      .get(token, now()) ?? null
  );
}

export function createSession(userId, token, expiresAt) {
  getDb()
    .prepare("INSERT INTO sessions (user_id, token, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(userId, token, now(), expiresAt);
}

export function deleteSession(token) {
  if (!token) {
    return;
  }

  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function createTask(userId, title) {
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO tasks (user_id, title, source, status, priority, due_label, created_at)
      VALUES (?, ?, 'Manual capture', 'ready', 3, 'Today', ?)
    `,
    )
    .run(userId, title.trim(), now());

  addActivity(userId, "actions", "Task captured", title.trim(), "Manual capture");
  return db.prepare("SELECT id, title, source, status, priority, due_label FROM tasks WHERE id = ?").get(result.lastInsertRowid);
}

export function getProxySettings(userId) {
  const proxy = getDb()
    .prepare(
      `
      SELECT proxy_url, enabled, status, last_checked_at, last_ip, last_message, updated_at
      FROM proxy_settings
      WHERE user_id = ?
    `,
    )
    .get(userId);

  return (
    proxy ?? {
      proxy_url: "",
      enabled: 0,
      status: "unchecked",
      last_checked_at: null,
      last_ip: null,
      last_message: null,
      updated_at: null,
    }
  );
}

export function saveProxySettings(userId, proxyUrl, enabled = true) {
  const updatedAt = now();

  getDb()
    .prepare(
      `
      INSERT INTO proxy_settings (user_id, proxy_url, enabled, status, last_checked_at, last_ip, last_message, updated_at)
      VALUES (?, ?, ?, 'unchecked', NULL, NULL, NULL, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        proxy_url = excluded.proxy_url,
        enabled = excluded.enabled,
        status = 'unchecked',
        last_checked_at = NULL,
        last_ip = NULL,
        last_message = NULL,
        updated_at = excluded.updated_at
    `,
    )
    .run(userId, proxyUrl, enabled ? 1 : 0, updatedAt);

  return getProxySettings(userId);
}

export function updateProxyCheckResult(userId, result) {
  const updatedAt = now();

  getDb()
    .prepare(
      `
      INSERT INTO proxy_settings (user_id, proxy_url, enabled, status, last_checked_at, last_ip, last_message, updated_at)
      VALUES (?, '', 0, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        status = excluded.status,
        last_checked_at = excluded.last_checked_at,
        last_ip = excluded.last_ip,
        last_message = excluded.last_message,
        updated_at = excluded.updated_at
    `,
    )
    .run(userId, result.status, updatedAt, result.ip ?? null, result.message ?? null, updatedAt);

  return getProxySettings(userId);
}

export function getIntegrationCatalog() {
  return integrationCatalog;
}

export function setIntegrationStatus(userId, providerKey, status) {
  const provider = integrationCatalog.find((item) => item.key === providerKey);

  if (!provider) {
    throw new Error("Unknown integration.");
  }

  const updatedAt = now();
  const connectedAt = status === "connected" ? updatedAt : null;

  getDb()
    .prepare(
      `
      INSERT INTO integrations (user_id, provider_key, status, connected_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, provider_key) DO UPDATE SET
        status = excluded.status,
        connected_at = excluded.connected_at,
        updated_at = excluded.updated_at
    `,
    )
    .run(userId, providerKey, status, connectedAt, updatedAt);

  addActivity(
    userId,
    "actions",
    `${status === "connected" ? "Connected" : "Disconnected"} ${provider.name}`,
    status === "connected" ? "Integration is available to Evi in this workspace." : "Integration access was removed from this workspace.",
    provider.name,
  );

  return getWorkspaceData(userId).integrations.find((item) => item.key === providerKey);
}

export function addActivity(userId, type, title, detail, source) {
  getDb()
    .prepare(
      `
      INSERT INTO activities (user_id, type, title, detail, source, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    )
    .run(userId, type, title, detail, source, now());
}

export function createScheduledJob(userId, title) {
  const cleanTitle = title.trim();
  const timestamp = now();
  const nextRunAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
  const result = getDb()
    .prepare(
      `
      INSERT INTO scheduled_jobs (user_id, title, cadence, target, status, next_run_at, created_at)
      VALUES (?, ?, 'Daily', 'Workspace', 'active', ?, ?)
    `,
    )
    .run(userId, cleanTitle, nextRunAt, timestamp);

  addActivity(userId, "cron", "Scheduled job created", cleanTitle, "Cron Jobs");
  return getDb().prepare("SELECT * FROM scheduled_jobs WHERE id = ?").get(result.lastInsertRowid);
}

export function setScheduledJobStatus(userId, jobId, status) {
  const result = getDb()
    .prepare("UPDATE scheduled_jobs SET status = ? WHERE user_id = ? AND id = ?")
    .run(status, userId, jobId);

  if (result.changes === 0) {
    throw new Error("Job not found.");
  }

  const job = getDb().prepare("SELECT * FROM scheduled_jobs WHERE user_id = ? AND id = ?").get(userId, jobId);
  addActivity(userId, "cron", `${status === "active" ? "Resumed" : "Paused"} scheduled job`, job.title, "Cron Jobs");
  return job;
}

export function createAutomation(userId, title) {
  const cleanTitle = title.trim();
  const timestamp = now();
  const result = getDb()
    .prepare(
      `
      INSERT INTO automations (user_id, title, trigger_label, action_label, status, created_at)
      VALUES (?, ?, 'When matching activity appears', 'Ask Evi to draft the next action', 'active', ?)
    `,
    )
    .run(userId, cleanTitle, timestamp);

  addActivity(userId, "actions", "Automation created", cleanTitle, "Auto Jobs");
  return getDb().prepare("SELECT * FROM automations WHERE id = ?").get(result.lastInsertRowid);
}

export function setAutomationStatus(userId, automationId, status) {
  const result = getDb()
    .prepare("UPDATE automations SET status = ? WHERE user_id = ? AND id = ?")
    .run(status, userId, automationId);

  if (result.changes === 0) {
    throw new Error("Automation not found.");
  }

  const automation = getDb().prepare("SELECT * FROM automations WHERE user_id = ? AND id = ?").get(userId, automationId);
  addActivity(userId, "actions", `${status === "active" ? "Resumed" : "Paused"} automation`, automation.title, "Auto Jobs");
  return automation;
}

export function getShellInstall(userId, baseUrl) {
  let token = getDb()
    .prepare("SELECT id, token, token_preview, created_at, rotated_at FROM shell_tokens WHERE user_id = ?")
    .get(userId);

  if (!token) {
    token = rotateShellToken(userId, baseUrl);
  }

  return {
    preview: token.token_preview,
    createdAt: token.created_at,
    rotatedAt: token.rotated_at,
    commands: shellInstallCommands(token.token, baseUrl),
    agents: getShellAgents(userId),
  };
}

export function rotateShellToken(userId, baseUrl) {
  const token = createShellToken();
  const timestamp = now();
  const tokenPreview = token.slice(-10);

  getDb()
    .prepare(
      `
      INSERT INTO shell_tokens (user_id, token, token_hash, token_preview, created_at, rotated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        token = excluded.token,
        token_hash = excluded.token_hash,
        token_preview = excluded.token_preview,
        rotated_at = excluded.rotated_at
    `,
    )
    .run(userId, token, shellTokenHash(token), tokenPreview, timestamp, timestamp);

  addActivity(userId, "actions", "Shell token rotated", `New token ending in ${tokenPreview}`, "Shell");
  return getDb()
    .prepare("SELECT id, token, token_preview, created_at, rotated_at FROM shell_tokens WHERE user_id = ?")
    .get(userId);
}

export function verifyShellToken(token) {
  if (!token || token.length < 32) {
    return null;
  }

  return (
    getDb()
      .prepare(
        `
        SELECT id, user_id, token_preview
        FROM shell_tokens
        WHERE token_hash = ?
      `,
      )
      .get(shellTokenHash(token)) ?? null
  );
}

export function recordShellHeartbeat(token, agent) {
  const shellToken = verifyShellToken(token);

  if (!shellToken) {
    throw new Error("Invalid shell token.");
  }

  const timestamp = now();
  const agentId = String(agent.agentId ?? "").trim() || `${agent.hostname}:${agent.pid}`;

  getDb()
    .prepare(
      `
      INSERT INTO shell_agents (user_id, token_id, agent_id, hostname, platform, node_version, pid, last_seen_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, agent_id) DO UPDATE SET
        hostname = excluded.hostname,
        platform = excluded.platform,
        node_version = excluded.node_version,
        pid = excluded.pid,
        last_seen_at = excluded.last_seen_at
    `,
    )
    .run(
      shellToken.user_id,
      shellToken.id,
      agentId,
      String(agent.hostname ?? "unknown").slice(0, 120),
      String(agent.platform ?? "unknown").slice(0, 80),
      String(agent.nodeVersion ?? "unknown").slice(0, 80),
      String(agent.pid ?? "unknown").slice(0, 40),
      timestamp,
      timestamp,
    );

  return { ok: true, userId: shellToken.user_id, agentId, lastSeenAt: timestamp };
}

export function getShellAgents(userId) {
  return getDb()
    .prepare(
      `
      SELECT agent_id, hostname, platform, node_version, pid, last_seen_at, created_at
      FROM shell_agents
      WHERE user_id = ?
      ORDER BY last_seen_at DESC
      LIMIT 20
    `,
    )
    .all(userId);
}

export function getDashboardData(userId) {
  cleanupDemoData(userId);
  const db = getDb();
  const user = db.prepare("SELECT id, email, name FROM users WHERE id = ?").get(userId);
  const openConversations = db
    .prepare(
      "SELECT COUNT(*) AS total, COALESCE(SUM(unread_count), 0) AS unread FROM conversations WHERE user_id = ? AND status = 'open'",
    )
    .get(userId);
  const activeTasks = db.prepare("SELECT COUNT(*) AS total FROM tasks WHERE user_id = ? AND status != 'done'").get(userId);
  const savedContext = db.prepare("SELECT COUNT(*) AS total FROM memories WHERE user_id = ?").get(userId);
  const priorityTasks = db
    .prepare(
      `
      SELECT id, title, source, status, due_label
      FROM tasks
      WHERE user_id = ? AND status != 'done'
      ORDER BY priority DESC, id DESC
      LIMIT 5
    `,
    )
    .all(userId);
  const memories = db
    .prepare(
      `
      SELECT id, title, detail, source, updated_at
      FROM memories
      WHERE user_id = ?
      ORDER BY id DESC
      LIMIT 4
    `,
    )
    .all(userId);

  return {
    user,
    brief: {
      priorityCount: priorityTasks.length,
      nextSync: "10:30 AM",
    },
    stats: [
      {
        key: "messages",
        label: "Open conversations",
        value: String(openConversations.total),
        detail: `${openConversations.unread} unread messages`,
      },
      {
        key: "tasks",
        label: "Active tasks",
        value: String(activeTasks.total),
        detail: "Ready for review",
      },
      {
        key: "context",
        label: "Saved context",
        value: String(savedContext.total),
        detail: "Stored in local SQLite",
      },
    ],
    priorityTasks,
    memories,
    proxy: getProxySettings(userId),
    ...getWorkspaceData(userId),
  };
}

export function getWorkspaceData(userId) {
  const db = getDb();
  const integrations = db
    .prepare("SELECT provider_key, status, connected_at, updated_at FROM integrations WHERE user_id = ?")
    .all(userId);
  const integrationState = new Map(integrations.map((item) => [item.provider_key, item]));
  const connectedCount = integrations.filter((item) => item.status === "connected").length;
  const jobs = db
    .prepare("SELECT id, title, cadence, target, status, next_run_at, created_at FROM scheduled_jobs WHERE user_id = ? ORDER BY id DESC")
    .all(userId);
  const automations = db
    .prepare("SELECT id, title, trigger_label, action_label, status, created_at FROM automations WHERE user_id = ? ORDER BY id DESC")
    .all(userId);
  const activities = db
    .prepare("SELECT id, type, title, detail, source, created_at FROM activities WHERE user_id = ? ORDER BY id DESC LIMIT 80")
    .all(userId);
  const conversations = db
    .prepare("SELECT id, title, summary, status, unread_count, updated_at FROM conversations WHERE user_id = ? ORDER BY id DESC LIMIT 20")
    .all(userId);

  return {
    integrations: integrationCatalog.map((provider) => ({
      ...provider,
      status: integrationState.get(provider.key)?.status ?? "disconnected",
      connected_at: integrationState.get(provider.key)?.connected_at ?? null,
      isLocal: provider.key === "shell",
    })),
    connectedCount,
    activities,
    jobs,
    automations,
    conversations,
  };
}

function ensureUserWorkspace(userId) {
  cleanupDemoData(userId);
}

function cleanupDemoData(userId) {
  const db = getDb();
  const cleanup = db.transaction(() => {
    db.prepare(
      `
      DELETE FROM conversations
      WHERE user_id = ?
        AND title IN ('Product launch follow-up', 'Customer retention thread', 'Calendar prep', 'Archived research')
    `,
    ).run(userId);
    db.prepare(
      `
      DELETE FROM tasks
      WHERE user_id = ?
        AND title IN (
          'Draft follow-up from yesterday''s product call',
          'Summarize unread customer threads',
          'Prepare notes for the Friday planning session'
        )
    `,
    ).run(userId);
    db.prepare(
      `
      DELETE FROM memories
      WHERE user_id = ?
        AND title IN ('Product launch', 'Customer follow-up', 'Team planning', 'Local prototype')
    `,
    ).run(userId);
    db.prepare(
      `
      DELETE FROM activities
      WHERE user_id = ?
        AND title IN (
          'WhatsApp channel available',
          'Morning brief generated',
          'Workspace context refreshed',
          'Daily check-in scheduled'
        )
    `,
    ).run(userId);
    db.prepare("DELETE FROM scheduled_jobs WHERE user_id = ? AND title = 'Daily workspace check-in'").run(userId);
    db.prepare("DELETE FROM automations WHERE user_id = ? AND title = 'Summarize high-priority messages'").run(userId);
    db.prepare("DELETE FROM integrations WHERE user_id = ? AND provider_key IN ('whatsapp', 'shell')").run(userId);
  });

  cleanup();
}
