// @vitest-environment node
//
// Runs against real git: a bare "origin", this thread's clone, and another
// thread's clone that pushes at a bad moment.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { RETRIES, pushStaging } from "./push-staging.mjs";

// A git hook sets GIT_DIR, which would point every git call here at the real repo.
for (const name of Object.keys(process.env)) if (name.startsWith("GIT_")) delete process.env[name];

let dir = "";
const at = (name: string) => join(dir, name);
const git = (clone: string, ...args: string[]) =>
  execFileSync("git", ["-C", at(clone), "-c", "user.name=t", "-c", "user.email=t@t", ...args], { encoding: "utf8", stdio: "pipe" }).trim();
const commit = (clone: string, file: string, text: string) => {
  writeFileSync(join(at(clone), file), text);
  git(clone, "add", "-A");
  git(clone, "commit", "-qm", `${file}: ${text}`);
};
const otherPushes = (file: string, text: string) => {
  git("other", "pull", "-q", "--rebase", "origin", "staging");
  commit("other", file, text);
  git("other", "push", "-q", "origin", "HEAD:staging");
};
const run = (check: (base: string) => number = () => 0) => {
  const bases: string[] = [];
  const result = pushStaging({
    git: (args: string[]) => {
      const r = spawnSync("git", ["-C", at("mine"), "-c", "user.name=t", "-c", "user.email=t@t", ...args], { encoding: "utf8" });
      return { status: r.status ?? 1, out: `${r.stdout}${r.status === 0 ? "" : r.stderr}`.trim() };
    },
    check: (base: string) => {
      bases.push(base);
      return check(base);
    },
    log: () => {},
  });
  return { ...result, checks: bases.length };
};
const stagingLog = () => git("origin.git", "log", "--format=%s", "staging").split("\n");

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "push-staging-test-"));
  execFileSync("git", ["init", "-q", "--bare", "-b", "staging", at("origin.git")]);
  execFileSync("git", ["clone", "-q", at("origin.git"), at("other")], { stdio: "pipe" });
  commit("other", "a.txt", "one");
  git("other", "push", "-q", "origin", "HEAD:staging");
  execFileSync("git", ["clone", "-q", at("origin.git"), at("mine")]);
  git("mine", "checkout", "-qb", "work");
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("pushStaging", () => {
  it("rebases onto staging, checks once, and pushes", () => {
    commit("mine", "b.txt", "mine");
    otherPushes("c.txt", "other");
    expect(run()).toMatchObject({ ok: true, checks: 1 });
    expect(stagingLog()).toEqual(["b.txt: mine", "c.txt: other", "a.txt: one"]);
  });

  it("refuses uncommitted changes, and the main branch", () => {
    writeFileSync(join(at("mine"), "b.txt"), "x");
    expect(run()).toMatchObject({ ok: false, checks: 0, message: expect.stringContaining("uncommitted") });
    rmSync(join(at("mine"), "b.txt"));
    git("mine", "checkout", "-qb", "main");
    expect(run()).toMatchObject({ ok: false, checks: 0, message: expect.stringContaining("on main") });
  });

  it("pushes nothing when a check fails, or when there is nothing new", () => {
    expect(run()).toMatchObject({ ok: true, checks: 0 });
    commit("mine", "b.txt", "mine");
    expect(run(() => 1)).toMatchObject({ ok: false, checks: 1 });
    expect(stagingLog()).toEqual(["a.txt: one"]);
  });

  it("starts again when staging moves during the checks, and checks the new base", () => {
    commit("mine", "b.txt", "mine");
    const pending = ["race"];
    const result = run(() => {
      for (const text of pending.splice(0)) otherPushes("c.txt", text);
      return 0;
    });
    expect(result).toMatchObject({ ok: true, checks: 2 });
    expect(stagingLog()).toEqual(["b.txt: mine", "c.txt: race", "a.txt: one"]);
  });

  // RETRIES + 1 rounds of real git: about 6 s inside the full suite, over the 5 s default.
  it("stops after its retries, and never forces", { timeout: 30_000 }, () => {
    commit("mine", "b.txt", "mine");
    const seen: number[] = [];
    const result = run(() => {
      seen.push(seen.length);
      otherPushes("c.txt", `race ${seen.length}`);
      return 0;
    });
    expect(result).toMatchObject({ ok: false, checks: RETRIES + 1 });
    expect(stagingLog()).not.toContain("b.txt: mine");
    expect(stagingLog()).toContain("c.txt: race 1");
  }, 30_000); // RETRIES+1 rounds of real git: about 6 s

  it("does not retry a push that the remote refuses for another reason", () => {
    commit("mine", "b.txt", "mine");
    writeFileSync(join(at("origin.git"), "hooks", "pre-receive"), "#!/bin/sh\necho no thanks\nexit 1\n", { mode: 0o755 });
    expect(run()).toMatchObject({ ok: false, checks: 1, message: expect.stringContaining("no thanks") });
  });

  it("names the files of a conflict and undoes the rebase", () => {
    commit("mine", "a.txt", "mine");
    const before = git("mine", "rev-parse", "HEAD");
    otherPushes("a.txt", "other");
    expect(run()).toMatchObject({ ok: false, checks: 0, message: expect.stringContaining("  a.txt") });
    expect(git("mine", "rev-parse", "HEAD")).toBe(before);
    expect(git("mine", "status", "--porcelain")).toBe("");
  });
});
