# Agent Guide — solid-ui-components

This document is for Claude Code agents and AI assistants working on PrimeStage apps that use this component library.

**Working in a consumer app, not in SUI?** Read `CONSUMER_AGENT_GUIDE.md`
first. It is the short, app-side version of this guide, and it ships in the
npm package.

**Spawning a UI subagent** (here or in a consumer repo)? Splice
`.claude/skills/sui-agent-brief/SKILL.md` into the top of its prompt first —
it's the standard preamble covering the composition axiom, the push-back
gate, the build loop, and the trap list, so it doesn't have to be retyped or
re-derived per brief.

## The #1 Rule

**Never pass visual/layout props inline. Always use or create curried variants.**

```tsx
// ❌ WRONG — inline styling via component props
<Surface padding="lg" radius="md" bg="#1a1a1a" borderColor="#333">
  <Text size="lg" weight="bold" color="#f59e0b">{score}</Text>
</Surface>

// ✅ RIGHT — use existing curried variants
<ScoreCard>
  <ScoreValue>{score}</ScoreValue>
</ScoreCard>

// If ScoreCard doesn't exist, CREATE it in the library, don't inline the styles
```

## Why?

1. **Consistency:** Every app looks the same because visual decisions live in one place
2. **Maintainability:** Changing a design means updating one variant, not grep-replacing across apps
3. **Type safety:** Curried variants only expose data + callback props — TypeScript prevents inline styling
4. **Readability:** `<InteractiveCard>` communicates intent; `<Surface padding="sm" radius="sm" interactive bg="rgba(0,168,204,0.05)">` is noise

## How It Works

### Component Types: Overrides vs Data

Every component has two kinds of props:

| Category | Examples | When Set | Who Sets |
|----------|----------|----------|----------|
| **Overrides** | `variant`, `size`, `padding`, `bg`, `gap` | Definition time | Library author (in `variants.ts`) |
| **Data** | `children`, `onClick`, `active`, `disabled`, `value` | Render time | App developer |

The factory functions (`createSurface`, `createButton`, `createText`, etc.) accept overrides and return a component that only accepts data props.

### Using Existing Variants

Check `COMPONENTS.md` or the source for available variants. Common ones:

```tsx
// Layout
<Stack>        // vertical, md gap
<Row>          // horizontal, md gap
<SpreadRow>    // horizontal, space-between
<NarrowStack>  // vertical, sm gap

// Surfaces
<InteractiveCard>  // hoverable card
<CompactCard>      // small padding card
<InfoSurface>      // info-colored background

// Text
<TextTitle>    // large, bold
<TextLabel>    // small, uppercase, muted
<TextBody>     // standard body text
<TextValue>    // bold, for data values
<MonoValue>    // monospace, for numbers/code

// Buttons
<PrimaryButton>
<DangerButton>
<GhostButton>
<SmallPrimaryButton>

// Panels
<InfoPanel>
<AccentPanel>
<DangerPanel>
```

### Tables: default to `FilterableTable`

**When rendering a data table, reach for `FilterableTable` by default** — not the
lower-level `BaseTable` — unless the consumer explicitly asks otherwise or the
table genuinely can't use it. `FilterableTable` composes `BaseTable` with the
standard toolbar already laid out correctly: **quick-filter input on the left,
result count on the right** (`X of Y`). Hand-rolling a count/filter toolbar
beside `BaseTable` reinvents this and tends to get the conventional left/right
order backwards.

```tsx
<FilterableTable data={rows} columns={columns} filterPlaceholder="Filter…" compact stickyHeader fill />
```

Legitimate "told otherwise" exceptions (use `BaseTable` directly, or extend
`FilterableTable` first): a table needing a custom multi-key default sort, a
filter scoped to specific columns rather than all of them, or its own
selection/select-all logic that must track the post-filter row set. If you hit
one of these often, that's a signal to enhance `FilterableTable` so it stays the
default — surface it rather than quietly forking to `BaseTable`.

### When a Variant Doesn't Exist

**Do NOT** work around it with inline styles or override props. Instead:

1. **Create the variant** in the library:
   ```tsx
   // In solid-ui-components/src/components/Surface/variants.ts
   export const HabitCard = createSurface({
     padding: "md", radius: "md", interactive: true,
     bg: "rgba(245,158,11,0.05)",
     borderColor: "rgba(245,158,11,0.2)",
   });
   ```

2. **Export it** from `src/index.ts`

3. **Use it** in the app:
   ```tsx
   <HabitCard active={isSelected()}>
     <TextLabel>{habit.name}</TextLabel>
   </HabitCard>
   ```

There is no app-local path (ruled 2026-07-18): apps use curried variants ONLY —
never the `create*` factories. Even a "project-specific" variant is defined in
the library (variants live in one place; a second project wanting it is the
norm, not the exception). If the variant you need is missing, add it to
solid-ui-components and export it — that IS the workflow, not a detour.

## The #2 Rule

**Start with ONE variant and only expand as demanded.**

SUI is a deliberately minimal-set UI library. **Consistency wins over variety.**
When you build or touch a component, ship the single variant/size/token/prop the
real use case needs — not the matrix it *could* support.

```tsx
// ❌ WRONG — speculative spread of sizes/tones nobody asked for
const gaps = { xs, sm, md, lg, xl };          // five gaps, two are used
<Fab size="lg" variant="ghost" tone="warn" /> // props no caller sets

// ✅ RIGHT — one variant, expanded later only when a real consumer demands it
const gaps = { xs, sm };                       // the two that ship
<Fab icon={icon} label={label} />              // the shape one place needs
```

### Why?

1. **Consistency:** a small, fixed set means every app composes from the same
   handful of choices — variety is the enemy of a coherent look.
2. **Dead surface area:** every variant/size/token/prop is a public contract you
   must keep working, test, document, and preserve through every later change.
   Unused ones are pure cost with no consumer.
3. **Changeability:** a narrow surface is easy to evolve; a wide one multiplies
   the states you must not break.

### Enforcement — expansion requires confirmation

**If you expand the set of variants / sizes / tokens / props, you MUST confirm
with the owner first** — explaining *why* you're expanding and *why it's
important*. This is a hard gate, not a suggestion.

**Who the owner is.** ANY human owner of this repo clears this gate — Peter or
Adlai. It is not Peter specifically, and an agent that waits for Peter alone
blocks on a person who may not be there. The repo already records a ruling to
that effect: `docs/superpowers/plans/2026-07-24-bucket-queue-merge.md` reads
"**Rule #2 expansion approved by Adlai, 2026-07-24** … Peter's separate
blessing was offered and not taken. Do not pause execution to re-ask."

Record the approval where the rule lands: **the name, the date and the words**.
A gate cleared by an owner nobody can name later is not cleared.

