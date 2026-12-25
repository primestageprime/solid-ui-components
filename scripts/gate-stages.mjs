// ============================================
// gate-stages — THE one list of gate stages.
//
// Every check that can turn a push or a PR red is a stage here. Three readers:
//
//   • scripts/gate.mjs       runs the stages (`npm run gate`)
//   • githooks/pre-push      calls `gate.mjs --pre-push`, i.e. the same list in
//                            its fast tier; the hook holds no check of its own
//   • .github/workflows/ci.yml   runs the same COMMANDS, one job per stage
//                            group; scripts/gate-stages.test.ts fails the suite
//                            if ci.yml has a `run:` line no stage carries
//
// So: a green `npm run gate` means the hook will pass and CI's checks will
// pass. To add a check, add a stage HERE (and its `run:` line to ci.yml if CI
// should enforce it). Never add a check to the hook or to ci.yml alone; that
// is how `npm run catalog -- --check` lived in the hook and in CI but not in
// the gate, and a "gate green" push was refused on a stale catalog.json
// (2026-11-12, thorcasting #4471 / #4472).
//
// Stage fields:
//   name      the `--only` name and the summary row
//   ciJob     the ci.yml job that runs these commands, or null (local only)
//   commands  [cmd, ...args] lists, run in order, stopping at the first failure;
//             joined with spaces they are ci.yml's `run:` lines verbatim
//   fast      runs under `--fast`?
//   prePush   runs under `--pre-push`?  true | false | "affected" (tests only:
//             the stage runs, narrowed to the tests that reach the diff)
//   staging   runs in the staging push tier?  true | "affected" | absent (no)
//   isolate   run inside a throwaway detached worktree (the steps that build)
//   warnOnly  a failure is reported and listed, but never fails the gate
//   remedy    printed under a failure: the command that fixes it
//   skipWhy   why a tier leaves the stage out, for the summary
//
// This module is pure (no fs, no child processes) so the list and the tier
// plan are unit-tested without running anything.
// ============================================

