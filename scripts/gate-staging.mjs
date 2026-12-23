// ============================================
// gate-staging — how gate.mjs runs the staging push tier, and its receipt.
//
// The tier is the `staging` stages in gate-stages.mjs: the two typechecks and
// the affected tests. Two things make it fast (measured 2026-12-21, 8 cores;
// the two typechecks in sequence took 27 s):
//
//   • the typechecks and the tests run at the same time;
//   • each typecheck is incremental. `tsc` keeps its state in this checkout's
//     node_modules/.cache, so the first run is slow and each later run checks
//     only what the change reaches. The verdict is the same as a full run.
//
// Output is held until a part ends, so parts never mix.
//
// THE RECEIPT. `npm run push:staging` runs this tier before `git push`, because
// GitHub drops a connection that stays idle while a hook runs. A pass on a clean
// tree writes { commit, base } to this worktree's git directory. The hook
// accepts it only for that commit on top of that staging commit
// (receiptCovers in gate-stages.mjs). Any other push runs the tier in the hook.
// ============================================
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { planTests, stagingBase } from "./affected-tests.mjs";
import { commandLine } from "./gate-stages.mjs";

const git = (root, args) => {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
};

/** Runs a command and resolves to { label, status, seconds }, its output printed in one piece. */
function runHeld(root, [cmd, ...args], label) {
  const started = Date.now();
  return new Promise((done) => {
    const chunks = [];
    const child = spawn(cmd, args, { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
    child.stdout.on("data", (d) => chunks.push(d));
    child.stderr.on("data", (d) => chunks.push(d));
    const finish = (status) => {
      const seconds = (Date.now() - started) / 1000;
      process.stdout.write(Buffer.concat(chunks));
      console.log(`${status === 0 ? "✓" : "✗"} ${label} — ${seconds.toFixed(1)}s`);
      done({ label, status, seconds });
    };
    child.on("error", (err) => {
      chunks.push(Buffer.from(`${err.message}\n`));
      finish(1);
    });
    child.on("close", (code) => finish(code ?? 1));
  });
}

/** A typecheck command with its incremental state file. Pure. */
export const incremental = (command, stateFile) => [
  ...command,
  ...(command[0] === "npm" ? ["--"] : []),
  "--incremental",
  "--tsBuildInfoFile",
  stateFile,
];

function typecheckJobs(root, stage) {
  const cache = join(root, "node_modules", ".cache", "sui-gate");
  mkdirSync(cache, { recursive: true });
  return stage.commands.map((command, i) =>
    runHeld(root, incremental(command, join(cache, `typecheck-${i}.tsbuildinfo`)), commandLine(command)),
  );
}

function testJob(root, base) {
  const plan = planTests({ root, base: stagingBase(root, base) ?? undefined, tier: "staging" });
  console.log(`  ${plan.mode === "full" ? "FULL suite" : "affected tests"} — ${plan.reason}`);
  if (plan.mode === "affected" && plan.files.length === 0) {
    return Promise.resolve({ label: "tests", status: 0, seconds: 0 });
  }
  const files = plan.mode === "full" ? [] : plan.files;
  return runHeld(root, ["npx", "vitest", "run", ...files], "tests");
}

/** One stage's result from its parts: it passes when each part passes. Pure. */
export function stageResult({ stage, mode }, parts) {
  const failed = parts.filter((p) => p.status !== 0);
  const times = parts.map((p) => `${p.label} ${p.seconds.toFixed(1)}s`).join(", ");
  return failed.length === 0
    ? { stage, mode, state: "passed", note: `${mode === "affected" ? "affected tests only; " : ""}${times}` }
    : { stage, mode, state: "FAILED", note: `${failed.map((p) => p.label).join(", ")} failed` };
}

/** Runs the tier's stages at the same time. Returns gate.mjs result rows and an exit status. */
export async function runStagingStages({ root, plan, base }) {
  console.log("\n▶ staging push checks — typechecks and affected tests, at the same time");
  // The typechecks start first: planning the tests blocks this process.
  const byName = { typecheck: (p) => typecheckJobs(root, p.stage), test: () => [testJob(root, base)] };
  const running = plan.filter((p) => p.action === "run");
  const unknown = running.filter((p) => !(p.stage.name in byName));
  if (unknown.length > 0) {
    throw new Error(`gate-staging has no runner for: ${unknown.map((p) => p.stage.name).join(", ")}`);
  }
  const parts = new Map(
    [...running]
      .sort((a, b) => (a.stage.name === "test") - (b.stage.name === "test"))
      .map((p) => [p.stage.name, byName[p.stage.name](p)]),
  );
  const results = await Promise.all(
    plan.map(async (p) =>
      p.action === "run"
        ? stageResult(p, await Promise.all(parts.get(p.stage.name)))
        : { stage: p.stage, mode: p.mode, state: "skipped", note: p.why },
    ),
  );
  return { results, status: results.some((r) => r.state === "FAILED") ? 1 : 0 };
}

const receiptPath = (root) => {
  const path = git(root, ["rev-parse", "--git-path", "sui-staging-receipt.json"]);
  return path === null ? null : resolve(root, path);
};

export function readReceipt(root) {
  try {
    return JSON.parse(readFileSync(receiptPath(root), "utf8"));
  } catch {
    return null;
  }
}

/** HEAD's sha when the tree is clean, else null: a dirty tree is not a commit. */
export const cleanCommit = (root) =>
  git(root, ["status", "--porcelain"]) === "" ? git(root, ["rev-parse", "HEAD"]) : null;

/**
 * Writes the receipt for the commit the run started on, and returns a line that
 * says so. A tree that was dirty, or that moved during the run, gets none.
 */
export function writeReceipt(root, commit, base) {
  if (!base) return "no receipt: --base is missing";
  if (commit === null || cleanCommit(root) !== commit) {
    return "no receipt: the tree had uncommitted changes, or HEAD moved during the run";
  }
  writeFileSync(receiptPath(root), `${JSON.stringify({ commit, base })}\n`);
  return `receipt: ${commit.slice(0, 8)} on staging ${base.slice(0, 8)}`;
}
