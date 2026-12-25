# changelog.d — one file per change

Put your changelog entry here, not in `CHANGELOG.md`.

```
changelog.d/<slug>.<section>.md
```

`<section>` is one of `added`, `changed`, `deprecated`, `removed`, `fixed`,
`security`. `<slug>` is yours — the branch name reads well. The body is the
bullet text:

```
changelog.d/health-push-tier.changed.md

- The health ratchet runs on push, where it costs 6s and catches 13 of the 43
  CI failures it used to catch late.
```

`release.yml` groups the fragments under a dated heading in `CHANGELOG.md` when
it cuts a version, then deletes them. You never edit `CHANGELOG.md` by hand.

## Why

Every branch writes its bullets at the same `## Unreleased` anchor, so each
merge dirties every other open pull request. On 2026-12-02 four open pull
requests each needed the same mechanical resolution three times in ninety
minutes. A release cut rewrites that anchor too — it is on demand now, not
after every merge, but one cut is still enough.

Worse: once a release rolls that anchor, a branch whose bullets sit on it can
merge with **no conflict** and have its entries folded into the published
release. A conflict stops you; a clean merge does not.

Two branches adding two files cannot collide. See
`scripts/changelog-fragments.mjs`.

## Notes

- `README.md` and dotfiles here are skipped.
- A filename whose section is not in the list above makes `release.mjs` refuse
  to cut, rather than silently drop your note.
- `npm run new:component` and `npm run new:variant` write their fragment for
  you.
