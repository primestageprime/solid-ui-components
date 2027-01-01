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

| What happened | Call | What it looks like |
|---|---|---|
| Create | `create(subjects, change?)` | Each grows in and fades in where it rests, all at once |
| Create incrementally | `createIncrementally(subjects, change?)` | The same, one after another in reading order |
| Insert | `insert(subjects, siblings, change)` | The siblings part, then the new one appears in the gap |
| Emerge from container | `emerge(container, children, change?)` | Children slide out through the container's edge, nearest first |
| Siblings arrive | `siblingsArrive(sibling, arrivals, change?)` | Each slides out of the place of the sibling already there |
| Edit | `edit(subjects, change?)` | One dip in place |
| Sort | `sort(items, change)` | Each slides from its old place to its new one |
| Remove | `remove(subjects, container, siblings, change)` | It left this list but still exists: back into the container (emerge, backwards), then the gap closes |
| Delete | `delete(subjects, siblings, change)` | It is gone for good: it shrinks away in place (create, backwards), then the gap closes |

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
| Appear (create, insert) | 0 ms | 180 ms | 380 ms |
| Leave (remove, delete) | 0 ms | 140 ms | 260 ms |
| Travel (emerge, siblings arrive, sort, making room) | 0 ms | 260 ms | 480 ms |
| Edit | 0 ms | 200 ms | 420 ms |
| Wait between neighbours | 0 ms | 30 ms | 60 ms |
| Longest wait for the last one | 0 ms | 240 ms | 480 ms |
| Arriving curve | none | `cubic-bezier(0.2, 0.8, 0.2, 1)` | `cubic-bezier(0.34, 1.56, 0.64, 1)`, overshoots |
| Leaving curve | none | `cubic-bezier(0.4, 0, 1, 1)` | `cubic-bezier(0.36, 0, 0.66, -0.56)`, winds up |
| Appears from | full size | 96% of its size | 70% of its size |
| Edit looks like | none | dips to 50% opacity | dips to 70%, grows to 106% |

Insert waits half a travel for the gap to open, if anything has to move.
Subtle's travel and appear times match BucketQueue and SlideReveal.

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