**A new colour token also changes a consumer.** thorcasting-ui's theme tuner
(`src/lib/themeTuner/derive.ts`) must derive every colour token `default.css`
defines, and two of its tests fail on the first UI bump that lacks one. Say so
in the token's changelog fragment, and name the token in the consumer's bump
PR. The tuner derives from its seeds: the UI's styling ratchet refuses a new
colour literal there. (0.283.0 added `--sui-change` and `--sui-on-change`
without this note and cost the UI bump a CI round, thorcasting backlog #53358.)

**Test-only and showcase-only usage does NOT count as demand.** A showcase that
exercises every size, or a test that asserts on a tone, is not a shipped
consumer. Only a real consumer app that actually renders the new variant in
product justifies the expansion. No real consumer → no expansion.

This applies to creating a **new curried variant** too: the "create the variant
in the library" guidance under [The #1 Rule](#the-1-rule) and
[When a Variant Doesn't Exist](#when-a-variant-doesnt-exist) still presumes a
real caller needs it. Create the variant to serve a shipping consumer — never to
pre-stock the shelf. (See also *Variant Surface: keep it minimal* in
`STYLE_GUIDE.md`.)

### The push-back protocol — before you create anything

**Before creating any component or variant, do one of two things.**

**Step zero: what is the LARGEST existing thing that already does this?**
Peter's ruling, 2026-09-27: use the largest (highest-depth) component that
satisfies the use case — a table before table parts, a card before card parts
— because reuse of something that already works is where the hours-to-minutes
speedup comes from. The tool for this is `npm run find -- "<what you need>"`.
COMPONENTS.md is ~2,000 lines of prose, searchable only by a name you already
have to know — which is exactly how a track-list `Grid` Override went unfound
for a task that needed one. `npm run find` ranks `catalog.json` (generated by
`npm run catalog`, one record per exported component and curried variant —
depth, kind, family, `variantOf`/baked overrides, and every COMPONENTS.md
`summary`/`useFor`/`Not X` clause the entry carries) against a plain-text
description of the shape you want, not a name, and — among comparably-relevant
matches — ranks higher-`depth` results first, so the finished composite
surfaces above the parts it's built from without hiding those parts (Depth-1
Primitives are still full public API; a query naming a part still finds it).
A curried variant or factory with no COMPONENTS.md bullet and no JSDoc of its
own is never left blank: its `summary` is synthesized from its baked overrides
plus its base's bullet (`record.summarySource` says which of
`components-md`/`jsdoc`/`synthesized`/`alias` produced it), so `summary:
null` — and therefore invisibility to this search — is now down to 62 BASE
primitives/composites genuinely missing both (`catalogSummaryGaps` in
`scripts/health-baseline.json`; `npm run find` still falls back to a record's
JSDoc `notes` for those). `npm run find -- "fixed width column beside a
growing pane"` surfaces `FillPaneRailGrid` / `MajorPaneBox` /
`NoShrinkScrollBox`; `npm run find -- "two stacked charts equal height"`
surfaces `HalfFillColumn`. Run this BEFORE step (a) below — it is how you find
the name to cite.

Since 2026-10-20 (`scripts/find.mjs`) the finder ranks on **tags** first and
prose second. Every base component file carries a `Tags:` line beside its
depth header — four closed facets from `scripts/tags-vocabulary.json`
(`shows:` what is drawn, `does:` the interaction, `data:` the shape fed in,
`role:` where it sits) — and `npm run find -- "<need>"` turns the need into
the same tags (vocabulary words directly, builder phrasings through
`scripts/find-lexicon.json`), scores by how much of the need a record covers,
and inside the tie band hands the win to the most composed record. The output
says why (tags hit, words hit, penalties) and what each result is **made of**;
`--json` gives the same to a script. `scripts/find-bench.json` is the
benchmark (60 needs phrased like briefs, tuning + held-out split;
`npm run find:bench`), and `scripts/find.test.ts` pins its floor. The health
gate ratchets `untaggedComponents` and `unknownTags` at 0: a new component
must carry a `Tags:` line, and a new word goes into the vocabulary first.
`npm run find:legacy` is the old prose-only ranker, kept for comparison.

`npm run find:outcome -- "<need>"` (`scripts/find-outcome.mjs`) turns a find
into one of three outcomes, each with its own action, zero tokens: **exact**
(the biggest component that covers the need; found on the fast path and
returned at once), **cousin** (the whole union candidate set — ranker v2 ∪
BM25 ∪ MiniLM — is walked to the end, then the nearest shape stands in as the
placeholder and a gap record says what is missing), **none** (a `GapBox`
stands in; the gap record names the missing component). `--gaps
<app>/gaps.json` appends cousin and none records with a `next` step; `--json`
gives the contract `{outcome, pick, alternatives, confidence, gap?}`.
`scripts/find-outcomes-bench.json` (23 exact / 19 cousin / 17 none, frozen
before the classifier existed) is scored by `npm run find:outcomes-bench`
(confusion matrix + pick correctness; thresholds tuned on its odd half only),
and `scripts/find.test.ts` pins the floors. The output also carries the build
`phase` (exact 1, cousin 2, none 3) and the Question to post at the start of
phase 1 ("Is <nearest> good enough, or build <gap>?"); `planPhase` reads the
answers in `gaps.json` before a phase starts ("good enough" skips, "build" or
no answer builds). An exact with a thin lead over another family, or low
shape coverage, is flagged `readerWanted`: `--reader-batch <file>` writes the
need and its candidates' entries for a Sonnet reader and `--judge <file>`
merges the reader's call (the bench takes the same flags; the reader took
cousin → exact from 4 to 0 at ~975 tokens for 14 of 59 lookups; see
`scripts/experiments/find-outcomes-2026-10-20/`).

**(a) Name the existing component or variant that covers it** — by name — and
use it. Search on the *state model* rather than the name you imagined (the
`sui-gap-analysis` route does exactly this); a component you could not find is
usually a component that already exists.

**(b) Write a three-line justification and get the owner's confirmation:**

1. **What mark or behaviour no existing Primitive provides** — the specific
   thing, not "a card like that one but nicer".
2. **Who the real consumer is** — the shipping app and screen that will render
   it. **Showcase or bench usage is not a consumer.**
3. **Why a variant of an existing Primitive can't express it** — which
   Primitive you tried and what it could not do.

