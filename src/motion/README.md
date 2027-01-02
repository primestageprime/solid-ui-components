# `motion` — the animation algebra

Every animation in an app is one of nine verbs. Pick the verb that names what
happened, give it ids or classes, and give it the change to the page. The verb
does the rest: it measures the elements, works out where each one comes from and
goes to, and runs the change at the right moment.

```ts
import { motion } from "@primestageprime/solid-ui-components";

motion.emerge("order-7", ".order-7-line", () => setOpen(true));
```

The meaning of each verb is set by the wiki page **animation-algebra**. Read it
before you animate. Where this file and that page disagree, the page wins.

## The verbs

| What happened | Call | Subtle looks like |
|---|---|---|
| Create | `create(subjects, change?)` | Each grows and fades in where it rests, all at once |
| Create incrementally | `createIncrementally(subjects, change?)` | Parts fill in left to right, one after another in reading order |
| Insert (it already existed) | `insert(subjects, source, siblings, change)` | The siblings part, then it slides in from its source's side |
| Emerge from container | `emerge(container, children, change?)` | That side of the container fades and the children slide out, nearest first |
| Siblings arrive | `siblingsArrive(arrivals, change?)` | Unrelated things each grow from their own spot, a beat apart |
| Edit | `edit(subjects, change?)` | A tint comes and goes; it never fades out |
| Sort | `sort(items, change)` | Each slides from its old place to its new one |
| Remove (it still exists) | `remove(subjects, destination, siblings, change)` | Insert backwards: toward its source or container, then the gap closes |
| Delete (it stops existing) | `delete(subjects, siblings, change)` | It sinks and fades where it is (bursts when whimsical), then the gap closes |

## The patterns

| What happened | Call |
|---|---|
| Text arrives | `typeIn(subjects, change?)`: typed one letter at a time, the subjects one after another |
| Raw text becomes clean text | `reformat(subjects, change)`: an Edit of the same block, with the clean text typed in |
| One thing is made from another | `derive(source, subjects, change, build?)`: both light up in the accent while it is built (`createIncrementally` unless `build` says else), then fade |
| Several things, built at once | `const next = queue(); next(beat)`: they play one at a time, in the order added |

`typeIn` keeps the whole text in the page and only paints the letters not yet
typed as transparent (CSS Custom Highlight API). Where a browser lacks it, or
motion is off, the text pops in.

`sequence(...beats)` plays beats in order and `together(...beats)` at the same
time. A beat is `() => motion.verb(…)`. Each measures the page when its turn
comes:

```ts
motion.sequence(
  () => motion.create("order-7", addOrder),
  () => motion.emerge("order-7", ".order-7-line", showLines),
);
```

## Rules

- **Put the change inside the verb.** Do not change the page first and animate
  after, and do not wait for an animation yourself. The change runs exactly
  once, also when motion is off, the tab is hidden, or a name matches nothing.
- **Targets** are an id (`"order-7"` or `"#order-7"`), a class (`".line"`), an
  element, or a list of these.
- **No offsets, no durations, no keyframes in an app.** Positions come from the
  page, and times come from the theme. If no verb fits, stop and ask for one.
- **Which edge?** Children beside, above or below the container come out of the
  edge that faces them. Children that rest inside it slide in through its
  nearest edge; when edges tie, the right one. Children of one call share one
  edge, also when they wrap.

## Themes

| | Off | Subtle (default) | Whimsical |
|---|---|---|---|
| Appear (create, siblings arrive) | 0 ms | 180 ms | 420 ms |
| Leave (remove, delete) | 0 ms | 180 ms | 360 ms |
| Travel (insert, emerge, sort, making room) | 0 ms | 260 ms | 480 ms |
| Edit highlight | 0 ms | 600 ms | 800 ms |
| Wait between neighbours (longest in all) | 0 ms | 40 ms (240) | 80 ms (480) |
| Built in parts: longest wait for the last | 0 ms | 1200 ms | 2000 ms |
| Typed text, per letter (longest in all) | pops in | 22 ms (4 s) | 32 ms (5 s) |
| Accent tint, and its fade | none | 30%, 500 ms | 50%, 800 ms |
| Arriving curve | none | `cubic-bezier(0.2, 0.8, 0.2, 1)` | `cubic-bezier(0.34, 1.56, 0.64, 1)`, overshoots |
| Leaving curve | none | `cubic-bezier(0.4, 0, 1, 1)` | `cubic-bezier(0.36, 0, 0.66, -0.56)`, winds up |
| Appears from | full size | 90% of its size | 50%, blurred (a puff) |
| Deleted thing | gone | sinks 40% of its height | bursts to 160%, blurred |

Insert waits half a travel for the gap to open, if anything has to move.

- `motionTheme()` is the person's choice (reactive); `setMotionTheme(name)`
  changes it and remembers it in `localStorage`.
- `setMotionUser(userId)` on sign-in switches to that person's own choice.
- `MOTION_THEMES` has every theme, for a settings picker.
- `prefers-reduced-motion: reduce` always plays Off, and keeps the choice.

## Inside

`themes.ts` and `recipes.ts` are pure: measured boxes and a theme in, steps out.
`recipes.test.ts` holds them to these laws: shifting the page changes nothing,
scaling the page scales every distance (so no recipe hides a pixel value), and
Off plays nothing. `play.ts` is the only file that touches the DOM. The gallery
page is `#/motion`.