export const STAGES = [
  {
    name: "test",
    ciJob: "test",
    commands: [["npm", "test"]],
    fast: true,
    prePush: "affected",
    staging: "affected",
  },
  {
    // Split out of `test` on 2026-12-02. Coverage is the only thing that can
    // measure `componentsNeverExecuted`, and it is also the whole reason the
    // `test` job was the slowest in the file — 84-102s plain against 151s with
    // it. So it runs on `main`, not on the path a pull request waits on.
    // ci.yml guards both commands with `github.ref == 'refs/heads/main'`.
    //
    // Same ciJob as `test`: it is the same job, later steps.
    name: "coverage",
    ciJob: "test",
    commands: [
      ["npm", "run", "test:coverage"],
      ["npm", "run", "execution-coverage"],
    ],
    fast: false,
    prePush: false,
    skipWhy: "runs on `main`; the pull-request gate runs the plain suite",
  },
  {
    name: "lint",
    ciJob: "lint",
    // `lint:ci`, NOT plain `lint` (warning-tolerant) — see gate.mjs's header.
    commands: [["npm", "run", "lint:ci"]],
    fast: true,
    prePush: true,
  },
  {
    name: "typecheck",
    ciJob: "typecheck",
    commands: [
      ["npx", "tsc", "--noEmit"],
      ["npm", "run", "typecheck:dev"],
    ],
    fast: true,
    prePush: true,
    staging: true,
  },
  {
    name: "health",
    ciJob: "health",
    commands: [["npm", "run", "health"]],
    fast: true,
    // RUNS ON PUSH (2026-12-02). It was prePush:false with skipWhy "needs a
    // full coverage run" — measured false: health.mjs imports the static
    // analysers (showcase-coverage, render-coverage, doc-coverage) and reads no
    // coverage artefact, so a full run is 6.3s on 8 cores. The cost of leaving
    // it to the PR gate was 13 of the 43 CI failures between 2026-09-30 and
    // 2026-12-02, second only to a stale catalog. gate.mjs routes the push tier
    // to healthStepPrePush, which auto-commits a baseline the push only failed
    // to lock in and still blocks a real regression.
    prePush: true,
  },
  {
    name: "build",
    ciJob: "build",
    commands: [["npm", "run", "build"]],
    fast: false,
    prePush: false,
    isolate: true,
    skipWhy: "full build; runs at the PR gate",
  },
  {
    name: "bundle-budget",
    ciJob: "bundle-budget",
    // Also builds (scripts/bundle-budget.mjs calls `npm run build` itself).
    commands: [["npm", "run", "bundle-budget"]],
    fast: false,
    prePush: false,
    isolate: true,
    skipWhy: "full build; runs at the PR gate",
  },
  {
    name: "usage-manifest",
    // Local only; CI has no consumer checkouts to scan.
    //
    // WARNS, never blocks (2026-08-05, dside sui 12565). It blocked until it
    // had refused four consecutive unrelated pushes, all of which went through
    // with --no-verify; a gate that trains you to bypass it is worse than no
    // gate. Two reasons it cannot block in this shape:
    //
    //   1. It compares against consumer WORKING COPIES on whoever's machine is
    //      pushing — unpinned, possibly mid-feature, possibly on another
    //      branch. The last block was five line numbers moving in
    //      thorcasting-ui because somebody added three lines above an import.
    //      Nothing about SUI changed. And the printed remedy ("regenerate and
    //      commit") would have committed a snapshot of another developer's
    //      working tree into this repo.
    //   2. It is silent on the change it exists to catch. --check compares the
    //      committed manifest against a fresh consumer scan; deleting a SUI
    //      export changes NEITHER side, because the manifest records
    //      consumers' imports and not SUI's exports. Delete something
    //      thorcasting-ui imports and this check passes.
    //
    // The gate worth having asks "does any repo that tracks main unpinned
    // import a name this push no longer exports?" and needs SUI's own export
    // surface, which the tool does not compute yet (dside sui 12565). Until
    // then the manifest is a REPORT. Do not trust the committed copy without
    // regenerating.
    ciJob: null,
    commands: [["node", "scripts/usage-manifest.mjs", "--check"]],
    fast: true,
    prePush: true,
    warnOnly: true,
    remedy: [
      "docs/usage-manifest.json is stale — NOT blocking.",
      "",
      "Consumer imports drifted since the manifest was generated (differences",
      "listed above). Usually this is another repo's working copy moving, and",
      "has nothing to do with your change. Regenerate when you actually need",
      "the survey — above all before deleting or renaming an export:",
      "",
      "  npm run usage-manifest",
      "",
      "This check does NOT verify that your change keeps consumers compiling.",
      "See dside sui 12565.",
    ],
  },
];

/** A stage command as ci.yml writes it: `npm run catalog -- --check`. */
export const commandLine = (command) => command.join(" ");

// ── profiles — compositions of stages ───────────────────────────────────
//
// A profile is a named composition of the stages above (Peter, 2026-11-12,
// thorcasting #4473: "make sure they're compositional. If I put us in to rush
// mode ... we need to be able to run the minimal things and defer running
// tests until later").
//
//   quality  every stage, in full. What CI runs. The only profile whose green
//            means "the pre-push hook will pass and CI's checks will pass".
//   speed    the minimal set: exactly the push tier (each stage's `prePush`
//            field — one definition, two names). The stages it leaves out,
//            and the full test suite it narrowed to affected tests, are
//            DEFERRED: owed, recorded in the machine-wide `workmode` ledger,
//            and run later by `workmode cleanup` one stage at a time
//            (`gate.mjs --stage <name>`).
//
// `npm run gate` with no flag takes its profile from `workmode --json`
// (speed while Peter is engaged, quality when he asks or goes idle), and
// falls back to quality whenever workmode cannot say. `--pre-push` never
// reads workmode and is never weakened by a profile.
export const PROFILES = {
  quality: "every stage, in full (what CI runs)",
  speed: "the push tier now; the rest is deferred to the workmode ledger",
};