Then **wait for the owner's confirmation**. Pushing back is the expected
behaviour, not friction: an agent that silently adds a component or variant has
broken the rule even when the addition is good. This is the enforcement arm of
the composition axiom — *no component above Depth 1 contains anything but
existing SUI components* ([README › Design
philosophy](README.md#design-philosophy)) — so "I need new markup here" is
almost always "I have not yet found the Primitive that already draws this".

### This is why the scales are short

This rule is already load-bearing in the library:

- **`Surface` `padding` / `radius`** were trimmed to **`none` / `sm` / `md`** —
  `md` survived only because it is genuinely load-bearing; the rest were dead
  surface area.
- **`OverflowNav.gap`** stays `xs` / `sm` even though the `Row` it forwards to
  now accepts `md` / `lg`: no shipped caller has asked, and its `gapPx()`
  overflow budget only accounts for the two.

Don't reintroduce a removed value (or add a new one) without a real consumer and
the owner's sign-off.

**When you do change a scale, run `npm run audit:scales`.** It compares every
string-union prop scale documented in `COMPONENTS.md` against the union actually
declared on that component's own `Props`, and it is the only thing that catches
doc drift — nothing else fails when a doc and a type disagree. It is not part of
`health`, so it will not fail your PR; read the OVERCLAIMS section (the doc
promising a value the type rejects) and treat those as bugs. UNDERCLAIMS and
UNRESOLVED need a human — intentional shorthand like `h1`..`h4` lands there.

**But "no shipped caller" is a claim about consumers, not about this repo.**
`Stack` / `Row` gaps were trimmed to `xs` / `sm` on exactly that finding and
restored on 2026-07-31 (0.129.0) when it proved false — `thorcasting-ui` had
forked the primitives into a local inline-style shim rather than lose the
steps, and `jtf-ui` had a `createSurface({ … gap: "md" })` quietly rendering at
8px. Grep the consumer checkouts under `~/gits/primestage/` before removing a
value; note that `jtf-ui` and `thorcasting-ui` live inside `*-workspace/`
directories, so a top-level `*/src` sweep misses them entirely.

## What NOT To Do

### Don't use raw HTML/CSS for things the library handles

```tsx
// ❌ WRONG
<div style={{ display: "flex", gap: "8px", padding: "16px", "border-radius": "8px", background: "#1a1a1a" }}>
  <span style={{ "font-size": "24px", "font-weight": "bold" }}>{value}</span>
</div>

// ✅ RIGHT
<CompactCard>
  <TextValue>{value}</TextValue>
</CompactCard>
```

### Don't override curried variants at render time

```tsx
// ❌ WRONG — defeats the purpose of currying
<PrimaryButton size="lg" variant="danger">Delete</PrimaryButton>

// ✅ RIGHT — use the correct variant
<LargeDangerButton>Delete</LargeDangerButton>
// Or if it doesn't exist, add it to the LIBRARY's variants.ts (never locally):
// export const LargeDangerButton = createButton({ variant: "danger", size: "lg" });
```

### Don't use `style` prop for layout

```tsx
// ❌ WRONG
<Stack style={{ gap: "4px", "max-width": "400px" }}>

// ✅ RIGHT — use (or add to the library) a curried variant
<NarrowTightStack>
```

## Animation: use a verb, never a keyframe

Before you animate anything, read the wiki page `animation-algebra`, then
`src/motion/README.md`. An animation is one of nine `motion` verbs, given ids or
classes and the change to the page. The verbs measure the live elements, so a
caller never writes an offset, a duration or a keyframe. A recipe in
`src/motion/recipes.ts` never holds a pixel value: its tests scale the page to
prove it. Motion that a component already bakes in (BucketQueue, SlideReveal,
DigitRoller) stays where it is.

## Theming

Apps import ONE theme CSS file:

```tsx
import "solid-ui-components/themes/default.css";  // clean neutral
import "solid-ui-components/themes/hud.css";       // sci-fi HUD style
```

All `--sui-*` CSS custom properties come from the theme. Components reference these variables internally. Never hardcode colors — use theme variables or create a new variant with the appropriate semantic color.

## Naming: shapes, not domains

SUI is shared across **all** PrimeStage SolidJS apps. A component name that encodes a domain concept (maritime, engine, ops jargon, PM jargon) misrepresents the shape and discourages adoption from apps in other domains. **The library names *shapes*; consumer apps name *domain concepts*.**

When adding or reviewing a component, surface a rename proposal for any domain-encoded name and prefer a shape-encoded alternative. Don't rename unilaterally — naming wants user input — but flag the smell prominently.

Known offenders already renamed (as of v0.34.0):

| Old | New |
|---|---|
| `VesselCard` | `RemovableItemCard` |
| `VesselCallHeader` | `TitledTimeRangeHeader` |
| `EngineDataSection` | *(removed; inline existing Primitives — see CHANGELOG)* |

Pre-flagged candidates intentionally not yet renamed (raise during the next sweep, decide per-candidate):

- **`Alarm*` family** (`AlarmBands`, `AlarmHotZones`, `AlarmStripeDefs`, `AlarmOverlay`) — stable Chart-monitoring surface; possibly `Threshold*` but weigh churn cost first.
- **`WorkerCard`, `BurndownChart`, `SprintSelector`** — have domain-bound *props* too (`pkStart`/`pkEnd` etc.), so a name-only rename won't de-domain them. That's structural, not just naming.

**Range-typed prop convention:** range-bearing props use `start` / `end` (per `DateTimeRange`, `Chart`, `CompletionTimeline`, `DateRangePicker`). Any new range-typed Primitive should follow suit. (Exception: `WeekCalendar`'s `startAt` is a `"H:MM"` time-of-day string, not an ISO timestamp — intentionally different.)

## Workshop is iteration, not content

`dev/showcases/workshop.tsx` (sidebar-linked, tagged `"workshop"` in `dev/main.tsx`) is an **ephemeral iteration environment** — a scratch surface where components are built before being promoted to a proper Showcase entry. It is *not* a content-type variant; whatever it currently demonstrates is incidental to the iteration stage.

When you finish iterating on something in Workshop:

1. Create a real Showcase entry under `dev/showcases/<component-name>.tsx`.
2. Register it in `dev/main.tsx` with appropriate `tags` (depth, shape, domain).
3. Rewrite or empty `workshop.tsx` for the next iteration.

Don't treat the current `workshop.tsx` content as canonical — it gets replaced as work is promoted out.

## `main` is contended — branch, PR, and tag last

Several sessions and agents work this repo **at the same time**. `main` moves
under you while you work, so anything you decided from a session-start `git log`
is probably stale by the time you're ready to push.

This is not hypothetical. On 2026-07-28 a single session's work finished to find
`origin/main` **39 commits ahead**, with **two** releases (`v0.116.0`,
`v0.117.0`) cut in the meantime. The prepared release commit and tag both
collided with an already-published version; git rejected the tag with *"would
clobber existing tag."*

**Unreleased work goes to `staging` first.** `npm run push:staging` rebases your
commits onto it, runs the typechecks and the affected tests, and pushes, with no
pull request per change. `docs/staging-flow.md` is the whole flow. The rules below
are for work that goes to `main` through its own pull request.

**Branch before your first commit.** Integrate through `gh pr create`. Never
push local `main` — if you commit to it directly you are guaranteed a diverged
push and a rebase you could have avoided.

**Re-check the remote immediately before choosing a version.** Not at session
start:

```bash
git fetch origin --tags
git show origin/main:package.json | grep '"version"'
```

**Never tag a release on an unmerged branch.** Bump the version inside the PR,
land it, *then* cut the tag. A pushed tag triggers the GitHub Packages publish,
so a colliding tag can clobber another session's published release. Tagging is
the one step with no cheap undo.

If you do end up diverged: don't force-push. Preserve the work on a branch and
`git rebase origin/main`.

**Your changelog entry goes in `changelog.d/`, never in `CHANGELOG.md`.** One
file per change (`<slug>.<section>.md`), so two branches cannot contend for a
line. `release.yml` groups the fragments under the dated heading when it cuts,
then deletes them; `changelog.d/README.md` is the format.

This is not tidiness. `CHANGELOG.md` used to be the conflict on every open
branch, because every branch writes its bullets at the same `## Unreleased`
anchor: on 2026-12-02 four open pull requests each needed the same mechanical
resolution three times in ninety minutes. A release cut rewrites that anchor
too — it is on demand now, not after every merge, but one cut is still enough.

**And the conflict was the good case.** Once a release rolls that anchor, a
branch whose bullets sit on it can merge with NO conflict and have its entries
folded INTO the published release — crediting your change to a version that
never contained it. That happened on 2026-12-02 (PR #347, fixed in
`c4eed09d`). A conflict stops you; a clean merge does not. If you are on a
branch old enough to still carry an inline `## Unreleased` entry, check after
every merge that the released sections match `origin/main` exactly.

## Never verify with `npx <tool>` — it can resolve a different package

**`npx biome` is not the linter.** The bare name resolves an unrelated package
called `biome` (v0.3.3) from the registry, which exits 0 having linted nothing.
On 2026-07-29 `@biomejs/biome` was declared in devDependencies and present in
the lockfile but **not installed**, an agent verified its work with `npx biome`
all day, and every "lint clean" it reported was a different tool succeeding at
nothing. Three lint failures reached `main`, and one let a release publish from
a red commit. The first was misdiagnosed as "I ran a narrower command than CI",
and the same mistake was then repeated twice *on that diagnosis* — a wrong root
cause does not merely fail to fix, it explains away the next instances.

**Run the repo's own scripts** — `npm run lint`, `npm run lint:ci`, `npm run
check`. They go through `scripts/lint-ci.mjs`, which resolves the SCOPED package,
verifies the resolved name, and **exits non-zero with instructions if it cannot
find the real thing**. It can never report success without having run.

The general rule, which is the part worth carrying to other repos: **"tool
absent" and "tool ran, all clean" must never be indistinguishable at the call
site.** A missing gate that reports green is strictly worse than no gate — a
repo with no linter is honest about it; a repo whose linter silently isn't there
manufactures confidence. When a check never fails, suspect the checker.

And when you add a gate, demonstrate **three** cases, not two: it passes clean,
it fails on a real error, and **it fails when the tool is made unresolvable**.
The third is the one nobody tests and the one that rots.

## Verifying in a browser: check the viewport before trusting geometry

A tab that has never laid out reports `innerWidth`/`innerHeight` of **0×0**, and
every `getBoundingClientRect()` reading from it is garbage that *looks like
data* — element tops in the hundreds of thousands, siblings that share a row
reported on four different rows. It does not look like an empty result; it looks
like a catastrophic layout regression.

This nearly cost a good release: KPI cards measured on such a tab read as
wildly mis-sized, which would have been escalated as a blocker and reverted a
correct change. The readings were discarded and re-taken on a tab with a real
viewport, where everything was fine.

Before trusting ANY measurement taken through browser automation:

```js
// Assert the tab has actually laid out. 0×0 means it never rendered —
// discard the reading, don't interpret it.
if (innerWidth === 0 || innerHeight === 0) throw new Error("tab never laid out");
```

**The sharpest form of this trap, learned the hard way on 2026-07-29:** a DOM
probe against rAF-scheduled geometry shows *identical* output for a healthy
build and a broken one. Two agents independently measured a component as
"never collapses, content clipped" — one on a genuinely broken version, one on
the fixed version — and the readings were the same, because in a hidden tab the
measurement simply never ran in either. **Forcing a paint is what makes the
numbers change; the fix is what makes them correct once a paint happens.** So a
measurement taken without a forced paint cannot distinguish the two, and is not
evidence about the code at all.

The corollary for automated checks: anything asserting on rAF-scheduled geometry
from a headless or background context **passes vacuously**. If you add a visual
assertion to CI or a harness, force a paint or assert `visibilityState` first,
or it will report success having tested nothing.

Two related traps in the same family:

- **`requestAnimationFrame` is frozen while a tab is hidden.** Anything that
  lands via rAF — which is every measurement written through
  `internal/dom/observeSize` — will not arrive until the tab is next rendered.
  A screenshot or `zoom` capture forces a frame and unblocks it. Code that
  looks broken under automation is often just waiting for a frame that never
  comes.
- **Group measurements by their row before comparing them.** Cards in a
  responsive grid that has collapsed to one column are each on their own row,
  and comparing their heights as if they shared one reports a phantom raggedness.
  Compare like with like, keyed on `getBoundingClientRect().top`.

## Layout, measurement and the dev gallery — rules that cost an hour each (2026-09-16)

From RateGauge, LevelsTimeline, MutationSliders and the scenario board bench.
Each bullet cost an hour and names where the pattern now lives.

**Fill-height needs no prop.** `height: 100%` against a parent of INDEFINITE
height computes to `auto`, so one declaration serves both callers — a card with
a height gives it, a content-sized column doesn't (`RateGaugeCanvas.css`). There is
nothing for a `fill` prop to choose between. Three companions:

- `aspect-ratio` on the host applies ONLY while the height is indeterminate, so
  it is a default shape, not a constraint fighting a definite box
  (`LevelsTimeline.css`).
- `min-height: 0` lets a chart child SHRINK in a flex column — a flex item's
  automatic minimum is its content, so an 800px-intrinsic chart overflows a
  150px cell in silence. `GrowFillBox` (`Layout/variants.ts`) bakes it in.
- A flex ROW inside a flex COLUMN takes its height from CONTENT: the column's
  `align-items: stretch` governs its CROSS axis, which for a column is the
  WIDTH. Claim the height with `flex: 1 1 <basis>` or use `FillWrapRow` — this
  left 227px of the board empty.

**Deliver the FIRST size measurement synchronously in `onMount` via
`getBoundingClientRect`.** A ref-time `clientHeight` is 0 (not in the document
yet), and `observeSize` defers through rAF, so the observer's first delivery is
a frame late — and a browser SUSPENDS rAF for a hidden document, so under
automation it never arrives and the component sits at its fallback forever.
`onMount` runs after insertion and before paint. See `MutationSliders.tsx`,
`ScrubChart.tsx` (`chartHeight: "fill"`), `LevelsTimeline.tsx`. **A zero reading
is not a measurement** — look again rather than storing it, or it clobbers a real
size the observer already delivered (under jsdom every rect is zero).

**SVG text scales with the viewBox, so `preserveAspectRatio` is a decision.**
`none` is right for a chart canvas stated in chart units that compensates for
the stretch (`ScrubChartAxes.tsx`, `MutationSliders.tsx:342`, which counter-
scales its text on purpose). It is wrong for an INSTRUMENT whose angle IS the
reading — a dial stretched to a box's aspect stops being a circle — so
`RateGauge` keeps the default `xMidYMid meet` and `RateGauge.test.tsx` pins the
attribute to `null`. Otherwise: set the viewBox to the MEASURED box at ~1 unit
per CSS pixel and keep annotation in fixed units, so the drawing grows and the
words don't (`LevelsTimeline.tsx`, `RateGauge/geometry.ts`).

**`<For>` over freshly computed geometry remounts the whole SVG.** `For` keys by
REFERENTIAL identity and a geometry memo builds new objects every recompute, so
every band, tick and flag reads as a new row and the drawing is rebuilt — the
flicker on every drag step. Use `<Index>` for positional lists: position IS the
identity for values recomputed wholesale. Keep `<defs>` static for the same
reason — per-datum gradient ids rebuilt the whole block (`LevelsTimeline.tsx`).

**An SVG `<title>` paints as an OS tooltip.** It is the graphic's NAME; a
paragraph-long announcement belongs in `<desc>`, which assistive technology
reads and the browser never paints. `<title>` must also be the FIRST child of
`<svg>` — a JSX comment in that slot makes biome's `noSvgWithoutTitle` stop
seeing it, twice now (`LevelsTimeline.tsx`). And **a measurement that includes
the thing being set is a feedback loop, not a measurement**: the hover panel
measured its own group, whose background rect's width is the value, and grew ten
units per pointer move until it ran off the edge. Measure the `<text>` nodes'
intrinsic widths (`getComputedTextLength`) instead.

**Kobalte slider, four traps** (`MutationSliders.tsx`):

- `step` governs the POINTER as well as the keyboard, so a keyboard-sized step
  makes the thumb jump between rungs under a drag. Give Kobalte the fine step
  and intercept arrow keys in the CAPTURE phase — the thumb's own handler
  ignores `defaultPrevented`, so stopping the event before it arrives is the
  only way to replace the behaviour.
- `onChangeEnd` reports the CONTROLLED prop value. A consumer that stops feeding
  `onChange` back into state is handed back what it supplied, and nothing moves.
- Kobalte CAPTURES the pointer during a drag, so a release outside the dial never
  reaches a `pointerup` listener on the window. Use `onChangeEnd`, not a guess.
- Popovers portal to `document.body` at z-index 50, which paints UNDER a Modal
  (1000) while still taking focus and reporting to a screen reader. Select,
  Combobox and Tooltip are **1100** now, below Toast (9999).

**The dev gallery is ONE bundle.** `dev/main.tsx` statically imports every
showcase, so one bench's runtime error or ghost export blanks EVERY bench. After
adding, deleting or renaming an export, a stale-HMR ghost reads as *"does not
provide an export named X"* or a fake TDZ error while every gate is green —
`touch` the file, then open a BRAND-NEW tab, because the old tab's module graph
stays poisoned. Ghost vs real: a module-resolution error a hard reload clears is
the ghost; a thrown `Error` from consumer code surviving a reload is real.

**The Claude Browser pane's tabs report `visibilityState === "hidden"`** — see
*Verifying in a browser* above for the rAF half. Two additions: layout numbers
are still fine, so a synchronous measurement is trustworthy while anything
arriving through `observeSize` alone is frozen; and the tool's click coordinates
are in the SCREENSHOT frame, not CSS pixels (0.6125 on this display), so clicking
a thumb by coordinate silently misses. Focus the element and dispatch synthetic
events from `getBoundingClientRect` — same handler chain, no coordinate space in
the way.

**Tests.** A regression test you have not WATCHED FAIL is not written — remove
the fix and watch it go red; two of these passed against everything first try.
When a dependency can produce the same outcome, assert something only your path
can. File-content assertions must strip comments first. And after any scripted
edit, READ THE FILE BACK: biome reflows what you wrote and a too-loose replace
no-ops in silence — five times in one day.

**Gates.** Don't hand-assemble the CI command list — `npx tsc --noEmit` covers
`src` only (a bench change type-checks only under `npm run typecheck:dev`),
`npm run lint` is warning-tolerant where CI's `lint:ci` is not, and `npm run
build`/`npm run bundle-budget` in THIS checkout collide with a running `vite
--port 6006` dev server through the shared `node_modules/.vite` cache and wedge
it. Run **`npm run gate`** instead: its stage list is `scripts/gate-stages.mjs`, the
ONE definition of every check (the same commands and flags as
`.github/workflows/ci.yml`, held to it by `scripts/gate-stages.test.ts`, plus
the local-only usage-manifest warning). A green full gate means the pre-push
hook will pass and CI's checks will pass; add a check as a stage there, never
in the hook or in `ci.yml` alone. It prints each
step's name and exit status, stops at the first failure, ends with a summary
that lists EVERY stage (passed, FAILED, warned, skipped and why), and runs `build` and
`bundle-budget` inside a detached `git worktree` so the live checkout's Vite
cache is never touched — safe to run next to the owner's dev server. `npm run gate
-- --fast` skips `build`; `npm run gate -- --stage <name>` (alias `--only`) runs
one stage alone, in full.

**Profiles.** Stages compose into two profiles (`scripts/gate-stages.mjs`
`PROFILES`): `--profile quality` is every stage in full — the only run whose
green means "the hook and CI will pass" — and `--profile speed` is the push tier
(lint, typecheck, affected tests, catalog, usage-manifest warning) with the rest
**deferred**: the gate records `test`, `health`, `build` and `bundle-budget` as
owed in the machine-wide `workmode` ledger, and `workmode cleanup` runs them
later one `--stage` at a time. Plain `npm run gate` takes its profile from
`workmode --json` (speed while the owner is engaged, quality when they ask or go
idle) and is quality whenever workmode cannot say. The summary's first and last
lines name the profile; **report "gate passed" with the profile and the
deferred list, never bare**. **A push that updates main is blocked without a quality receipt**
(Peter, 2026-11-12: "Pushing to main always runs the full set."): the hook asks
`workmode passed --for-main-push` for a clean pass of every blocking stage at
the exact commit being pushed, and fails closed. So before pushing main, run
`npm run gate -- --profile quality` on a clean tree at that commit (a merge
commit is a new commit and needs its own run). Other branches are not checked.
`--pre-push` never takes its stage set from workmode and refuses `--profile`. It is
also what `githooks/pre-push` runs, but narrower — see *Gate tiers* below.
**Never pipe
a gate** into `head` or `echo` regardless — the exit status is the gate, and a
pipe throws it away.

**Gate tiers.** Three tiers, each broader than the last, so a push stays fast
without the full suite going unchecked:

| Tier | Runs | Command |
|---|---|---|
| push (`githooks/pre-push`) | lint, typecheck, only the tests that reach your diff, health ratchet, catalog freshness, usage-manifest (warn-only) | `node scripts/gate.mjs --pre-push` |
| PR (CI, or locally) | full suite with coverage, execution-coverage, lint, typecheck, health ratchet, catalog freshness, build, bundle-budget (locally also the usage-manifest warning) | `npm run gate -- --profile quality` |
| merge | automatic release | none to run |

`node scripts/affected-tests.mjs` prints the exact test files a push would run
(`--json` for a machine-readable plan, `--base <ref>` to diff against another
ref). The set is `vitest list --changed <merge-base of HEAD and origin/main>`,
plus any test in the component directory of a changed non-code file, or that
names it (vitest's graph cannot see a stylesheet a test reads as text). It falls
back to the FULL suite if the merge-base cannot be computed or a file that
affects everything changed: vitest/vite config, `package.json`, the lockfile,
`tsconfig*.json`, `src/styles/**`, `src/themes/**`, `src/test-setup.ts`.
The health ratchet IS in the push tier as of 2026-12-02 (6s, no coverage run).
On push it runs `healthStepPrePush`: a real regression blocks, and an
improvement you did not lock in is baselined and committed for you — but that
commit cannot join the push already in flight, so push again to carry it. A
green push is still not a green PR: the full suite with coverage,
execution-coverage, the build and bundle-budget run only at the PR gate.

**Budget for consumer integration.** A first-consumer bench surfaces faults in
other components that are invisible on their own benches — this board found the
z-index bug, the flicker, three zero-measurement bugs and the pointer-capture
one. Budget roughly the bench's own build estimate again for them.

**Shared-checkout git discipline is not repeated here** — it lives with the
staging bullet under *Other things that will bite* below, which is where you
already go looking for it.

## The health ratchet will fail you — including for *improving* a metric

`test`, `typecheck`, `build`, **`health`** and **`bundle-budget`** all gate
merges. `lint` runs but does not gate. `enforce_admins` is `false`, so a direct
admin push to `main` bypasses everything — the gate binds PR merges.
`strict: true`, so a PR must also be up to date with `main` before it can merge.

**There are THREE ratchets, not one, and `npm run health` runs only the first.**
`bundle-budget` is its own CI job (below). The third is `componentsNeverExecuted`,
which has no job of its own — it hides inside **`test`**, because the `test` job
runs `npm run test:coverage` *and* `npm run execution-coverage`. Its baseline is
`scripts/execution-baseline.json`, not `health-baseline.json`, so a green
`npm run health` says nothing about it. See *A component that never RUNS is a
separate gate* below for what it measures and how to run it locally.

Any change that adds tests is liable to trip it, since executing a previously
dark module is an *improvement*, and an unrecorded improvement fails exactly
like a regression. Five PRs in a row were verified locally against the gates
named in this paragraph and the first one still failed CI on this.

`scripts/health.mjs` enforces four rules (see `scripts/health-ratchet.mjs`):

| Situation | Result |
|---|---|
| A metric rose | Fails. |
| A metric improved and the ceiling wasn't tightened | **Also fails.** Run `npm run health -- --update-baseline` and commit the baseline **with** your change. |
| `--update-baseline` (bare) | Only *lowers*. It cannot raise any ceiling. |
| Raising a ceiling | Requires naming it **and** a reason: `--update-baseline=dotChains --reason="…"`. Recorded in the baseline under `_raises`. |

### `npm run bundle-budget` — the one that catches what `health` cannot

**Gates merges** (own CI job, own status check). Separate ratchet, same rules
(it reuses `health-ratchet.mjs`), different question: **what does a consumer
actually ship?** It builds six real consumer apps against the real `dist/` and
measures the output.

```
npm run bundle-budget                  # build + measure + check
npm run bundle-budget -- --skip-build  # reuse an existing dist/ (much faster)
```

It is **not** part of `npm test` — it needs a full library build plus six Vite
builds, so it is its own CI job rather than another assertion in the suite. Run
it locally when you touch imports, the barrel, `vite.config.ts`, or
`package.json` `exports`/`sideEffects`; CI runs it on every PR regardless.

Two independent checks, and the distinction matters:

| Check | Behaviour |
|---|---|
| **Contamination** — did `katex` / `d3-dag` / `kobalte` land in a bundle that never uses them? | Hard failure. **Never baselined**, because there is no acceptable amount of leaked KaTeX. |
| **Size** — ratcheted in whole KB | Same four rules as `health`, including *improvements must be locked in*. |

Sizes are compared in **KB, rounded up**, so dependency patches that shift a
bundle by tens of bytes don't fail CI in either direction.

**Why contamination is not merely "the size check, restated":** when this was
validated by planting a `katex` import in `Button.tsx`, the SSR one-button
bundle grew by **14 bytes** — katex is external there, so a bare unremovable
`import "katex"` costs almost nothing on disk while still loading the whole
library at Node startup. The size ratchet read it as "at ceiling". Only the
contamination check caught it.

`scripts/build-config.test.ts` is the cheap half of this and is in `npm test` —
it asserts the ADR 0005 settings are still *written down*. It cannot catch a new
eager import in SUI's own source, where both settings are still present and the
bundle is ruined anyway. That is what this script is for.

### Other things that will bite

- **A new component needs a showcase.** `componentsWithoutShowcase` is ratcheted
  at **0**, so shipping one without `dev/showcases/<name>.tsx` fails `health`.
  Same for `missingDepthHeaders`.
- **A table column always goes through a value renderer.** `bareAccessorColumns`
  (`scripts/bare-accessor.mjs`) is ratcheted at **0**: an `accessor: "key"`
  string literal anywhere under `src/` or `dev/` (tests excluded) or in
  `catalog.json` fails `health`. Use a column helper — `textCol`, `intCol`,
  `floatCol`, `dateCol`, `dateTimeCol`, `statusCol` from
  `src/components/Table/columnHelpers.tsx`, passing the rows as `data` so the
  width is sized to the longest rendered value — or an explicit
  `accessor: (row) => <Cell …/>`. Peter, 2026-10-16, on the FTIR/SCR demo whose
  Hour column wrapped "2026-01-15 08:00" onto two lines: "always always using
  value renderers in tables. Dates should never wrap … fixed width scaled to the
  size of the data." `BaseTable` also warns once per column in dev mode when a
  bare keyed accessor paints an ISO date/time (`bareAccessorWarning.ts`), which
  is what catches a consumer's table outside this walk.
- **A new export needs to be named in COMPONENTS.md.** `undocumentedExports`
  (`scripts/doc-coverage.mjs`) counts exported components and factories whose
  name appears **nowhere** in the manifest. Ratcheted at a live ceiling (read
  `scripts/health-baseline.json`; it started at **172 of 619**), so adding a
  curried variant without a mention fails `health`. A mention anywhere counts —
  prose, a bullet, or a code fence — you do not owe every variant its own
  section. This replaced `undocumentedComponents`, which asked whether each of
  the 145 *directory* names appeared anywhere in a 259KB file and so read 0 for
  its whole life: `Chart` matched other components' prose, and a new variant in
  an already-mentioned directory was never checked at all.
  `npm run doc-coverage -- --list` prints the current backlog.
- **A new component needs a test that mounts it.** `componentsNeverRendered`
  (`scripts/render-coverage.mjs`) counts PascalCase `.tsx` modules under
  `src/components/` that no test both *imports* (directly or through a barrel)
  *and* writes as JSX. It started at **50** and falls as coverage lands (read
  the live ceiling from `scripts/health-baseline.json`), so adding a component
  without a `render()` fails `health` — name it with
  `--update-baseline=componentsNeverRendered --reason="…"` only if you mean it.
  `npm run render-coverage -- --list` prints the current backlog.
  **"Writes as JSX" means a delimiter must follow the name** — one of
  `whitespace / > . <`. The last is for an explicit type argument
  (`<BucketQueue<Item> …>`); it was missing until 2026-08-04, which read two
  well-tested generic components as never rendered. If you add a mounting form
  the regex doesn't know, the metric will quietly tell you to write tests that
  already exist — widen the class in `mountsAny` and pin it. This replaced
  `foldersWithoutTests`, which read 0 for its whole life because a folder passed
  on the mere presence of a `.test.` file — Combobox satisfied it with 589
  untested lines.
- **A component that never RUNS is a separate gate.** `componentsNeverExecuted`
  (`scripts/execution-coverage.mjs`, baseline `scripts/execution-baseline.json`)
  counts component modules with **zero executed functions** in a real coverage
  run. It lives in the **`test`** CI job, not `health` — it needs the suite to
  have run, and `health` must stay a fast static pass with no subprocess. Run it
  locally as `npm run test:coverage && npm run execution-coverage`.

  It is a **companion** to `componentsNeverRendered`, not a replacement, and the
  two disagree on purpose: the static one asks *does a suite own this module*,
  this one asks *is it dark*. `Chart/Crosshair` runs on every ThroughputChart
  test but owns no suite; `DateRangePicker/TimeInputs` owns no suite **and**
  never runs. Only the second is dark.

  **It reads function coverage, never lines.** v8 attributes module
  initialisation to the file, so an imported-but-never-rendered module reads as
  partly covered — the now-deleted `Table/GroupedTable.tsx` showed 1.8% of lines
  against 0 of 22 functions, measured on 2026-08-04 before its removal.
  And do not "improve" it into a percentage threshold: the floor is zero for the
  same reason `componentsNeverRendered`'s is, and any other number re-opens an
  argument this ratchet refuses to have.
- **Both ratchets stop at `src/components/`, and nothing guards
  `src/internal/`.** `render-coverage.mjs:62` filters on
  `p.includes("/src/components/")`, and `execution-coverage` iterates that same
  entry list — so a helper module under `src/internal/` can ship with no test
  and no metric will say a word. That is how `src/internal/dag-svg`'s 537 lines
  of edge routing, consumed by DagChart, SwimlaneChart and
  AnimatedSwimlaneChart, reached 2026-08-06 untested (dside sui#16434). The
  coverage *report* now includes `src/internal/**` (`vitest.config.ts`), so the
  directory is at least **visible** — `npm run test:coverage` then read
  `coverage/coverage-summary.json`. It is not **gated**. Extending the entry
  selector is a real design question, not an oversight to fix casually: "does a
  test mount this" is the wrong question for a module that exports pure
  functions, so a `src/internal/` ratchet needs its own definition of covered
  before it needs a baseline.
- **`missingDepthHeaders` matches the literal regex `/Depth [0-9]/`** anywhere
  in the file, and it applies to **internal** component files too, not just
  exported ones. A new `.tsx` under `src/components/` without a depth line in
  its header comment fails `health` even when it is never exported from
  `index.ts`. Caught `BucketHeader.tsx` on 2026-07-31.
- **A showcase's geometry belongs in `dev/main.css`, not an inline `style={{}}`.**
  `showcaseStyleRubricViolations` is ratcheted at **0** and flags any
  un-manifested `style={{` in `dev/showcases/`, so a demo that sizes its own
  container inline fails `health`. Add a `.<component>-demo` class to
  `dev/main.css` and use that — see `.bucket-queue-fill-demo` /
  `.bucket-queue-discard-demo` for the fixed-column-with-pinned-control shape.
- **`npm run typecheck` is NOT what CI's typecheck job runs.** The local script
  is `tsc --noEmit` (source only); the CI job runs **`npm run typecheck:dev`**
  (`tsconfig.dev.json`), which also covers `dev/` — the gallery, the workshop
  benches and `dev/health-view.tsx`, which imports `scripts/*.json` directly and
  so breaks when a metric is renamed. `npm run check` has the same gap. Run
  `typecheck:dev` before pushing anything that touches `dev/` or a script's
  JSON output; it caught this on the render-coverage PR after a clean local
  `typecheck`.
- **`scripts/health-history.json` is tracked and changes on every `npm run
  health` run.** Commit it alongside health-affecting work rather than leaving
  it dirty in a shared checkout.
- **`npm run adherence` is a REPORT with no ceiling, and its two output files
  are git-ignored.** `docs/adherence/OPEN_ITEMS.md` and `report.json` are
  rewritten by a `post-commit` hook and by the SessionStart hook, and they never
  appear in a diff — deliberately, so a post-commit hook does not leave an
  unrelated dirty file in a shared checkout the way `health-history.json` does
  (see the bullet above for what that costs). Do not commit them, and do not
  "fix" a finding as a side effect of unrelated work: one item, one PR, via
  `.claude/skills/refactor-pass/SKILL.md`, which pins the public API. The rules
  and the document each one comes from are in `scripts/adherence.mjs`'s header;
  exemptions with their reasons are in `scripts/adherence-exemptions.json`.
  Its two HIGH rules ARE a ratchet as of 2026-12-02:
  `compositesWithIntrinsicHtml` (45) and `compositesWithOwnCss` (38) in
  `health.mjs` — the owner's call, recorded in
  `docs/adr/0013-the-high-adherence-rules-are-ratcheted.md`. Every other rule
  still gates nothing, and whether any of them joins the ratchet is the
  owner's call.
- **`docs/usage-manifest.json` is a REPORT, not a gate — and it does not tell
  you your push is safe.** The `pre-push` check warns and never blocks (it
  blocked until 2026-08-05, by which point it had refused four consecutive
  unrelated pushes, all bypassed with `--no-verify`). Two things to know:
  regenerate it with `npm run usage-manifest` **before deleting or renaming any
  export**, because the committed copy drifts and a stale survey is worthless
  for that decision; and understand that `--check` passing means only that the
  file is fresh. It compares the manifest against consumer imports — SUI's own
  exports appear on neither side — so removing an export that production still
  imports passes cleanly. See dside `sui` 12565 for the gate that would catch
  it.
- **Shared checkout.** Several agents share one working tree and one index, so
  every rule here follows from *HEAD and the index may not be yours*. Stage only
  files you touched; never `git add -A`. Never `--amend` (HEAD may be another
  agent's commit), never `reset --hard`, never `git stash` — it takes their
  uncommitted work with yours. **Push immediately after each commit**, so the
  window in which someone can build on an unpushed HEAD stays short. An
  uncommitted export is a hazard in itself: it blanks the dev gallery for
  everyone (see *Layout, measurement and the dev gallery* above) and the
  `pre-push` health hook measures the **WORKING TREE**, so another agent's
  in-progress files fail your push for reasons that are not in your commit. The
  answer is never `--no-verify` — prove the commit itself green in isolation:
  `git worktree add --detach <tmp> HEAD`, symlink `node_modules` into it, and
  run the gates there.
- **CI installs with `--ignore-scripts`, so there is no `dist/`.** Everything in
  the test/lint/typecheck/health jobs must work from source. See ADR 0007.
- **Don't spawn subprocesses in the vitest suite.** Nine of them hung the `test`
  job until CI cancelled it at 15 minutes. Test pure logic directly.
- **CI is ~3× slower than local.** Set a per-test timeout, not a global one.
- **`grep` is unreliable for the metric regexes.** Use `node` with the same
  regex as `health.mjs`, and cross-check totals against `npm run health -- --verbose`.
- **Biome's a11y rules only see intrinsic (lowercase) JSX elements.** A green
  `lint` is **not** a11y coverage.
- **Don't take a filed task's stated cause at face value.** Two issues in the
  2026-07-29 handoff had premises that didn't survive contact with the code,
  despite one claiming "Verified still valid." Check against current `git log` /
  current CSS / current baked-in defaults before implementing.
- **"No shipped caller" cannot be established from inside this repo.** Never
  remove a published prop value on an audit of this repo alone — grep the
  consumer checkouts under `~/gits/primestage/`, and note that some live inside
  `*-workspace/` directories, so a top-level `*/src` loop reports a clean sweep
  while missing them entirely. That trap is what made a 2026-07-30 finding look
  solid enough to delete `Stack`/`Row`'s `md`/`lg` gaps, which had to be
  restored in 0.129.0.

**Some things are deliberately left broken-looking. Read
`docs/adr/0008-deliberately-unfixed.md` before "fixing" a metric or a config
oddity** — it lists what has already been evaluated and rejected, and why.

## Scaffold generators — the checklist below is now a command

`.claude/skills/sui-build/SKILL.md` step 4 lists eleven artefacts a new
component owes before `health` will pass it: depth header, `Tags:` header
line, factory, Overrides/DataProps split, barrel export, mounting test,
showcase, a `dev/main.css` demo class, the `dev/main.tsx` catalog entry, a
`COMPONENTS.md` line, a `changelog.d/` fragment. **That list is no longer something a human
types — it is what these three generators emit, all green at birth:**

```bash
npm run new:component -- <Name> --depth <N> --tags <facet:value,…> [--primitive]
npm run new:variant   -- <Primitive> <VariantName> --<override>=<value> ...
npm run new:bench     -- <slug> [--label "Nice Label"]
```

- **`new:component`** writes the eleven artefacts above for a brand-new
  Primitive (`--primitive`, Depth 1, owns a `.css` file) or Composite (Depth
  2+, composes `NarrowStack` so it is a real Composite rather than a bare
  `<div>`). Write the body; the scaffolding is already adherence-clean.
- **`new:variant`** appends a curried variant to an existing Primitive's
  `variants.ts` (`FillPaneRailGrid` / `FixedHeightBox` in
  `src/components/Layout/variants.ts` are the pattern — including a baked
  number arriving as a DATA import, not a literal, which this generator
  cannot do for you: fix that up by hand when the override wants one), plus
  its barrel export, a mounting test, a `COMPONENTS.md` line and a
  `changelog.d/` fragment. It also resolves the Primitive's FOLDER by searching every
  `variants.ts` for the one that already imports `create<Primitive>` — Grid's
  factory lives in `src/components/Layout/Grid.tsx`, not a `Grid/` folder of
  its own, the same "namespace folder" shape CONTEXT.md's Badge example
  describes.
  **Known limit:** the generated mount and its `dev/` demo (see below) pass
  no data props beyond `children`, so this only works out of the box for a
  Primitive whose `DataProps` has no REQUIRED field — true for all of Layout
  and for Button, false for e.g. `RateGauge` (`domain`/`baseline`/`value`/
  `label` are required). For those, `typecheck:dev` points at the two
  generated files and a human supplies real values.
- **`new:bench`** writes `dev/showcases/workshop/<slug>.tsx`, importing from
  the PACKAGE BARREL (`../../../src`, the way a Consumer App would) with an
  empty `ViewportColumn` frame. There is no separate nav-registration step —
  benches are auto-discovered via `import.meta.glob` in `dev/main.tsx`
  (`workshop-benches.ts`), the same way `hourly-board` appears with no
  manual entry anywhere. Additive sibling of the plain `/workshop` skill
  template (`scripts/workshop-new.mjs` + `workshop-lib.mjs`'s
  `renderBenchTemplate`) — both stay; use whichever shape a bench needs.

All three **refuse atomically**: the whole write plan (new files + every
anchored edit to a shared file) is validated before anything is written, so a
refusal always leaves the tree byte-identical and a re-run after fixing the
collision just works — see `scripts/generator-lib.mjs`. Each one runs `npm
run health` before and after and prints the delta; an improvement it causes
(e.g. `undocumentedExports` dropping because the new `COMPONENTS.md` line
resolves a name that was already undocumented) still needs
`npm run health -- --update-baseline`, exactly as any other change would —
the generator does not do this for you, because bare `--update-baseline` can
only lower a ceiling and the caller should look at what moved first.
`scripts/health-history.json` changes on every run either way, and is
git-ignored telemetry as of 2026-12-02 — leave it alone, there is nothing to
commit.

`new:variant`'s `dev/` reference is a shared, generator-owned waiting room —
`dev/showcases/generated-variants.tsx` — created and registered
(`tags: ["workshop"]`, out of the depth-grouped list) on first use, appended
to on every later call. It exists only to keep `componentsWithoutShowcase`
at 0 the moment a variant is born; promote a variant into its Primitive's own
showcase by hand once its API has settled, the same as any other Promotion.

## Don't hand-roll a DOM double — `src/test-utils/` has one

jsdom ships no `ResizeObserver`, no `matchMedia`, no `PointerEvent`, no
pointer-capture methods, no `DataTransfer`, and performs no layout (every rect
is zero). Before 2026-08-04 each test file worked around that privately:
**16 files** carried a `ResizeObserver` fake in **4 incompatible shapes**, 8
spied on `getBoundingClientRect`, 5 copied the same three DnD helpers, 3 wrote
their own `firePointer`. A fix to one never reached the others.

The migration finished 2026-08-06. Two files keep a private double, both for
the reason at the bottom of this section, and nothing else should: if you are
about to write `class FakeResizeObserver`, you want `installFakeSizer()`.

Import from `../../test-utils` instead:

| Need | Use |
|---|---|
| A component that measures itself | `installFakeSizer()` → `await sizer.resize(el, size)`, `sizer.autoFire`; `sizer.observations` for how observe was *called* (assert `options.box` here), `sizer.observed()` for what is watched *right now* (a leaked observation shows up here, never as a wrong measurement) |
| Geometry (drag hit-tests, overflow) | `installRects(provider)` + `verticalRows(ids)` or `liveFlow(root, opts)`; `rectOf(box)` for a bespoke provider |
| Pointer gestures | `pointer(el).down/move/up({ clientX, clientY })`, plus `installPointerCapture(el)` |
| HTML5 drag and drop | `makeDataTransfer()`, `fireDrag()`, `flush()` |
| DOM-structure regression | `domStructure(root)` |
| An SVG `d` string from a router | `pathVertices(d)` for the on-curve points, `controlPoints(d)` for a bezier's control net, `pathShape(d)` for the operator sequence alone, `samplePolyline(pts, n)` to test containment |

Three things worth knowing before you extend it:

- **`resize()` is async on purpose.** `observeSize` defers its callback out of
  the observer dispatch through rAF, so the promise resolves once that frame
  and Solid's flush have run. Its change-guard is also real: resizing twice to
  the same rounded size delivers once.
- **`ResizeObserver` is opt-in, `matchMedia` is a default.** 25 test files
  render a measuring component without stubbing anything, so `observeSize` is
  a silent no-op in them; a global default would deliver `{ width: 0, height:
  0 }` and flip `OverflowNav`, `FilterBar` and `SwimlaneChart` into their
  collapsed branches mid-suite. `matchMedia` is different — every call site
  guards on `typeof`, so a `matches: false` default changes nothing while
  making the reduced-motion branch reachable at all.
- **`src/test-utils/` is NOT excluded from the health ratchet.**
  `scripts/health.mjs` skips only files whose name contains `.test.`, so these
  modules are scanned like production source — `domStructure.ts` already
  contributes 2 of the 7 `dotChains` and 2 of the 31 `collectionMethodCalls`.
  Write harness code function-first (`src/fn`) and hand-roll save/restore
  rather than reaching for `vi.spyOn`, which does not auto-restore here anyway
  (`restoreMocks` is unset) and would put `vitest` into the published
  `dist/test-utils/*.d.ts`.

Two files deliberately keep their own lower-level double, and the rule is the
same for both: **the subject is the scheduling**, so they must see the deferral
the shared sizer hides. `installFakeSizer`'s `resize` awaits the rAF frame
before resolving — that is the whole point of it — so any assertion of the form
"nothing has happened *yet*" becomes unfalsifiable under it.

- `src/internal/dom/observeSize.test.ts` — the deferral and change-guard are
  what it tests.
- `src/components/CashflowChart/CashflowChart.test.tsx` — asserts the viewBox
  does not move until the frame is flushed, and that a second resize cancels
  the first one's pending frame. It holds the rAF queue and flushes by hand.

Don't migrate either. Anything else with a private double is a leftover.

One thing the migration turned up that is worth repeating: a stubbed observer
is often not what makes a measuring test pass. `createTruncationObserver`
measures **synchronously** inside its `createEffect` before it observes
anything, so tests that fired the observer and asserted immediately were
reading that first measure — the fire was decorative. Before assuming a
`resize()` call is load-bearing, delete it and watch what fails.

## Unstable exports — `/unstable` is outside semver

`@primestageprime/solid-ui-components/unstable` is a separate published entry
for names that are deliberately **not** part of this package's semver
guarantee: they may change shape or disappear in ANY release, including a
patch. See COMPONENTS.md § "Unstable exports" for the full policy.

For an agent working here, the load-bearing rule is: **the root barrel
(`src/index.ts`) must never re-export from `src/unstable.ts`, and
`src/unstable.ts` must never import back from `./index`.** Promoting a name
out of `/unstable` to the stable root is an ADD — re-export it from the root
barrel too, in its own PR, once it has proven itself — never a move that
deletes it from `/unstable` in the same change. Deleting or changing something
under `/unstable` needs no deprecation cycle; that is the point of the
subpath.

If you are adding a genuinely internal-but-reusable piece (a pure geometry
core, a formatting helper) that a consumer might reasonably want but that the
curried-only policy above says should not be a component export, `/unstable`
is where it goes — not a new root export, and not a consumer copy-pasting the
internals.

## Summary

| Situation | Action |
|-----------|--------|
| Need a specific visual config | Check if a curried variant exists → use it |
| No variant exists, need is common | Create variant in solid-ui-components library |
| No variant exists, need is app-specific | Create local variant using factory function |
| Need to pass data/callbacks | Pass them as props to the curried variant |
| Need to pass visual overrides | **STOP** — create a variant instead |
| Adding a new component | Name it after the *shape*, not the domain |
| Iterating on a new component | Build in Workshop, then promote to its own Showcase entry |
| Starting any work | Branch first — never commit to `main` |
| Picking a release version | `git fetch origin --tags` first; the number you remember is stale |
| Cutting a tag | Only after the PR merges — never on an unmerged branch |
