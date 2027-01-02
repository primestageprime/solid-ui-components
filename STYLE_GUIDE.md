# Component Architecture Style Guide

## Folder naming

A component folder name should match either:

1. The single component it exports (`Button/Button.tsx`, `ConversationTree/ConversationTree.tsx`), or
2. A category that holds 2+ related components (`Layout/Stack.tsx,Row.tsx,Box.tsx`, `Table/BaseTable.tsx,SelectableTable.tsx,FilterableTable.tsx`).

**Anti-pattern:** a category folder with one component (e.g. `Badge/StatusBadge.tsx`, `Card/RemovableItemCard.tsx`, `DragDrop/QuadrantGrid.tsx`, `Selector/SidebarSelector.tsx`). These predate the convention and will be renamed in the next major. Don't introduce new ones — either use the singleton convention (folder = component name) or move siblings into the category.

The folder name doesn't show up in consumer imports (everything routes through the package root), so the cleanup is internal cosmetics.

## Layer Definitions

### Atomic Components
- Own their CSS file (BEM naming: `.component-name`, `.component-name--variant`)
- Contain base TSX + style only
- **Must NOT** import or render other Atomic or Layout components
- May define curried variants via a sibling `variants.ts` file using factory functions (`createText`, `createSurface`, etc.)
- Examples: Text, Surface, Button, Icon

### Layout Components
- Own their CSS file
- Contain base TSX + style only
- **Must NOT** import or render other Atomic or Layout components
- May define curried variants via a sibling `variants.ts`
- Examples: Stack, Row, Box

### Depth 2+ Components (Composites)
- **Zero CSS files** — all visual styling comes from Atomic/Layout variants
- **Renders no intrinsic (lowercase) elements and no third-party primitives; if
  a Composite needs a mark no Primitive draws, the answer is a new justified
  Primitive, not markup in the Composite**
- Compose from curried variants of Atomic and Layout components
- Use `Dynamic` + lookup maps for variant selection where applicable