/**
 * Which profile a run uses, and why. Pure: `workmode` is the already-parsed
 * result of `workmode --json` ({ mode, reason }) or null when the tool is
 * missing, failed or printed something unparsable.
 *
 * Returns { profile: "speed" | "quality" | null, source, error? }.
 * `profile: null` means a legacy tier or explicit stage list is in charge
 * (`--pre-push`, `--fast`, `--only` / `--stage`) and no profile applies.
 */
export function resolveProfile({ flag = null, fast = false, prePush = false, only = null, workmode = null } = {}) {
  if (flag !== null) {
    if (!(flag in PROFILES)) {
      return { profile: null, error: `--profile must be one of: ${Object.keys(PROFILES).join(", ")}` };
    }
    if (prePush || fast) {
      return {
        profile: null,
        error: `--profile cannot be combined with ${prePush ? "--pre-push" : "--fast"}: the push tier is fixed and never takes a profile`,
      };
    }
    return { profile: flag, source: "--profile" };
  }
  if (prePush || fast || only) return { profile: null, source: "tier flag" };
  if (workmode && (workmode.mode === "speed" || workmode.mode === "quality")) {
    return {
      profile: workmode.mode,
      source: `workmode: ${workmode.reason ?? "no reason given"}`,
    };
  }
  return { profile: "quality", source: "default (workmode not available)" };
}

/** Why the staging tier leaves a stage out, where the release PR does not run it. */
const STAGING_SKIP_WHY = {
  coverage: "runs on `main`",
  "usage-manifest": "a local report that never blocks",
};

/**
 * Which stages a run executes. Returns one row per stage, in STAGES order —
 * skipped stages are IN the list, so a summary built from it can never imply a
 * stage ran when it did not.
 *
 *   action:   "run" | "skip"
 *   mode:     "affected" when the test stage is narrowed (push tier / speed
 *             profile), else "full"
 *   why:      for a skip, the reason
 *   deferred: true for a stage the speed profile leaves for later
 *
 * `pushTier: "staging"` (see `pushTierFor`) narrows `prePush` to the stages with
 * a `staging` field.
 *
 * `only` (`--only` / `--stage`) wins over everything and runs the named stages
 * in FULL unless `prePush` is also set. Throws on an unknown name.
 */
export function planStages({ fast = false, prePush = false, only = null, profile = null, pushTier = "push" } = {}) {
  if (only) {
    const known = new Set(STAGES.map((s) => s.name));
    const unknown = only.filter((n) => !known.has(n));
    if (unknown.length > 0) {
      const err = new Error(`unknown stage(s): ${unknown.join(", ")}`);
      err.known = [...known];
      throw err;
    }
  }
  const speed = !only && !prePush && !fast && profile === "speed";
  const narrowed = prePush || speed;
  const tier = prePush ? "--pre-push" : fast ? "--fast" : null;
  return STAGES.map((stage) => {
    const mode = narrowed && stage.prePush === "affected" ? "affected" : "full";
    if (only) {
      return only.includes(stage.name)
        ? { stage, action: "run", mode }
        : { stage, action: "skip", mode, why: "not named by --stage" };
    }
    if (speed) {
      return stage.prePush !== false
        ? { stage, action: "run", mode }
        : { stage, action: "skip", mode, deferred: true, why: `speed profile: ${stage.skipWhy ?? "left for later"}` };
    }
    if (prePush && pushTier === "staging") {
      return stage.staging
        ? { stage, action: "run", mode }
        : { stage, action: "skip", mode, why: `staging push: ${STAGING_SKIP_WHY[stage.name] ?? "runs on the release pull request"}` };
    }
    const inTier = prePush ? stage.prePush !== false : fast ? stage.fast : true;
    return inTier
      ? { stage, action: "run", mode }
      : { stage, action: "skip", mode, why: `${tier}: ${stage.skipWhy ?? "not in this tier"}` };
  });
}

/**
 * What a finished run owes the workmode ledger. Pure.
 *
 *   settle: stages that ran in FULL and passed — a pass receipt for HEAD.
 *           Never the affected-only test run, never a warned stage.
 *   defer:  only for a speed-profile run that PASSED: the stages it left out,
 *           plus any stage it narrowed (the full test suite).
 *
 * `results` rows: { stage, state: "passed"|"warned"|"FAILED"|"skipped"|"deferred"|"not run", mode }.
 */
