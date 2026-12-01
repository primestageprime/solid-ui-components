# Monochrome by default; colour is an opt-in attribute

Status: **Accepted.** Recorded 2026-12-01 (diddit #4675) on the owner's word.

## The rule

The owner, 2026-12-01:

> by default, displays are monochromatic; he'll call out when something needs
> a different color.

Until now several SUI components picked a colour on their own: a client tag
hashed a slug to one of eight hues, a task row painted its kind in accent,
warning or danger, a progress bar filled in accent, a chart coloured its
series by index. Each was defensible alone; together they made every screen
colourful by default and left the consumer no way to say "not here".

## The decision

1. **The theme rests grey.** Every theme's `:root` declares `--sui-series-1..8`
   and `--sui-client-1..8` as a lightness ramp in its own grey (slot 1
   brightest). The hues move to a `[data-sui-color="on"]` block in the same
   file. The contrast contract (`src/themes/__tests__/contrast.test.ts`) checks
   the resting ramp exactly as it checked the hues, and a second describe
   overlays the colour block so the hues stay AA / 3:1 too.
2. **Status tones go through an indirection.** `_baseline.css` declares
   `--sui-tone-accent`, `--sui-tone-accent-dim`, `--sui-tone-accent-wash`,
   `--sui-tone-warning`, `--sui-tone-danger` and `--sui-tone-success`. At
   `:root` they rest on `--sui-text-primary` / `--sui-text-secondary`; under
   `[data-sui-color="on"]` they resolve to the brand tokens. Components whose
   colour is *state paint* (a kind, a progress fill) read the tone tokens.
   Components whose colour is *an explicit ask* (a `StatusBadge` variant, a
   danger button, a focus ring) keep reading the brand tokens.
3. **One switch, three places.** `data-sui-color="on"` is honoured on `<html>`
   (`setDocumentColor(true)`), on any ancestor, or on a component root through
   a `colored?: boolean` prop (`colorOptIn(colored)` spreads it). Custom
   properties inherit, so the attribute colours exactly the subtree it sits on.
   There is no `off` value yet: nobody has needed to re-neutralise inside a
   coloured region, and adding one later is additive.

## Why an attribute and not a prop per hue

A prop per component would have to be threaded through every composite
(`TaskStatusRow` owns a `ClientTag` and a `HatchedProgressBar`; the HUD owns
dozens of rows). Cascading custom properties already do that threading, and
the chart family needs no code change at all. The attribute is also what a
consumer app sets once, on `<html>`, to keep today's look while it moves over.

## What this is not

- Not a removal: every colour prop, slot map and variant keeps working.
- Not a theme: the ramps are per theme, in the theme's own grey key (HUD's
  ramp is cool, bronze-dark's is warm), so "monochrome" still looks like the
  theme.
- Not applied to the heatmap `--status-*` ramp, the legacy JTF
  `ProgressCard` / `WorkProgressCard`, or `StatusBadge` / `StatusChip`
  variants, which stay as they are until someone asks.

## Consequences

- A consumer that wants the old look adds `data-sui-color="on"` to `<html>`.
- A consumer that wants one coloured panel in a grey page puts the attribute
  on that panel, or passes `colored` to the one row that earned it.
- New components that paint state read `--sui-tone-*`, never `--sui-accent`
  and friends, unless the colour is itself the consumer's explicit ask.
