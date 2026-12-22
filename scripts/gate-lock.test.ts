// @vitest-environment node
//
// The lock is keyed to a repo's git directory, so each test makes its own repo
// and never touches the lock that a real gate holds on this machine.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { GateLockTimeout, LOCK_LIMIT_MS, acquireGateLock, lockPathFor } from "./gate-lock.mjs";

// A git hook sets GIT_DIR, which would point every git call here at the REAL
// repo, and so at the lock that the push itself holds.
for (const name of Object.keys(process.env)) if (name.startsWith("GIT_")) delete process.env[name];

let repo = "";
let lockDir = "";
const heldBy = (pid: number) => {
  mkdirSync(lockDir);
  writeFileSync(join(lockDir, "meta.json"), JSON.stringify({ pid, step: "test", startedAt: "2026-12-21T00:00:00Z" }));
};
/** A pid that has ended. */
const deadPid = () => Number(execFileSync(process.execPath, ["-e", "console.log(process.pid)"], { encoding: "utf8" }));

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), "gate-lock-test-"));
  execFileSync("git", ["init", "-q", repo]);
  lockDir = lockPathFor(repo);
});
afterEach(() => {
  rmSync(lockDir, { recursive: true, force: true });
  rmSync(repo, { recursive: true, force: true });
});

describe("acquireGateLock's limit", () => {
  it("gives up after the limit, names the holder, and leaves its lock", async () => {
    heldBy(process.pid);
    const err = await acquireGateLock(repo, { limitMs: 50 }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(GateLockTimeout);
    expect((err as Error).message).toContain(`pid ${process.pid} (test, since 2026-12-21`);
    expect(JSON.parse(readFileSync(join(lockDir, "meta.json"), "utf8")).pid).toBe(process.pid);
  });

  it("gives up on a lock with no meta.json too, and says where it is", async () => {
    mkdirSync(lockDir);
    const err = await acquireGateLock(repo, { limitMs: 50 }).catch((e: unknown) => e);
    expect((err as Error).message).toContain(lockDir);
    expect(existsSync(lockDir)).toBe(true);
  });

  it("takes over the lock of a process that has ended, whatever the limit", async () => {
    heldBy(deadPid());
    const lock = await acquireGateLock(repo, { limitMs: 0 });
    expect(JSON.parse(readFileSync(join(lockDir, "meta.json"), "utf8")).pid).toBe(process.pid);
    lock.release();
    expect(existsSync(lockDir)).toBe(false);
  });

  it("a staging push waits one minute, and every other gate ten", () => {
    expect(LOCK_LIMIT_MS).toEqual({ staging: 60_000, other: 600_000 });
  });
});
