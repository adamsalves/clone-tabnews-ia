import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
    databaseUrl: string;
  }
}

// Test port defaults to an uncommon value so a dev server on 3000 never collides.
const port = Number(process.env.TEST_PORT ?? 3100);
const baseUrl = `http://127.0.0.1:${port}`;

let server: ChildProcess | undefined;

function onceExited(child: ChildProcess): Promise<void> {
  return new Promise((resolve) => {
    if (child.exitCode !== null || child.signalCode !== null) {
      resolve();
    } else {
      child.once("exit", () => resolve());
    }
  });
}

// `next start` does not load .env.development (production mode), so the
// global setup loads it and hands the connection string to tests via inject.
function loadDevelopmentEnv(): string {
  const envFile = path.resolve(".env.development");
  if (existsSync(envFile)) {
    // Never overrides variables already present in the environment.
    process.loadEnvFile(envFile);
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not set: copy .env.development.example to .env.development and run `npm run db:up`.",
    );
  }
  return databaseUrl;
}

export async function setup(project: TestProject) {
  project.provide("databaseUrl", loadDevelopmentEnv());
  const nextBin = path.resolve("node_modules/next/dist/bin/next");
  const child = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    {
      // Own process group so teardown can kill the whole tree by PID.
      detached: true,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  server = child;

  let output = "";
  child.stdout?.on("data", (chunk) => {
    output += chunk;
  });
  child.stderr?.on("data", (chunk) => {
    output += chunk;
  });

  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`next start exited before becoming ready:\n${output}`);
    }
    try {
      const response = await fetch(baseUrl, {
        signal: AbortSignal.timeout(1_000),
      });
      if (response.status > 0) {
        project.provide("baseUrl", baseUrl);
        return;
      }
    } catch {
      // Not ready yet: retry until the deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  await teardown();
  throw new Error(
    `Server did not respond at ${baseUrl} within 30s:\n${output}`,
  );
}

export async function teardown() {
  const child = server;
  server = undefined;
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exited = onceExited(child);
  const processGroup = -child.pid!; // Negative PID targets the detached group.

  try {
    process.kill(processGroup, "SIGTERM");
  } catch {
    return; // Already gone.
  }

  await Promise.race([
    exited,
    new Promise((resolve) => setTimeout(resolve, 3_000)),
  ]);

  if (child.exitCode === null && child.signalCode === null) {
    try {
      process.kill(processGroup, "SIGKILL");
    } catch {
      // Already gone.
    }
  }
  await exited;
}
