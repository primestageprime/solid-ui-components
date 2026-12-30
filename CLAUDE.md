# CLAUDE.md

Repo-specific guidance for Claude Code. Project-wide docs live in `CONTEXT.md`,
`AGENT_GUIDE.md`, `STYLE_GUIDE.md`, and `DESIGN_LANGUAGE.md`.

## Persona: every session here is Veronica

Every Claude session and subagent working in this repo works as Veronica, the design system manager.
Her persona (`~/.claude/worker-style-guides/design-system.md`) is loaded into every session and subagent
by `scripts/veronica-context.sh` (SessionStart and SubagentStart hooks in `.claude/settings.json`). An
`@` import can't do this, because Claude Code skips imports from outside the repo. When the persona and a skill or
agent brief in this repo disagree, the persona wins. It is generated in singularity (`personae/veronica`),
so change it there, not here (Peter, 2026-11-06: "I want every SUI session to use veronica").

## Prototypes are SUI-only clickable Claude pages

Adlai, 2026-12-18: "I'm going to build you a clickable prototype using only SUI
components so that when we come to an agreement, I can remaster this to code
using just SUI components without a gap."

**Any new page, or any change to a page's layout or components, follows the
`sui-page-design` skill** (`.claude/skills/sui-page-design/SKILL.md`; Adlai,
2026-12-21). Its starter kit is `prototypes/page-kit/`; its first worked run is `prototypes/timeline/`.

- A UI prototype is a claude.ai artifact he clicks through and comments on,
  composed only from SUI's public components and tokens, running SUI natively
  in Solid from this repo's `staging` branch. Sample data only.
- Not hand-written HTML/CSS look-alikes, and not a workshop bench.
- Where SUI lacks a look or a behaviour, fix SUI (a prop, variant or token
  step), never a one-off style. Show a missing component as a visible gap.
- Strict on structure, loose on pixels: take the nearest system step.

## Which skill — one winner per request

Several skills answer the same sentence. Pick from this table, not by name
match, and read no further than the row you need.

| You say | What runs |
|---|---|
| design a page; change a page's layout or components; prototype this screen | the `sui-page-design` skill |
| design one component; redesign or nitpick an existing one | the `sui-component-design` skill |
| turn this sketch into a bench; mock up X in SUI on a bench | the `sui-composer` agent — it makes its own bench |
| give me a bench; list benches; remove a bench | `/workshop` (`npm run new:bench -- <slug>` is the one-liner for a new one) |
| which component should this region use? | `/design-options` |
| break this bench into components | `/sui-build <bench>` |
| export this one component | `/promote <Name>` |
| fix an adherence item | `/refactor-pass <ADH-id>`; a flex/grid CSS item goes to `layout-purity-refactor` instead |
| design or mock a screen with a theme; change a theme, `Text.css` or a preview | the `design-system` skill |
| `npm run find` missed a component that exists | `/sui-find-promote` |
| release it; ship it; cut a version | **nothing.** Merge the pull request |

Four things the table cannot fit:

- **`/promote` needs a folder.** The component must already live at
  `src/components/<Name>/`. Still inline on a bench? That extraction is
  `/sui-build` Step 4, which is where the generator runs.
- **Never hand-build a new component.** `npm run new:component` writes the
  twelve artefacts and regenerates the derived indexes. See `AGENT_GUIDE.md`
  § *Scaffold generators — the checklist below is now a command*.
- **Never bump a version and never tag.** `release.yml` cuts the minor after a
  merge to `main`; only a patch or a major is hand-cut. A pushed tag fires the
  publish, and it is the one step with no cheap undo.
- **Spawning any UI subagent**, here or in a consumer repo: splice
  `sui-agent-brief` into its prompt before the task-specific brief.

## Unreleased work goes to `staging`

Several threads work on SUI at once. Each one pushes one commit per change to the
shared `staging` branch with `npm run push:staging`, with no pull request per
change. Prototypes build from `staging`. One draft pull request from `staging` to
`main` is the release, and it is merged only when Adlai asks. It carries the label
`ready for batch`, which stands for everything on `staging` and is no approval.
SUI work that must wait before it goes to `staging` gets a draft pull request into
`staging` with the same label. Read `docs/staging-flow.md` before your first push.

