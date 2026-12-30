# Monochrome by default; colour is an opt-in attribute

Status: **Accepted.** Recorded 2026-12-01 (diddit #4675) on the owner's word;
amended the same evening (diddit #4681): monochrome means one hue, see below.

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

1. **The theme rests in its foreground hue.** Every theme's `:root` declares
   `--sui-series-1..8` and `--sui-client-1..8` as a lightness ramp of its own
   foreground colour (slot 1 brightest): shades of one hue, not white and not a
   neutral grey. In hud that hue is the cyan accent (amendment below); in the
   themes whose foreground is a near-neutral the ramp is a tint of that neutral. The hues move to a `[data-sui-color="on"]` block in the same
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

## Amendment, 2026-12-01 evening (diddit #4681): monochrome means one hue

The owner, on seeing the #4675 HUD:

> The monochromatic guidance should have resulted in the cyan foreground that
> is the default instead of white.

The first cut rested the hud ramps on a cool grey and left body text at
`#e0f4ff`, which reads as white. The rule is **one hue**: the theme's default
foreground colour, in shades. For hud that is `--sui-accent: #00d4ff`, exactly
`hsl(190 100% 50%)`, so hud now rests:

| Token | Rest value | Note |
|---|---|---|
| `--sui-text-primary` | `#00d4ff` | the foreground is the accent (literal, so a panel that re-points `--sui-accent` does not recolour its text) |
| `--sui-text-secondary` | `#00b3d6` | L42, 7.4:1 on bg-primary |
| `--sui-text-muted`, `--sui-chart-tick-color` | `#0099b8` | L36, 5.5:1 |
| `--sui-series-1..8` = `--sui-client-1..8` | `#c2f5ff #99eeff #70e7ff #47e0ff #1fdaff #00d4ff #00bbe0 #00a2c2` | L 88..38, every step text-safe so the two ramps share values |
| `--chart-warmup`, `--chart-shutdown` (+ `-border`) | `rgba(var(--sui-accent-rgb), .1 / .3)` | were a blue-grey of their own |
| `--sui-border*` | unchanged | already `rgba(accent)` |

The tone tokens did not change: they rest on the text tokens, so in hud they
are now cyan shades by inheritance. `contrast.test.ts` gained a "one hue at
rest" contract: for a theme listed in `ONE_HUE` (hud, 190°) every text token,
the tick colour and both ramps must sit within 6° of that hue; the #4675
"rests grey" check is skipped for those themes and still holds for the rest.
The other themes' foregrounds (default `#f1f5f9`, bronze-dark `#f4ecd8`, bronze
`#2b1d14`, colorblind `#eaf1f8`) are near-neutral, so their #4675 ramps already
are shades of their own foreground and are untouched.

## Amendment, 2026-12-01 late (diddit #4687): two tiers in the one hue

The owner, on the one-hue HUD:

> headings in the bright cyan, all other text in the muted cyan.

Headings are the brand, panel titles, queue section names, the open item's
title, the task detail title, chart titles and today's day label; everything
else (body, meta lines, counts, names, dates, tags, button text, axis labels,
legends) is the softer shade. Additively:

| Token | Baseline (every theme) | hud |
|---|---|---|
| `--sui-text-heading` | `var(--sui-text-primary)` (new: one tier unless the theme says otherwise) | `#00d4ff` L50, 10.5:1 |
| `--sui-text-primary` | theme's own | `#00b3d6` L42, 7.4:1 (was the accent) |
| `--sui-text-secondary` | theme's own | `#00a3c3` L38, 6.2:1 |
| `--sui-text-muted`, `--sui-chart-tick-color` | theme's own | `#0099b8`, unchanged |
| `--sui-chart-title-color` | `var(--sui-text-heading)` (new default; `Chart.css` fell back to a bare `#dfdfdf`) | bright |

Heading-role components read the heading token: the Text `title` variant and
any Text rendered as h1-h6 (`:where(h1,...,h6).text`, one class of specificity
so a tone class still wins), `.sui-accordion__name` open or closed (empty and
past-day sections stay muted), `.sui-status-card__name`, `.sui-row-card__name`,
and in a big-names (calendar) Accordion only the `now` section's letter; the
other day letters inherit body ink, and the open letter no longer takes the
section tone (the bar, pill and legend still carry the `now` accent).
`contrast.test.ts` adds the heading and primary pairs at 4.5:1 and the heading
token to the one-hue contract. The other themes are unchanged: their heading is
their primary.

## Consequences

- A consumer that wants the old look adds `data-sui-color="on"` to `<html>`.
- A consumer that wants one coloured panel in a grey page puts the attribute
  on that panel, or passes `colored` to the one row that earned it.
- New components that paint state read `--sui-tone-*`, never `--sui-accent`
  and friends, unless the colour is itself the consumer's explicit ask.
