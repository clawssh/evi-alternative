import Database from "better-sqlite3";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "evi-local.sqlite");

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
  `);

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

export function getDashboardData(userId) {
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
  };
}

function ensureUserWorkspace(userId) {
  const db = getDb();
  const existing = db.prepare("SELECT COUNT(*) AS total FROM tasks WHERE user_id = ?").get(userId);

  if (existing.total > 0) {
    return;
  }

  const seed = db.transaction(() => {
    const timestamp = now();
    const insertConversation = db.prepare(
      `
      INSERT INTO conversations (user_id, title, summary, status, unread_count, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    );
    const insertTask = db.prepare(
      `
      INSERT INTO tasks (user_id, title, source, status, priority, due_label, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    );
    const insertMemory = db.prepare(
      `
      INSERT INTO memories (user_id, title, detail, source, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `,
    );

    [
      ["Product launch follow-up", "Maya asked for a concise status update and client-ready dates.", "open", 6],
      ["Customer retention thread", "Three customers mentioned onboarding friction around saved context.", "open", 4],
      ["Calendar prep", "Friday planning has two unresolved agenda items from the last sync.", "open", 2],
      ["Archived research", "Earlier notes on assistant UX patterns are stored for reference.", "archived", 0],
    ].forEach((conversation) => insertConversation.run(userId, ...conversation, timestamp));

    [
      ["Draft follow-up from yesterday's product call", "Email", "ready", 5, "Today"],
      ["Summarize unread customer threads", "Inbox", "ready", 4, "Today"],
      ["Prepare notes for the Friday planning session", "Calendar", "ready", 3, "Tomorrow"],
    ].forEach((task) => insertTask.run(userId, ...task, timestamp));

    [
      ["Product launch", "Launch positioning should stay direct, practical, and assistant-first.", "Workspace notes"],
      ["Customer follow-up", "Customers want persistent context without a noisy chatbot interface.", "Inbox"],
      ["Team planning", "Keep weekly planning focused on shipping the assistant workspace foundation.", "Calendar"],
      ["Local prototype", "This temporary build uses SQLite at data/evi-local.sqlite.", "System"],
    ].forEach((memory) => insertMemory.run(userId, ...memory, timestamp));
  });

  seed();
}
