# The catalog is generated, not committed

Status: **Accepted.** Decided 2026-12-02 on the owner's word, as one of five
changes to make the merge and release path faster without making it looser.

## The decision

`catalog.json` and `catalog-index.md` leave git. Every reader builds the catalog
when it is missing or older than its inputs — `scripts/catalog-ensure.mjs`. The
`catalog` gate stage is retired, because there is no committed copy to be stale.

`catalog-index.md` still ships in the npm package. `npm run build` produces it,
and `publish.yml` builds before it publishes. Verified with `npm pack --dry-run`:
`package.json`'s `files` list includes it even though `.gitignore` excludes it.

## Why

**A stale committed copy was the single largest cause of CI failures: 22 of the
43 failed runs between 2026-09-30 and 2026-12-02**, nine of them on `main`
itself. The gate caught it, but only after a push.

**It conflicted.** Every branch that touches `src/`, `COMPONENTS.md`,
`CHANGELOG.md` or `dev/main.tsx` had to regenerate it, so any two such branches
conflicted on a 1000-record JSON file. This is the same argument
[`docs/adherence/README.md`](../adherence/README.md) makes about a tracked file
a hook rewrites.

**And the failure mode was worse than a red build.** `npm run find` read the
committed copy with no freshness check, so it could rank a STALE catalog — an
agent then does not find a component that exists and builds it again, breaking
`AGENT_GUIDE.md` § *The #1 Rule* with no gate firing at all. Generating on
demand makes that impossible rather than unlikely.

## The cost, measured

| | |
|---|---|
| `npm run catalog` from cold | **8.3s** (the expensive part is the TypeScript Program behind `buildExportSurface`) |
| first `npm run find` after a `src/` change | about 16s |
| every run after that | unchanged |
| the mtime scan that decides | 36ms over `src/` plus three files |

Compare that with what it replaces: a stale catalog failed CI, at 5 to 7 minutes
a round trip.

## Why mtime and not a content hash

A hash would mean reading every input, which is most of the work of building the
catalog — so it would save nothing. The failure mode of mtime is a rebuild that
was not needed, never a stale catalog served as fresh. `git` sets mtime to
checkout time, so switching branches rebuilds once on the next read. That is
correct, if occasionally generous.

## What this is NOT

**Not a weakening of the gate.** The old `catalog` stage existed to catch a
stale committed file. With no committed file there is nothing to catch. The
catalog's CORRECTNESS is still enforced, by being rebuilt from source whenever
its inputs move.

**Not a licence to generate other committed files on demand.**
`scripts/health-baseline.json` is a CONTRACT — a ratchet ceiling a human agreed
to — and stays tracked. The test is whether the file is derived entirely from
the tree. The catalog is. A baseline is not.

## The one thing this had to inherit

[PR #348](https://github.com/primestageprime/solid-ui-components/pull/348),
closed in favour of this, found a genuinely stale `catalog-index.md` twice on its
own pull request. **No gate checked that file at all**, and it ships to
consumers. Had this change handled `catalog.json` alone and left
`catalog-index.md` committed and ungated, it would have been worse than the PR it
replaced. Both files are generated now.