export function ledgerCalls(results, { profile = null, passed = true } = {}) {
  const settle = results
    .filter((r) => r.state === "passed" && r.mode === "full")
    .map((r) => r.stage.name);
  const defer =
    profile === "speed" && passed
      ? results
          .filter((r) => r.state === "deferred" || (r.state === "passed" && r.mode === "affected"))
          .map((r) => r.stage.name)
      : [];
  return { settle, defer };
}

// ── a push that updates main needs a QUALITY receipt ────────────────────
//
// Peter, 2026-11-12 (thorcasting #4473, Decision #6595): "Pushing to main
// always runs the full set." The pre-push hook cannot run the full set itself
// (the builds outlive GitHub's SSH idle timeout), so the push tier instead
// asks the workmode ledger whether every blocking stage has a clean pass
// receipt at the exact commit being pushed:
//
//   workmode passed --for-main-push --stages <receiptStages()> --commit <sha>
//
// A quality gate run on a clean tree writes those receipts, so the rule in
// practice is: run `npm run gate -- --profile quality` on the commit, then
// push it. Other branches are not checked. Any staging exemption lives in
// workmode's config, never here.

/** The stages a main push needs receipts for: every stage that can block. */
export const receiptStages = () => STAGES.filter((s) => !s.warnOnly).map((s) => s.name);

const PROTECTED_REFS = new Set(["refs/heads/main", "refs/heads/master"]);

const isZeroSha = (sha) => /^0+$/.test(sha);

/**
 * The refs a push updates, from the pre-push hook's stdin
 * (`<local ref> <local sha> <remote ref> <remote sha>` per line). Deletes
 * (local sha all zeros) are left out. `remoteSha` is null for a new ref. Pure.
 */
export function pushedRefs(stdinText) {
  return (stdinText ?? "")
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .filter(([, localSha, remoteRef]) => remoteRef && !isZeroSha(localSha))
    .map(([localRef, sha, remoteRef, remoteSha]) => ({
      localRef,
      sha,
      remoteRef,
      remoteSha: !remoteSha || isZeroSha(remoteSha) ? null : remoteSha,
    }));
}

/** The commits a push would put on main/master. Pure. */
export const mainPushCommits = (stdinText) =>
  pushedRefs(stdinText)
    .filter((r) => PROTECTED_REFS.has(r.remoteRef))
    .map(({ localRef, sha, remoteRef }) => ({ localRef, sha, remoteRef }));

// ── the staging push tier ───────────────────────────────────────────────
//
// `staging` is the shared branch that holds unreleased work. Threads push one
// commit per change to it with no pull request, so its push runs only what
// finds a broken commit fast: the typechecks and the affected tests. The
// release pull request (staging → main) runs all of ci.yml on every push.
// See docs/staging-flow.md.

export const STAGING_REF = "refs/heads/staging";

/**
 * Which push tier a push gets: "staging" only when every ref it updates is
 * `staging`. One other ref in the same push gives the normal tier. Pure.
 */
export function pushTierFor(stdinText) {
  const refs = pushedRefs(stdinText);
  return refs.length > 0 && refs.every((r) => r.remoteRef === STAGING_REF) ? "staging" : "push";
}

/**
 * Whether a receipt covers a staging push, so the hook has nothing left to run.
 * `npm run push:staging` runs the tier BEFORE it opens the connection and writes
 * the receipt; GitHub drops a connection that stays idle while a hook runs. The
 * receipt names one commit and the staging commit it was checked against, and
 * both must be the ones in this push. Pure.
 */
export function receiptCovers(receipt, stdinText) {
  const refs = pushedRefs(stdinText);
  return (
    pushTierFor(stdinText) === "staging" &&
    typeof receipt?.commit === "string" &&
    typeof receipt?.base === "string" &&
    refs.every((r) => r.sha === receipt.commit && r.remoteSha === receipt.base)
  );
}
