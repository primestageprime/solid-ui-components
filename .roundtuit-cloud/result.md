RESULT

# Short divider labels stay on one line

**Fixed in SUI, not released yet.** The fix is commit `248d7c0` on `claude/roundtuit-790-myamp84p`.

**Cause.** The 2026-12-23 change that lets long labels wrap also capped the label at `100% - 48px`. In a centered column the divider is only as wide as its content, so the cap squeezed "or" until it broke between its letters.

**What changed.** In `LabeledDivider.css`, the cap is gone and each line beside the label has a 16px minimum width instead. No props changed. `DateDivider` uses the same styles, so it gets the fix too.

## Done when
- **"or" on one line in a narrow, centered column: yes.** Measured in Chromium at 80, 160 and 320px: 2 lines before, 1 after.
- **A long label still wraps: yes.** Same line counts as before at each width, in centered and full-width columns, and also for one very long word.
- **JTF sign-in screen: not yet.** It needs the steps below. I had no access to the JTF code, so I did not check the page itself.

## Checks
- The real component in the dev gallery, in a 160px centered column: correct in `hud`, `m3-dark` and `m3-light`.
- Full test suite: 10,058 passed. The updated divider tests failed before the fix and pass after it.
- Both typechecks, lint, health, catalog and showcase coverage: passed.
- Not run: `bundle-budget` and `visual-qa`. CI runs the first on the release pull request, and the second runs on a push to `staging`.

## What is left
1. Put this commit on SUI `staging`. This topic could push only its own branch.
2. Include it in the next SUI release.
3. Update SUI in the JTF app and release it. The JTF production release needs Peter's approval.
