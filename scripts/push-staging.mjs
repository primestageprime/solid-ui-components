#!/usr/bin/env node
// ============================================
// push-staging — put this branch's commits on the shared `staging` branch.
//
//   npm run push:staging
//
// It fetches, rebases the current commits onto origin/staging, runs the staging
// push tier (gate.mjs --staging-check), then pushes HEAD to staging. The checks
// run BEFORE `git push` opens its connection, because GitHub drops a connection
// that stays idle while a hook runs. The hook then accepts the receipt.
//
// Other threads push to `staging` too. When it moves during the checks, the push
// is refused, and this starts again on the new commit, up to 3 more times.
//
// It never forces, and it never pushes a tree that it did not check. A rebase
// conflict stops it: the rebase is undone, and the files are named.
// See docs/staging-flow.md.
// ============================================
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const RETRIES = 3;
const REMOTE_BRANCH = "origin/staging";

const failed = (message) => ({ ok: false, message });

/** One attempt: fetch, rebase, check, push. `moved` is true when it is worth another. */
function attempt({ git, check, log }) {
  const fetch = git(["fetch", "origin", "+refs/heads/staging:refs/remotes/origin/staging"]);
  if (fetch.status !== 0) return failed(`could not fetch staging:\n${fetch.out}`);
  const base = git(["rev-parse", REMOTE_BRANCH]).out;

  const rebase = git(["rebase", REMOTE_BRANCH]);
  if (rebase.status !== 0) {
    const files = git(["diff", "--name-only", "--diff-filter=U"]).out;
    git(["rebase", "--abort"]);
    return failed(
      files
        ? `your commits conflict with staging in:\n${files.replace(/^/gm, "  ")}\nThe rebase is undone. Run \`git rebase ${REMOTE_BRANCH}\`, fix these files, then push again.`
        : `the rebase onto staging failed and is undone:\n${rebase.out}`,
    );
  }
  const head = git(["rev-parse", "HEAD"]).out;
  if (head === base) return { ok: true, message: "nothing to push: staging already has every commit here" };

  log(`checking ${git(["rev-list", "--count", `${base}..HEAD`]).out} commit(s) on staging ${base.slice(0, 8)}`);
  if (check(base) !== 0) return failed("a check failed, so nothing was pushed");

  const push = git(["push", "origin", `${head}:refs/heads/staging`]);
  if (push.status === 0) return { ok: true, message: `staging is now ${head.slice(0, 8)}` };
  const remote = git(["ls-remote", "origin", "refs/heads/staging"]);
  const remoteSha = remote.out.split(/\s/)[0];
  if (remote.status === 0 && remoteSha === head) return { ok: true, message: `staging is now ${head.slice(0, 8)}` };
  const moved = remote.status === 0 && remoteSha !== base;
  return { ...failed(`the push was refused:\n${push.out}`), moved };
}

/** The whole push. `git` returns { status, out }, `check(base)` an exit status. */
export function pushStaging({ git, check, log }) {
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]).out;
  if (branch === "main" || branch === "master") {
    return failed(`you are on ${branch}. Work on a branch: this command rebases the current one.`);
  }
  if (git(["status", "--porcelain"]).out !== "") {
    return failed("the tree has uncommitted changes. Commit them first, one commit per change.");
  }
  const run = (left) => {
    const result = attempt({ git, check, log });
    if (result.ok || !result.moved) return result;
    if (left === 0) return failed(`staging moved during each of ${RETRIES + 1} attempts. Run this again.`);
    log(`staging moved during the checks; starting again (${left} more)`);
    return run(left - 1);
  };
  return run(RETRIES);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const git = (args) => {
    const r = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    // A failed command's reason can be on either stream.
    return { status: r.status ?? 1, out: (r.status === 0 ? r.stdout : `${r.stdout}${r.stderr}`).trim() };
  };
  // The constraints check (4 s) runs only when the push touches the
  // constraints; a push touching any other prototype file runs only the dates
  // scan (well under a second). Every other push gains no time (Adlai,
  // 2026-12-23).
  const touches = (base, path) => git(["diff", "--name-only", `${base}...HEAD`, "--", path]).out !== "";
  const run = (script) => spawnSync(process.execPath, [script], { cwd: root, stdio: "inherit" }).status ?? 1;
  const constraints = (base) =>
    (touches(base, "prototypes/page-kit/constraints/") ? run("prototypes/page-kit/constraints/check.mjs") : 0) ||
    (touches(base, "prototypes/") ? run("prototypes/page-kit/datesCheck.mjs") : 0);
  const check = (base) =>
    constraints(base) ||
    (spawnSync(process.execPath, ["scripts/gate.mjs", "--staging-check", "--base", base], { cwd: root, stdio: "inherit" }).status ?? 1);
  const result = pushStaging({ git, check, log: (line) => console.log(`push:staging: ${line}`) });
  (result.ok ? console.log : console.error)(`${result.ok ? "✓" : "✗"} push:staging: ${result.message}`);
  process.exit(result.ok ? 0 : 1);
}
