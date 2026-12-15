import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth.js";
import { addActivity } from "@/lib/db.js";

export const runtime = "nodejs";

const execFileAsync = promisify(execFile);

const blockedPatterns = [
  /\bremove-item\b/i,
  /\brm\b/i,
  /\bdel\b/i,
  /\brmdir\b/i,
  /\bformat\b/i,
  /\bdiskpart\b/i,
  /\bshutdown\b/i,
  /\brestart-computer\b/i,
  /\bstop-computer\b/i,
  /\bbcdedit\b/i,
  /\breg\s+delete\b/i,
  /\bgit\s+reset\s+--hard\b/i,
  /\bgit\s+clean\b/i,
];

function validateCommand(command) {
  if (command.length < 1) {
    throw new Error("Enter a command first.");
  }

  if (command.length > 500) {
    throw new Error("Command is too long.");
  }

  if (blockedPatterns.some((pattern) => pattern.test(command))) {
    throw new Error("That command is blocked because it can delete files, alter system state, or shut down the machine.");
  }
}

export async function POST(request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const command = String(body.command ?? "").trim();

  try {
    validateCommand(command);

    const result = await execFileAsync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", command], {
      cwd: process.cwd(),
      timeout: 15000,
      maxBuffer: 1024 * 1024,
      windowsHide: true,
    });

    addActivity(user.id, "actions", "Shell command ran", command, "Shell");

    return NextResponse.json({
      command,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: 0,
    });
  } catch (error) {
    const stdout = error.stdout ? String(error.stdout) : "";
    const stderr = error.stderr ? String(error.stderr) : "";
    const message = error.message ?? "Command failed.";

    if (!blockedPatterns.some((pattern) => pattern.test(command))) {
      addActivity(user.id, "actions", "Shell command failed", command, "Shell");
    }

    return NextResponse.json(
      {
        command,
        stdout,
        stderr: stderr || message,
        exitCode: Number.isFinite(error.code) ? error.code : 1,
        error: message,
      },
      { status: 400 },
    );
  }
}
