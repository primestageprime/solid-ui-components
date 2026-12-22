---
name: sui-page-design
description: Use for any new page or any change to an existing page's layout or components, in SUI or an app that uses it ("design a page", "prototype this screen", "change the layout of X"). Walks the developer through frame, blueprint, picks, the three kinds of change, review and port, as a clickable SUI-only prototype.
---

# Designing or editing a page with SUI

Goal: build UI faster and better with SUI than without it. Every global decision (theming, accessibility, sizing) already lives in SUI. The prototype is a clickable page built only from SUI, so porting it to the app means copying its wiring.

Say this at the start: "I'm going to build you a clickable prototype using only SUI components so that when we come to an agreement, I can remaster this to code using just SUI components without a gap."

Walk the developer (Adlai, Peter or anyone else) through the steps below in order. Show each step's result and get an OK before the next. Never skip ahead to components before the layout is approved; stepping back means showing the previous step's build, not adding a switch.

The starter kit is `prototypes/page-kit/`. The first run of this workflow (the Timeline page, 2026-12-21) is `prototypes/timeline/`: its run log (`log.ts`) and friction list (`friction.ts`) show every step and why each rule below exists. The second run (Scenarios) added the framing questions on scrolling, tabs and states.

## Vocabulary
- **Section**: one box of the page, named by a letter (A, B, C...). The user speaks in letters: "put X in A", "split C 1:2:1". New sections take the next free letter; existing letters never change. A letter names a place on the page, not its content.
- **Grows / shrink wrap**: the sizing contract. On each axis a component either GROWS (at least one part has no max, so it fills) or SHRINK-WRAPS (every part has a max, wrapped to its content). Neither is a SUI bug: it leaves unfilled space.
- **Curried component**: every static, render-time decision is already applied. The only inputs left are data and event callbacks; a slot never passes options.
- **Slot<D, A>**: the contract for a section, made of the data it shows and the actions it offers. Every step fills the same slot.
- **Best pick** (direct candidate): the largest SUI component that meets every requirement without extras.
- **Close cousin**: meets some requirements, or all of them with extras.
- **Gap**: nothing in SUI fits, so the part is composed from SUI atomics; name what SUI lacks.

## Step 0. Start
Copy `prototypes/page-template/` to `prototypes/<page>/`: it holds only the page's own files (`main.tsx`, `needs.json`, `log.ts`, `friction.ts`, `notebook/main.tsx`, `index.html`, configs). Never copy `prototypes/page-kit/`: every page imports it (`../page-kit/...`): the blueprint, `BpViewport` (width bar, Blueprint switch), `sizes.tsx` (which sizes the page supports, with the notice for the rest), the SUI search, the grey theme, the store and the notebook. So a change to the kit or this skill reaches every page at its next build. Call `startPage({ search, picks, moved })` once in `main.tsx`: settled parts as data, and old picks that moved. `prototypes/timeline/` is a finished run to crib options and compositions from.
Open the **notebook** now: `TARGET=notebook npx vite build` writes `dist-notebook/`; publish it as a claude.ai artifact. It shows the run log (`log.ts`: timestamp when each step starts, plus its outcome, so runs get faster) and the friction list (`friction.ts`). Run meta never goes in the prototype. The prototype comes at step 2, when there is something to show.
For a rebuild of an existing page, first list what already exists: the current page in the app, earlier prototypes of it, and decisions already made about it (project notes, CLAUDE.md rules). Bring them into the framing instead of asking again.
Use sample data only, bound to the prototype store with pure reducers. Keep each step's build so stepping back is one re-upload.

## Step 1. Frame
Ask, then confirm:
- Does the page fill the window? Does anything scroll at all? If nothing may scroll, each list must say what it does when its rows don't fit (fold, page, summarise, shrink).
- Desktop-first or mobile-first? Which size classes (phone under 600px, tablet, desktop from 1024px) does this run define? A size is supported only when every section is defined for it; the others show a "not ready for phones yet" notice, not a half-built layout.
- Read-only or editable?
- Which sections change with a tab or a state, and which tab or state is built first?
- Which known pattern fits (bucket queue: list, statuses, detail, form; time-series explorer: series list, linked charts, event detail; or another composed layout SUI has)? For a novel page, list the things it shows and settle each one's role (header, side panel, main, aside, modal).
Always answer with an ASCII sketch of the proposed layout, wide and narrow: regions, ratios, what scrolls. Letter the sections in the sketch (A, B, C...); the blueprint keeps those letters. Get an OK.

## Step 2. Blueprint (layout only)
Now open the **prototype**: `npx vite build` in the page folder writes `dist/`; publish it as a claude.ai artifact and set its link as `PROTOTYPE` in `notebook/notebook.tsx`, so the notebook embeds it live. It runs SUI natively in Solid from this checkout of SUI `staging` (no React wrappers) and holds only the page design.
Level 0 is a raw box model, from SUI layout parts where they exist: unstyled boxes tile the whole page, with no rounding, gaps or padding. Every box shows at a glance:
- its letter, top left;
- its width rule along the top edge and its height rule along the left edge, edge to edge with arrowheads: fixed px, a grow share ("grow 1.618"), or "shrink wrap";
- a scroll mark on the right edge, only if it scrolls;
- its name about a third of the way down, then a list of features, 1 to 2 lines each (chart: x, y and data size; table: columns, predicted rows, pagination, filtering; list: what is on each card).
Hovering a box whose contents don't fit shows a card that follows the same rules, at the box's proportions.
Bars: the ends shrink-wrap and the middle grows.
Iterate by letter (ratios, splits, new sections, order, breakpoints) until the user approves the layout.

