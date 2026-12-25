# The staging flow

`staging` is one shared branch that holds unreleased SUI work. Each thread pushes
its changes straight to it, with no pull request per change. Prototypes build from
it, so a change shows in a prototype soon after the push. Checks still run: a
short set before the push, and the full set after it.

## Make a change

1. Make your own worktree, on a branch from `staging`. Use your own dev server port.

   ```bash
   git fetch origin
   git worktree add ../sui-<topic> -b claude/<topic> origin/staging
   ```

2. Make **one commit per change**. The message says why the change exists.
3. Push it.

   ```bash
   npm run push:staging
   ```

4. Show the change to Adlai before the push or right after it.
5. When the work is done, remove the worktree with `git worktree remove <path>`.
   Never run `git worktree prune`: other threads have worktrees here.

To undo a change, run `git revert <sha>` and push the revert. Never force-push
`staging`, and never rebase it.

## What `npm run push:staging` does

It fetches, rebases your commits onto `origin/staging`, runs the checks, then
pushes. A rebase drops merge commits, so work in single commits.

- **It refuses** a tree with uncommitted changes, and the `main` branch.
- **On a conflict** it undoes the rebase and names the files. Fix them in your
  branch, then push again.
- **When `staging` moves during the checks** it starts again, up to 3 more times.

The checks are the two typechecks and the tests that reach your diff, all at the
same time. The first run in a new worktree takes about 17 seconds, because `tsc`
has no saved state yet. Later runs are shorter. A change to `package.json`, the
lockfile, or a vite, vitest or tsconfig file runs every test.

The checks run before the connection to GitHub opens. They write a receipt for
the exact commit and the exact `staging` commit under it, and the pre-push hook
accepts only that. A plain `git push origin HEAD:staging` also works. The hook
then runs the same checks itself.

If another gate holds the machine-wide lock, a staging push waits 60 seconds and
then runs without it.

If the rebase brings in a new `package-lock.json`, run `npm ci --ignore-scripts`.

## What runs after the push

| Check | Where |
|---|---|
| Full suite, typechecks, lint, health, build, bundle budget | `ci.yml`, on the release pull request |
| Selecting an item never changes its size, in HUD and Material 3 light and dark | `staging-visual-qa.yml`, on each push to `staging` |

The background pass fixes what these find, with follow-up commits on `staging`.
It does not rewrite the commit that caused the fault.

The visual check runs one push at a time. A new push waits for the run in
progress, and only the newest push waits. A red run can therefore cover more than
one push.

Run the visual check on what you changed before you push a component or a theme:

```bash
npm run visual-qa -- --only <showcase-id>
npm run visual-qa -- --theme all --only <showcase-id>
```

Without `--theme` it checks HUD and Material 3 light and dark: the themes SUI
expects to keep. The other themes still exist, and `--theme all` checks them too.

A known fault goes in `scripts/visual-qa-exceptions.json` with its reason. Fix a
new fault. Do not add it there. The check does not see an item inside a closed
menu or dialog, or a selected state that has no ARIA attribute or native input.

## Release

One standing **draft** pull request goes from `staging` to `main`. It is the
release pull request. Merge it only when Adlai asks. Merge it with a merge commit,
not a squash, so that `staging` and `main` keep one history.

Batch the releases. Cut one when an app page needs something in it, with every
change on `staging` listed for one yes from Adlai. A small fix is not a reason for
a release of its own: it goes out with the next one. The checks in this repo cost
nothing, because it is public and uses GitHub's standard runners. What costs money
is the app side: each release leads to a version bump, and the app repos are
private, so their checks are billed.

A merge to `main` does not publish. `release.yml` runs only when someone
dispatches it on `main`, and `publish.yml` runs only after a green CI run on
`main`. A push to `staging` starts neither.

A bigger change can still use its own branch and pull request into `main`.
