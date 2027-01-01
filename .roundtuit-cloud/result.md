RESULT

The library is built and tested. Three items need a session that can reach the wiki, the personas and `.claude/skills/`. Their text is at the end, ready to paste.

## What changed

`motion` is a new namespace in SUI (`src/motion/`). Each of the nine verbs is a function that takes ids or classes, and the change to the page:

```ts
motion.emerge("order-7", ".order-7-line", () => setOpen(true));
```

- **Verbs:** `create`, `createIncrementally`, `insert`, `emerge`, `siblingsArrive`, `edit`, `sort`, `remove`, `delete`. `sequence` and `together` combine them.
- **Live measurement:** each verb reads positions and sizes when it is called. Emerge finds the container edge that faces the children (right, bottom, left or top) and starts them flush behind it. No recipe holds a pixel offset. A test scales the whole page and checks that every distance scales with it.
- **Themes:** Off, Subtle (default) and Whimsical. The choice is remembered per user in the browser, once the app calls `motion.setMotionUser(userId)` on sign-in. Reduced motion always plays Off.
- **The change is never lost:** it runs exactly once, also with motion off, in a hidden tab, with a wrong id, or when another verb interrupts.
- **Demo page:** gallery `#/motion`, with a scenario picker (children beside, below, or inside the container), a verb picker, a theme picker and a narrow/wide switch.
- **Pointers to animation-algebra:** in `CLAUDE.md`, `AGENT_GUIDE.md`, `STYLE_GUIDE.md` and `CONSUMER_AGENT_GUIDE.md` (the one that ships to the apps).

## Pictures, paused mid-motion

![Emerge, Subtle: the lines slide out from behind the order card's right edge](shots/emerge-subtle.png)

![Insert, Subtle: the list parts before the new person appears](shots/insert-subtle.png)

![Sort, Whimsical: the lines pass each other](shots/sort-whimsical.png)

![Create incrementally, Whimsical: files appear one after another](shots/create-incrementally-whimsical.png)

## What passed

- Full test suite with coverage: 10,144 tests in 866 files, 87 of them for motion; execution coverage at baseline.
- Typecheck (source and dev), lint, health, build and bundle budget. The bundle sizes that SUI tracks did not grow.
- Real Chromium: 117 verb runs over the three scenarios, the three themes, two widths (the narrow one in Subtle only), and reduced motion (one scenario). Each run ended with the right items and nothing still moving. Every Emerge started within half a pixel of its container's edge.
- The browser run found one fault, now fixed: children that wrapped onto a second row came out of two different edges.

## Please check

- **Verb meanings are inferred.** The wiki page was not reachable, so they come from the verb names and the brief. The one most worth a look: **Remove** means it left this list but still exists, so it goes back into its container. **Delete** means it is gone for good, so it shrinks away in place.
- **The theme choice lives in the browser.** It does not follow a person to another device until an app saves it with their profile.

## Not done from here

1. **Wiki timings:** paste the table below into animation-algebra.
2. **Persona files** (front-end and design-system): generated in singularity, which is not in this container.
3. **SUI skill** (`.claude/skills/sui-agent-brief/SKILL.md`): the brief bars edits in `.claude/`.

Veronica's persona was not installed in this container, so this work ran on the repository's own guides.

Nothing was sent to `staging`, and no client app was touched.

### Paste into both personas and the SUI skill

> **Animation.** Before you animate anything, read the wiki page `animation-algebra`. Then use only SUI's `motion` verbs (`src/motion/README.md`): pick the verb that names what happened, and give it ids or classes and the change to the page. Never write a one-off keyframe, offset or duration. If no verb fits, stop and ask for one.

### Paste into animation-algebra

| | Off | Subtle (default) | Whimsical |
|---|---|---|---|
| Appear (Create, Create incrementally, Insert) | 0 ms | 180 ms | 380 ms |
| Leave (Remove, Delete) | 0 ms | 140 ms | 260 ms |
| Travel (Emerge, Siblings arrive, Sort, making room) | 0 ms | 260 ms | 480 ms |
| Edit | 0 ms | 200 ms | 420 ms |
| Wait between neighbours | 0 ms | 30 ms | 60 ms |
| Longest wait for the last one | 0 ms | 240 ms | 480 ms |
| Arriving curve | none | `cubic-bezier(0.2, 0.8, 0.2, 1)` | `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| Leaving curve | none | `cubic-bezier(0.4, 0, 1, 1)` | `cubic-bezier(0.36, 0, 0.66, -0.56)` |
| Appears from | full size | 96% of its size | 70% of its size |
| Edit looks like | none | dips to 50% opacity | dips to 70%, grows to 106% |
