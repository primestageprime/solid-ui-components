# The two HIGH adherence rules are ratcheted

Status: **Accepted.** Decided 2026-12-02 on the owner's word (Adlai, asked
whether to ratchet the HIGH adherence items: "Take em on").

## The decision

`health.mjs` gains two metrics, baselined at today's counts:

| Metric | Rule | Baseline | What it counts |
|---|---|---|---|
| `compositesWithIntrinsicHtml` | `intrinsic` | 45 | a Composite rendering a raw HTML element instead of a Primitive |
| `compositesWithOwnCss` | `css` | 38 | a Composite owning a CSS file |

They may only fall. Every other adherence rule stays a report.

### It caught something within hours, before it even merged

The `intrinsic` ceiling was measured at 44, and CI failed this change at 45.
The cause was real: `873c8e1d` (#358) changed `Dropdown` from
`Atomic (Depth 1)` to `Composite (Depth 2)` by composing a `Tooltip`. As a
Primitive it was allowed to render raw HTML; as a Composite it is not. So its
**pre-existing** 8 spans, 6 divs and 2 buttons came into the rule's scope.

No raw element was added, and this change touches no `src/` file — so the
ceiling was raised to 45 by name, with that reason recorded in
`scripts/health-baseline.json`'s `_raises`.

Two things worth taking from it. **Promoting a Primitive to a Composite
inherits the composition axiom**, and nothing warned #358 of that. And
`Dropdown`'s 16 raw elements are now genuine adherence debt that needs its own
refactor — the raise records the fact, it does not forgive it.

## Why this needed deciding, not doing

[ADR 0008](0008-deliberately-unfixed.md) § *The documented-prop-scale audit is
not a ratcheted metric* sets the rule:

> The audit is scriptable, but wiring it into `health.mjs` gates every future
> PR — a policy call, deliberately left open rather than decided by an agent.

`scripts/adherence.mjs` said the same in its header, and `AGENT_GUIDE.md` said
whether it ever becomes a ratchet is the owner's call. So an agent could not
make this change on its own initiative. The owner made it.

## The evidence

A review of 400 CI runs (2026-09-30 to 2026-12-02) found 43 failures. **35 of
the 43 were bookkeeping** — a stale `catalog.json` (22) or an unlocked health
metric (13). Not one was a composition-axiom break.

That is not because the axiom holds. It is because nothing measured it. The
composition rules — `intrinsic`, `css`, `inline-style`, `third-party` — lived
only in `scripts/adherence.mjs`, which `githooks/post-commit` runs with an exit
code it always discards. SUI's two most-stated rules could not fail a build,
while a missing catalog regeneration could.

The two HIGH counts have also been **flat**: 44 and 38 on 2026-12-02, the same
on both measurements taken that day, while the info rules grew in the same
period (`unused-variants` 249 → 256). A ceiling at a flat count is not a
burden; it is a statement that the number has stopped moving and may not start.

## What this is NOT

**Not a drive-to-zero.** ADR 0008 records that `inlineStyleSrc`'s retired issue
had a title saying "to zero" and a body disowning it, and that the mismatch
"has since drawn at least one agent into trying to clear them anyway". The same
warning applies here, more strongly, because 82 items across 368 components is
a large number that looks like a task list. It is not one. A non-zero ceiling
is not an open task.

**Not a reason to touch the other rules.** `unused-variants` (256) and
`missing-factory` (102) are `info` and change the public API surface, so they
are the owner's call per `docs/BEST_PRACTICES.md` §4 — `/refactor-pass` already
refuses to act on them. `helper-exports` (74), `depth-mismatch` (36) and
`inline-style` (12) stay reports for now; ratcheting them is a separate
decision, and this ADR does not make it.

**Not a new check.** The counts come from the rules `adherence.mjs` already
computes. Nothing new is detected; a number that was advisory is now a ceiling.

## The consequence to accept

A pull request that adds a Composite rendering a raw `<div>`, or a Composite
with its own CSS file, now fails `health` — at the push tier and at the PR
gate. When that addition is deliberate, the ceiling is raised by name, with a
reason, the way every other metric is:

```bash
npm run health -- --update-baseline=compositesWithIntrinsicHtml --reason="..."
```

The bare flag can only lower a ceiling. That is the existing guard and this
change does not weaken it.