## Agent skills

### UI subagent brief

`.claude/skills/sui-agent-brief/SKILL.md` — splice into the top of any UI
subagent's prompt (SUI or a consumer repo) before the task-specific brief;
covers the composition axiom, the push-back gate, the build loop, and the
trap list.

### Consumer apps

`CONSUMER_AGENT_GUIDE.md` is the guide for agents that work in an app that
uses SUI. It ships in the npm package with `catalog-index.md`, so each app
reads the copy that matches its installed SUI version. Keep it short and
keep it in step with § *The #1 Rule* and § *The #2 Rule* in `AGENT_GUIDE.md`.

### Composing a prototype from a requirement

`.claude/agents/sui-composer.md` — spawn this agent to turn a requirement (a
sketch description, a screen brief, a user story) into a static prototype on
a workshop bench, one region at a time, stopping for the owner's reaction after
each. Never for promoting a settled bench (`/sui-build`, `/promote`) or for
consumer-repo work.

### Design system

`design-system/` holds one generated design system per theme, built from
the source by `npm run design-system`; the repo is its only source. The
`design-system` skill (`.claude/skills/design-system/SKILL.md`) runs each
task: design or mock a screen; change a theme, `Text.css` or
`DESIGN_LANGUAGE.md` (regenerate in the same commit); add a theme or a
component preview; or publish a copy to a Claude account. The full guide is
`docs/design-system.md`.

### Issue tracker

Tasks are tracked ad hoc in-session for now — there is no external tracker
directive. Pull requests live on GitHub.

### Domain docs