**The axiom (Peter, 2026-09-17): no component above Depth 1 contains anything
but existing SUI components.** No raw HTML/SVG elements, no CSS file, no inline
style, no third-party primitives — those live only in Depth-1 Primitives. The
whole point of SUI is composition: enough curried components exported that
complex components assemble like lego blocks instead of being hand-built every
time. This is the target, not a description of the current tree — 31 components
whose own header declares Depth 2+ still import their own CSS file, and the
direction is to migrate them (see
[`docs/BEST_PRACTICES.md` §1](docs/BEST_PRACTICES.md#1-two-layers-primitives-and-composites)
and `docs/adherence/OPEN_ITEMS.md`). A new component or variant needs a
justification that no existing component can do the job — see the push-back
protocol in [`AGENT_GUIDE.md`](AGENT_GUIDE.md#the-push-back-protocol--before-you-create-anything).

## Depth Rules

**Depth = N+1, where N is the highest depth of any component it contains.**

Atomic and Layout components are **Depth 1** (they own CSS and compose no other components).

| Contains highest-depth of… | Resulting depth |
|---|---|
| Only Atomic/Layout (Depth 1) | **Depth 2** |
| A Depth 2 component | **Depth 3** |
| A Depth 3 component | **Depth 4** |

This applies at every level — individual components AND modules:
- A **component** that renders a Depth N child is Depth N+1.
- A **module** (file exporting multiple components) inherits the depth of its highest-depth export. If a module defines Depth 2 sub-components (e.g., DataList defines DTable, DD, Badge — each wrapping Atomics), the module itself is **Depth 3**.

**Example:** DataList defines `Badge` (wraps StatusBadge → Depth 2) and `DTable` (wraps KVTable → Depth 2). DataList module = Depth 3.

## Layout Purity

**No component may own box-model geometry.** Rows, columns, gaps, alignment,
spreads, fills, scrolls, and pinned edges are expressed by **composing Layout
components** (`src/components/Layout`: the `Stack`/`Row`/`Box` factories and
their curried variants — `TightStack`, `SpreadRow`, `ClusterRow`, `GrowBox`,
`FillColumn`, `ScrollColumn`, `TagRow`, and the rest of `variants.ts`) — **never**
via `display: flex | grid`, `gap`, `justify-content`, `align-items`,
`align-self`, `flex-*`, `place-*`, `row-gap`/`column-gap`, or `overflow` in a
component's own CSS or inline `style={}`.

The Layout family owns the arrangement vocabulary in one place. When a component
hand-rolls its own flex/grid wrapper it forks that vocabulary: gaps drift off
the 4px scale, alignment logic is duplicated, and a change to how the app spaces
things means grepping every CSS file instead of editing one variant. This is the
same single-place-ownership principle as [The #1 Rule](AGENT_GUIDE.md) (visual
config lives in curried variants), applied to geometry.

### Exemptions

Three categories are exempt — everything else migrates:

1. **`layout`-tagged components** — the Layout family itself (`Stack`, `Row`,
   `Box`, `AppShell`) **plus** `ThreePanelLayout`, `Page`, `ScrollRegion`,
   `BucketQueue`, `StaticSplitLayout`, `Section`, `CollapsiblePanel`,
   `Modal`, `BottomSheet`, and `ButtonGroup` (the last DEPRECATED-as-such — see
   ruling 5 below). These
   components **are** the arrangement vocabulary — they are allowed (and
   required) to declare flex/grid/overflow/positioning directly.
2. **svg / canvas rendering** — charts and their render primitives may position
   freely (the SVG coordinate system is their layout engine, not the box model).
3. **overlay controls** — components that anchor a floating surface (`Toast`,
   `PopoverMenu`, `Dropdown`, `Tooltip`, and the popover portions of `Select`,
   `Combobox`, `DatePicker`, `DateRangePicker`, `MultiSelectFilter`) keep their
   `position: absolute | fixed` anchoring **only**. Their internal rows and
   columns still migrate to Layout compositions.

### When a geometry has no Layout variant

**Add the named variant to `Layout/variants.ts` first, then compose it.** A
missing variant is the finding, not an excuse for an inline style. Each new
variant gets a role-named export and a comment on when to use it (see the
existing `FillColumn` / `ScrollColumn` / `PaneRow` entries for the idiom). Note
the usual guardrail: expanding the underlying `Stack`/`Row` *scales* (new `gap`
token, new `align` value) still requires the owner's sign-off per
[The #2 Rule](AGENT_GUIDE.md) — a new *composed variant* over the existing scale
does not.

### Child arrangement vs intrinsic element styling

Migrate **child arrangement** — a wrapper that lays out multiple children in a
row/column/grid. Leave (but note) **intrinsic element styling** — a
self-contained atom centering its *own* single label, e.g. a pill or icon
button with `display: inline-flex; align-items: center` on the element that
renders the glyph/text. Don't force an absurd one-child `<Row>` wrapper around a
pill just to satisfy the letter of the rule; the target is duplicated
*arrangement* vocabulary, not every `inline-flex`.

**This carve-out is Primitive-scoped (Depth 1) and is about CSS, not markup.**
It permits an *existing* Primitive to keep the `inline-flex` that centres its
own glyph. It says nothing about a Composite: a Composite owns no CSS file at
all and renders no intrinsic element to style, so there is nothing for the
carve-out to apply to (see *Depth 2+ Components (Composites)* above).

### Rulings on the hard cases (Peter, 2026-07-14)

Four situations that have no obvious Layout home were adjudicated:

1. **Pseudo-element layout chrome (`::before`/`::after` with `flex`, etc.):**
   replace the pseudo-elements with **real elements** (e.g. a `GrowBox` rule
   line) one at a time, verify the render is visually identical, and keep the
   change only if it holds up. Fall back to BLOCKED-with-reason only if a
   faithful real-element replacement genuinely can't match. Rationale: deeper
   components shouldn't have to think about styling or accidentally override it.
2. **Off-scale gaps: snap to the scale — always (final, 2026-07-14; scale
   widened 2026-07-31).** The `Stack`/`Row` gap scale is `xs`(4px)/`sm`(8px)/
   `md`(12px)/`lg`(16px). **Every** off-scale gap snaps to the nearest existing
   step, even when the change is visible: `6px`→`sm`, `10px`→`md`, `20px`→`lg`.
   `12px` and `16px` are now exact steps rather than snaps. There is no ±2–4px
   tolerance gate and nothing blocks on gap size. Note each snap in the commit
   message so visual diffs are attributable. (`Grid` and `AutoStackRow` carry
   the same `md`(12px) step; they always did, which is why "the scale is
   `xs`/`sm`" was only ever true of `Stack`/`Row`. `Sidebar` and
   `ProportionalStack` remain `xs`/`sm`.)
3. **Missing 2-D / responsive layouts: add the primitive.** Two shipped:
   `AutoStackRow` + `AutoStackItem` (responsive side-by-side → stacked via a
   `breakWidth` prop — the "holy-albatross" behavior) and `Grid` + the
   `LabelValueGrid` variant (`minmax(label, max-content) 1fr`). Compose these
   instead of hand-rolling `flex-basis` calcs or `display: grid`.
4. **Clipping/masking `overflow: hidden` is NOT an intrinsic carve-out.** Route
   it through Layout: compose the `ClipBox` curried `Box` variant
   (`overflow: hidden`) wherever a component clips for a collapse animation or a
   progress/bar mask. There is no "overflow is fine here" exception.
5. **ButtonGroup is `layout`-exempt but DEPRECATED-as-such (2026-07-14).** Its
   job is arranging child buttons, so it joins the exempt list and its internals
   may use base `Row`/`Stack`. But its runtime `gap`/`orientation` props are
   legacy: add curried variants (`HButtonGroup`/`VButtonGroup`) so new call sites
   have the pure path, keep the existing runtime API working unchanged (zero
   breaking changes), and let consumers migrate opportunistically.

### Migration posture

Forward + opportunistic: new components must comply from the start; existing
ones migrate via the `layout-purity-refactor` skill
(`.claude/skills/layout-purity-refactor/SKILL.md`), one component per commit,
each verified visually identical before moving on.

**Status: the initial migration is COMPLETE (2026-07-14).** Every component in
the inventory reached a terminal disposition — DONE (geometry composed from
Layout variants), AUDITED-INTRINSIC (self-contained widget arranging its own
prop/data-derived parts), or EXEMPT-AS-LAYOUT (the Layout family + genuine
full-height scroll plumbing + genuine 2-D grid matrices). The full inventory,
the vocabulary the migration added, and the standing keep-vs-migrate
discriminators live in
`docs/superpowers/plans/2026-07-14-layout-purity-migration.md` › *Migration
complete*. New components still comply from the start.

**AUDITED-INTRINSIC is a grandfathered disposition, not a standing
permission.** It was recorded for components that already existed at the
2026-07-14 migration, at any depth — several carriers are Depth 2+
(`WeekCalendar`, `ServiceHealthDot`, `QuadrantGrid`, `GapCell`). It settles the
*layout-purity* question for that component's *existing* CSS and nothing more:
it does not authorise a new Composite to own a CSS file, an inline style, or
intrinsic markup. New components comply with the composition axiom from the
start, and the grandfathered ones are migration backlog tracked in
`docs/adherence/OPEN_ITEMS.md`.

## Prop Architecture: Overrides vs Data

Every component has two categories of props:

### Override Props (library-internal)
Visual/layout configuration: `variant`, `size`, `padding`, `radius`, `bg`, `borderColor`, `gap`, `direction`, `align`, `class`, `style`, etc.

These are **static decisions** — they define what a component looks like. They should be set once at definition time via curried variants, not passed dynamically at render time.

### Data Props (public contract)
Reactive data and callbacks: `children`, `onClick`, `active`, `disabled`, `value`, `onChange`, `label`, etc.

These are **dynamic** — they change based on application state.

### The Split

```tsx
// Inside the library — full prop type with overrides
interface SurfaceInternalProps extends JSX.HTMLAttributes<HTMLDivElement> {
  // Overrides
  padding?: "none" | "sm" | "md";
  radius?: "none" | "sm" | "md";
  bg?: string;
  borderColor?: string;
  interactive?: boolean;
  direction?: "row" | "column";
  align?: "start" | "center" | "stretch";
  gap?: "none" | "xs" | "sm" | "md" | "lg";
  minWidth?: string;
  maxWidth?: string;
  // Data
  children?: JSX.Element;
  active?: boolean;
  class?: string;
}

// Override type — what the factory accepts
type SurfaceOverrides = Pick<SurfaceInternalProps,
  "padding" | "radius" | "bg" | "borderColor" | "interactive" |
  "direction" | "align" | "gap" | "minWidth" | "maxWidth"
>;

// Data type — what the curried component exposes
type SurfaceDataProps = Omit<SurfaceInternalProps, keyof SurfaceOverrides>;

// Factory returns a component typed with ONLY data props
function createSurface(overrides: SurfaceOverrides): Component<SurfaceDataProps> {
  return (props) => <Surface {...overrides} {...props} />;
}
```

### Why This Matters

When client apps use curried variants, TypeScript prevents them from passing override props:

```tsx
// ✅ Correct — only data props
<InteractiveCard active={isSelected()}>
  <TextLabel>{item.name}</TextLabel>
</InteractiveCard>

// ❌ TypeScript error — 'padding' is not in SurfaceDataProps
<InteractiveCard padding="sm" active={isSelected()}>
  <TextLabel>{item.name}</TextLabel>
</InteractiveCard>
```

If a client app needs a different visual configuration, the correct action is to create a new curried variant in the library — not to pass override props inline.

## Curried Variants

If an Atomic or Layout component is configured with **static arguments** (non-reactive props known at definition time), it should be a **curried variant**.

```tsx
// Good — static config curried at definition time
export const InteractiveCard = createSurface({
  padding: "sm", radius: "sm", interactive: true,
  bg: "rgba(0,168,204,0.05)", borderColor: "rgba(0,168,204,0.3)"
});

// Good — only reactive data passed at render time
<InteractiveCard active={local.active}>
  <TextLabel>{local.title}</TextLabel>
</InteractiveCard>
```

**Higher-level composites should only provide:**
- Data bindings (reactive signals/props)
- Event callbacks
- Conditional rendering (`<Show>`, `<For>`)

They should NOT pass static styling props to curried variants at render time.

### Creating New Variants

When you need a visual configuration that doesn't exist:

```tsx
// In solid-ui-components/src/components/Surface/variants.ts

// Add your new variant
export const HabitCard = createSurface({
  padding: "md",
  radius: "md",
  bg: "rgba(245,158,11,0.05)",
  borderColor: "rgba(245,158,11,0.2)",
  interactive: true,
});
```

Then export it from `index.ts` and use it in your app. Never inline the same visual config repeatedly.

## Variant Surface: keep it minimal

Build a new component with the **minimal set of variants the current use case
actually needs** — not the full matrix of sizes, colors, and modes it *could*
support. A round 56px button used in one place is `Fab({ icon, label })`, not
`Fab({ icon, label, size, variant, anchor, offset })`.

**Why:** Every prop is a public contract you must keep working, test, document,
and reason about — and most speculative variants are never used. Unused variants
are the "joseki" of component work: low-risk, well-understood, and deferrable.
Adding them up-front spends effort on the certain to avoid the uncertain, and a
wide surface makes the component harder to change later (every option multiplies
the states you must preserve).

**How to apply:**
- Start from the real caller. Ship only the props it needs.
- When a second use case appears that genuinely differs, *then* add the variant
  (and prefer a curried variant over a new prop where the config is static — see
  above).
- A single fixed size/color is fine; it inherits sensible behavior from the
  composed primitive (e.g. a `Fab` with no `variant` gets Button's default hover
  for free).

**Expansion is gated.** This is the same principle as *The #2 Rule* in
`AGENT_GUIDE.md`: start with one variant and expand only on real demand. Growing
the set of variants/sizes/tokens/props requires confirming with the owner first
(why + why important), and **test-only / showcase-only usage does not count as
demand** — only a shipped consumer does. This is why `Surface`
`padding`/`radius` are `none`/`sm`/`md`, and why `OverflowNav.gap` stays
`xs`/`sm` even though the `Row` it forwards to accepts more.

**The gate cuts both ways, and `Stack`/`Row` gaps are the cautionary tale.**
They were trimmed to `xs`/`sm` on the finding that no one used `md`/`lg`, then
restored on 2026-07-31 when that finding turned out to be an artifact of where
the audit looked: `thorcasting-ui` had forked the primitives into a local
inline-style shim rather than lose the steps, and `jtf-ui` had a
`createSurface({ … gap: "md" })` silently rendering at 8px. **For a published
library, "nothing depends on this" cannot be established from inside this
repo** — grep the consumer checkouts before removing a prop value, the same way
you would before adding one.

## List Identity: For vs Index

`<For>` keys by **object reference**. Iterating a derived memo that REBUILDS
its objects on every source change (`createMemo(() => items().map(...))`,
filter chains, grouping helpers) remounts every row on every change. For
stateless rows that's invisible waste; for **stateful children it is a bug**:
animations lose their history (DigitRoller mounts static and never rolls),
inputs lose focus, timers reset. This shipped as a real defect on
2026-07-14 — the triage rails rebuilt category objects, `<For>` remounted
the count pills, and the odometer roll silently never played.

Rules:

- **`<For>` is for stable identities** — arrays whose elements are the same
  objects across updates (signals of persistent rows, `SEED`-style stores).
- **Derived/rebuilt arrays take `<Index>`** (keys by position) or a keyed
  memo that preserves element identity.
- A component whose value-on-screen depends on **surviving updates**
  (DigitRoller, anything animating a transition from its own prior state)
  must say so in its header comment, and its tests must assert node
  identity across a change: `expect(after).toBe(before)` — same node, not
  equal-looking node (see `DigitRoller.test.tsx`, "SURVIVAL CONTRACT").

## Ambient Motion: counts roll by default

Numeric counts are never static text: `DigitRoller` auto-tracks its previous
value and rolls odometer-style (direction-aware) on every change, and the
count-bearing components (`CountChip`, `TagPill` with a purely-numeric
label) compose it internally. Callers get the motion with zero
specification — the same currying principle as visual props: **the
animation is baked into the component, not passed at the call site**.
Opt out with `animate={false}`.

Motion between elements (appear, emerge, reorder, leave) is a `motion` verb, not
a per-component animation. See `src/motion/README.md`.

## Quality Checks

After every commit, verify:
1. **TypeScript** — `npx tsc --noEmit` passes with zero errors
2. **Build** — `npx vite build` succeeds
3. If either check fails, fix the issue and create a new commit

### A small button takes a 44px tap on a touch screen

`src/internal/style/touchTarget.css` gives a small icon button, a small primary
button, a bar button, and the triggers of PopoverMenu and Picker an invisible tap
area of up to `--sui-touch-target` (44px) on `pointer: coarse`. The drawn size and
the layout do not change. An area never takes a tap that another control had: it
grows at most 8px sideways and stops at the next control. Ghost, outlined, text
and full-size buttons get no area. In a tight composite, state the room there is
with `--sui-touch-height` or one side (`--sui-touch-left`), in the curried variant.
Do not write a second `::before` for a tap area.

### Selecting something must not change its size

Adlai, 2026-12-21: "unless there's a specific reason why it should, selecting
something should not change its dimensions." Selected, current, checked and
pressed states mark an item with colour, fill, or a line whose room is already
there. If a state must change the size, say why in the component's header.

One exception: a `Picker` in an `AppHeader` is as wide as the name it shows, so a
pick can move the items after it. Adlai, 2026-12-22: "it's ok if it moves the
later items in the header when it switches between long and short options. but
most instances of the picker should maintain the size of the largest option".
Everywhere else a `Picker` holds the width of its longest option.

**Make this the final pass on every visual component**, in a real browser, in
HUD and in Material 3 light and dark (`npm run visual-qa` does this):

1. Read each item's `getBoundingClientRect()`, with transitions off.
2. Select each other item in turn, and read again.
3. Width, height and position must agree within 0.1px. When items fold into a
   menu, a selection can change which items show. Each item's own size must
   still hold.

The usual causes are a bolder selected label, a border that only the selected
item has, and a mark drawn beside the label. jsdom has no layout, so no unit
test can measure this. `src/themes/__tests__/selectionSize.test.ts` reads the
stylesheets and refuses a new size property on a selected state. It does not
replace the pass: it cannot see a mark that a component adds in its markup.

### The theme choice lives in Settings

Peter, 2026-12-30: "the light dark theme switcher should be in the settings
menu, and the settings menu should open off of clicking your profile icon. That
should incrementally apply to all of the websites."

The law, for every app, at every width, signed in or out:

1. **Settings opens from the profile icon.** The icon opens Settings, or a menu
   with Settings in it.
2. **The theme choice is in Settings.**
3. **Nothing else holds either.** No other visible control: no gear, sun or moon
   in the bar, the nav or a page. Keyboard shortcuts are allowed.
4. **The choice is `STOCK_THEMES`:** HUD, Material 3 light and Material 3 dark.
   In a menu they are one line of icon buttons (HUD, sun, moon), joined as a
   split button, each named by its tooltip. Peter, 2026-12-31: "make them a one
   line split button where they're just icons."
5. **The app owns the theme.** A pick reports a `ThemeId`; the app calls
   `loadTheme` and `persistTheme`. Picking the current theme changes nothing.

Two shapes keep the law:

| App | Shape |
|-----|-------|
| No Settings sheet | The profile icon opens `UserMenu`, which takes `theme` and is the settings menu. |
| Has a Settings sheet | The profile icon opens the sheet, or a `UserMenu` whose Settings row opens it. The theme choice is in one of the two, not both. round to it opens the sheet and holds the choice there. |

`TopBarActions` uses the first shape: it has no button for Settings or the theme.
Its `mode` (Light and Dark only) is for an app that has not moved to `theme` yet.

**One exception: Thorcasting's header.** Adlai, 2026-12-30: "Let's use the header
bar space while we have it available. It's okay for it to shrink down into that
thing if we're getting low on space". `SpreadTopBarActions` puts Settings and the
light/dark switch in the bar while every page tab has its room too, and in the
profile icon's menu when not. No other app uses it.

## Showcase Conventions

Each component gets a showcase file in `dev/showcases/` following the depth layout:
- **Composed** section — multiple usage examples grouped by feature
- **Atoms/Variants** section — lists all curried variants and sub-components used, with navigation links to their showcases
- Depth 3+ showcases separate "Atomic" and "Depth 2" sub-component groups