## Step 3. Pick components, section by section
Name each section's need in words in `needs.json` (section name -> need). Every build reruns SUI's own search (`npm run find`) for each need on the SUI checkout it builds, after fetching `staging` (it warns when the checkout is behind), and writes `search.json`. A section offers what the search found, in its order: never a part SUI marks deprecated (a stored pick of one moves to the part SUI names instead), and a found part the page has no demo for shows as "New on SUI staging" until a demo is added. So a part that lands or is replaced on staging changes the options at the next build, with no list kept by hand. A page's demos only show parts; they never decide which parts exist. Offer only options that really differ; a settled part starts in its box (`picks`).
A page marks its recommended option `best: true` to put it first.
**Group sections into one component.** When several sections turn out to be one SUI part with holes (the app header is `AppTopBar`: brand, company switcher, page nav, actions), draw them as one `BpGroup` with a `BpHole` per section; the letters stay as the holes' names. An app fills such a part once, in `prototypes/<app>/` (Forecasting: `prototypes/forecasting/header.tsx`), and every page of that app imports it, so it is the same on every page and has no options to pick per page.
Clicking a section opens a large modal: the section zoomed at its proportions, its rules and features, and every SUI option rendered live on sample data: the best pick, its close cousins, or for a gap a composition from SUI atomics plus what SUI lacks. Each option is labelled grows or shrink wrap per axis. "Use" fills the box on the page. A corner chip in each box shows the picked number and expands on hover; clicking anywhere in a section lets digits and arrows swap its options (keys a live widget needs stay with it).
Until a gap is filled it renders as a `Stub<D, A>`: the data shown generically, one button per action, so the plumbing already works.
The slot itself sets only:
- placement `{x, y}` of a shrink-wrapped component: start, center or end;
- inset `{x, y}` as a SUI space step.
Stretch is the grows contract, not a placement.

## Step 4. Sort every requested change into one of three kinds
1. **Composition** (layout, sizes, placement, picks, data, wiring): do it in the prototype at once.
2. **Theme token**: write it as data (token = value, no selectors) in `themeOverrides.ts`; it lands in SUI's theme in batches.
3. **Component change** (a new prop, behaviour, atomic or composed component): ASK the user before starting anything. Once they say yes, it gets its own thread: built in SUI on the user's machine in its own worktree and port, reviewed there, then landed as one commit on SUI `staging`, saved as a named curried component whose description says how to find it ("use for ..."). The prototype rebuilds from staging. No unreviewed SUI part is wired in, and no PR or release per change.
Approving a process is not approving a build. It should become rare for SUI to lack an atomic.

## Step 5. Review
- Click through the whole page in the prototype to check its behaviour.
- Wrap the page in `BpViewport`. Its bar sets the page width (Fit, 1440 ... Phone 390, 360), so every layout can be checked on a desktop. A chosen width draws the page in a frame of that width (its own document), so a SUI part that reads the window's width (a media query) shows the form it would on that device; a page names one layout per size class in `BpLayouts` (`sizes.tsx`), which reads `pageWidth()`, never the window. A size it doesn't list shows the notice; a paused size's layout stays in the source, unlisted. Its Reset button sets every section, the app header group too, to nothing picked and restarts the sample data; width and Blueprint stay. A page's settled picks are only where a first visit starts. After a Reset the button reads Undo, which puts the cleared picks back, until the next pick. A section's content holds between sizes (Adlai 2026-12-22): page state is `createHeld(key, seed)` (`held.ts`) or `createPrototypeStore`, never a plain `createSignal`, because a chosen width is another document. Tab and Shift+Tab move through the sections in page order (a group counts as one); the arrows and digits then swap the section's options, Enter opens its modal, and with a modal open Tab carries it to the next section. Its Blueprint switch hides every blueprint mark so the page shows as its components only. On a real phone the bar hides and a small ◧ switch stays in the bottom-left corner.
- Visual QA in every theme: selecting something must not change its size or its neighbours' (wait about 250 ms after each click); no component leaves unfilled space.

## Step 6. Port
Slots pass only data and callbacks, so porting means copying the wiring into the app and binding real data and actions; it should take minutes. Anything the app still assembles from SUI parts itself (a page-built control cluster, say) is a missing curried component: it becomes a step-4 kind 3 change, not app code.

## Rules
- When a consolidation lands in SUI (one part replaces several), the old parts are marked deprecated in SUI in the same change (`@deprecated Use X.` on the export, "**Deprecated: use `X`.**" in COMPONENTS.md), so SUI's search and every page drop them.
- A change the user asks for to how the blueprint, its tooling or this workflow works (not to one page's design) goes into the shared kit (`prototypes/page-kit/`) and this skill, as well as the page it was asked on (Adlai, 2026-12-22). In a project with a coordinator, the page thread that gets such a request tells the coordinator at once, which passes it to whoever owns the kit and skill and to the other page threads, so every run picks it up (Adlai, 2026-12-22).
- Strict on structure (components, elements, layout), loose on pixels: take the nearest system step. No per-screen style tweaks.
- Read the user's words literally; when a request could mean moving a section or moving its content, ask or pick the reading that keeps letters in place.
- UI work on SUI or the app runs on the user's machine with a live localhost view. The only exception is a prototype that lives entirely in a Claude artifact.
- Each thread cleans up its own dev server and worktree when done (`git worktree remove <path>`, never prune).
- Always push work branches. Never merge or release without asking.