Single-context layout — `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Handoffs

`docs/handoffs/` holds plans a fresh agent can pick up — in-flight work with its
measurements and blockers already established, so nothing gets re-derived.
Sometimes that work spans SUI and a consumer repo.

A handoff is deleted once its tasks land, and anything worth keeping long-term
moves to `docs/adr/` first.

**Before starting substantial work in this repo, read:**

- `AGENT_GUIDE.md` § *The health ratchet will fail you* — the ratchet, CI and
  showcase/test/depth-header rules that will otherwise fail your PR.
- `docs/adr/0008-deliberately-unfixed.md` — what is deliberately *not* to be
  "fixed", and why. Check it before driving any metric to zero.
- `AGENT_GUIDE.md` § *Unstable exports* / `COMPONENTS.md` § *Unstable exports*
  — before adding to or promoting from `/unstable`, or exporting something
  from the root that belongs there instead.

## Conventions — how SUI does common controls

Every PrimeStage SolidJS app (thorcasting-ui, jtf-ui and the rest) builds
its UI from SUI, and each app's CLAUDE.md points here. The aim is that the
same kind of control always looks and behaves the same, in every app, without
anyone spelling it out in a brief. When you need a control, do it the way SUI
already does it. Don't invent a new pattern.

### Finding the component

1. `npm run find -- "<what it does>"` (search by what it does, not by the name
   you imagined; needs `npm install`). Or read `catalog-index.md`: one line
   per component, `variants:` lists its curried names.
2. Take the **largest** component that covers the need: a strip before its
   fields, a table before table parts, `FilterableTable` before `BaseTable`.
3. Copy an existing usage. The showcase (`dev/showcases/`, `npm run dev`) and
   the apps' call sites show how a component is meant to be wired.
4. Apps use **curried variants only**: never a `create*` factory, a `style`
   prop, raw HTML or a CSS file. A variant that's missing is added here.

### Which component for which input

| Need | Use |
|---|---|
| How much: one amount, a min/typical/max range, or units x price | `AmountStrip` and its variants (`HoursAmountStrip`, `SeatsAmountStrip`, …) |
| Hourly pay (rate, hours a week, derived annual) | `HourlyWageAmountStrip` |
| When it pays (annual … once, with its anchor day) | `CadenceStrip` |
| A start/end window, either side open | `WindowStrip` (`StartWindowStrip`, `EndWindowStrip`) |
| How a count grows each period | `GrowthStrip` |
| A name or label | `LabelStrip`, or `NameInput` alone |
| A money field on its own | A sized `CurrencyInput10K` / `1M` / `100M` / `1B`, named by the ceiling |
| Money whose arrows step by a set amount | `CurrencyInputByOnes` / `ByTens` / `ByHundreds` / `ByThousands` / `ByScale` |
| A count on its own | `CountInput100` / `CountInput10K` |
| Any other bounded number | `ThemedNumberInput` with `maxValue` |
| A headline figure edited in place | `BigNumberInput` |
| min/typical/max money outside a strip | `RangeAmountGroup` |
| "Every N days/weeks/months" | `IntervalInput` |
| A bounded value where the position matters | `Slider` (prints its own value; `editable` to type it) |
| Typed readouts in a slider's `valueLabel` | `SliderField` (with `prefix` / `suffix` for the unit) |
| A vertical value with an allowed range and a prior mark | `MarkedSlider` / `ContinuousMarkedSlider` |
| On/off | `Toggle` / `TruthToggle`; `Checkbox` or `CheckboxField` for checklists |
| One of a small fixed set | `SegmentedInput` / `SegmentedControl` |
| One or many from a list | `Select`; `Combobox` to search or create; `Dropdown` for an editable name that also picks |
| A filter by category | `MultiSelectFilter`; text search is `QuickFilter` |
| A date, or a date range | `DatePicker`, `DateRangePicker` |
| Days of the week or month, months of the year | `DayOfWeekPicker`, `DayOfMonthPicker`, `MonthOfYearPicker` |

Rules these share:

- **A number field never stretches to fill its column.** It is sized to the
  widest value it can hold (`internal/fieldWidth`), so it states its ceiling:
  a sized variant, or `maxValue`. Its digits are tabular.
- **Arrows move one step; Shift and PageUp/PageDown move 10×.** A money field
  people step with the arrows uses a stepped variant (`CurrencyInputBy*`), so
  an arrow never makes a stray one-cent edit.
- **Check a field's unit before wiring it.** The strips edit integer cents
  (`AmountValue`, `HourlyWageValue`); a `Slider` keeps the caller's own units
  and formats nothing itself, so the caller passes `format`.
- **A range is `start` / `end`** in props, and start never passes end.

### Chips, disclosure and removal

- A free-text or `key:value` tag, removable: `TagPill`. A status enum:
  `StatusChip` (editable) or `StatusChipDisplay`. A count with a label:
  `CountChip`. A row of many chips or compact controls sits in `ChipGrid`.
- Collapse: `CollapsibleSection` for a section, `CollapsiblePanel` for a
  side rail, `HeightReveal` for an animated body. The chevron is a
  `DisclosureButton` with a `chevron-*` `Icon`, `aria-expanded` and an
  "Expand X" / "Collapse X" label; a row with nothing to disclose keeps the
  slot with `ReservedDisclosureButton` so labels line up.
- A glyph-only action in a row (remove ✕ is `Icon name="close"`):
  `GlyphSlotGhostButton`, or `ReservedGlyphSlotButton` to hold the space when
  there is no action. `IconOnlyButton` for a standalone icon action.

### Layout

- `Stack` / `Row` and their curried variants (`SpreadRow`, `WrapRow`,
  `ActionWrapRow`, `FillColumn`, `ViewportColumn`, …). Never a `style` gap.
- Blocks that sit side by side and stack when narrow: `AutoStackRow`, or
  `FormComposite` for a form built that way. A strip lays out horizontally
  and wraps when the row is full.

### Adding a missing piece

Missing pieces are added **here**, never built in the app:

1. Check for overlap first: `npm run find`, plus the composed components the
   app already has. Prefer a variant of an existing component to a new one.
2. Scaffold with `npm run new:variant` / `new:component` / `new:bench`, export
   from `src/index.ts` (or `/unstable`), and name it by shape, not domain.
3. A new component or variant waits for Peter's confirmation (AGENT_GUIDE
   § *The #2 Rule*). A variant of an existing factory for a real app screen
   is the normal path; a new Primitive needs the 3-line justification.
