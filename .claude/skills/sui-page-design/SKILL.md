---
name: sui-page-design
description: Use for any new app, any new page or any change to an existing page's layout or components, in SUI or an app that uses it ("design a page", "prototype this screen", "change the layout of X"). Walks the developer from the page's constraints through frame, blueprint, picks, the three kinds of change, review and port, as a clickable SUI-only prototype.
---

# Designing or editing a page with SUI

Goal: build UI faster and better with SUI than without it. Every global decision (theming, accessibility, sizing) already lives in SUI. The prototype is a clickable page built only from SUI, so porting it to the app means copying its wiring.

Say this at the start: "I'm going to build you a clickable prototype using only SUI components so that when we come to an agreement, I can remaster this to code using just SUI components without a gap."

Walk the developer (Adlai, Peter or anyone else) through the steps below in order, starting from the page's constraints (step 1), for a new app, a new page or an edit alike. Show each step's result and get an OK before the next. This workflow is itself the product being built: when the developer asks for a change to how it works, change this skill and the kit at once (see Rules). Never skip ahead to components before the layout is approved; stepping back means showing the previous step's build, not adding a switch.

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
Open the **notebook** now: `TARGET=notebook npx vite build` writes `dist-notebook/`; publish it as a claude.ai artifact. It shows the run log (`log.ts`: timestamp when each step starts, plus its outcome, so runs get faster) and the friction list (`friction.ts`). Run meta never goes in the prototype. The constraints page comes at step 1 and the prototype at step 3, when there is something to show.
For a rebuild of an existing page, first list what already exists: the current page in the app, earlier prototypes of it, and decisions already made about it (project notes, CLAUDE.md rules). Bring them into the framing instead of asking again.
Use sample data only, bound to the prototype store with pure reducers. Keep each step's build so stepping back is one re-upload.

## Step 1. Constraints first
Start from what the page must do, not from its sections (Adlai, 2026-12-22). The kit is `prototypes/page-kit/constraints/`; `prototypes/page-template/needs/` is a neutral worked example. Build it with `TARGET=needs npx vite build` into `dist-needs/` and publish it as its own artifact. Show each change on it as soon as it works, not in a batch. Answers and picks on it are kept in the artifact's database (`kept.ts`; declare the `db` capability with the rule `{ path: "answers", read: "view", write: "admin" }` before the first publish), so read them back with `db_list` on `answers` instead of asking the developer to repeat them; a write does not wake the thread, so the developer still says when they are done.
1. **Constraints, by level.** A constraint is a topic, what it says and who said it (`model.ts`: `says`, `company`, `appType`, `app`, `within`). It goes at the widest level where it is true: company (every app we build), app type (say, apps you sign in to), app, section, view. Each level inherits everything above it. A narrower level overrides a topic only by naming it, with a reason (`replaced`, `dropped`); `overriding(views)` lists every override, so "where have we overridden it, and why" is one call. An app with several app types must settle any topic they disagree on. Claude's own constraints are marked `by: "Claude"`, a proposal, until a person agrees. Ask about the widest levels once per company or app, and reuse them for every page after.
   **Where they live** (Adlai, 2026-12-23): every constraint lives in this repo, in one place that every page run reads: `prototypes/page-kit/constraints/<company>/` (today `primestage/`: `company.ts` holds the company and its app types, one file per app such as `forecasting.ts` holds the app, its sections and views, and `index.ts` exports `VIEWS`). A page imports its view from `VIEWS` and nowhere else, so no override can be missed. To add one: put `topic: says(who, "...")` in the `adds` of the widest scope where it is true; a person's name must be in `People` (top of `company.ts`). To override one: name the topic in the `overrides` of the narrower scope, with `replaced({ by, says, because })` or `dropped({ by, because })`; a missing or blank reason does not compile. To list every override, with what held, what holds now and why: `node prototypes/page-kit/constraints/overrides.mjs`. `primestage/refused.ts` holds the type tests (lines that must not compile); type-checking a page checks it. This repo is public: write design rules only, never a client's name, anyone's pay, a real figure, an internal address or how something is secured.
2. **How each need is met** (`needsOf(view, judged)`): by one part (`part`, the default); by every part (`parts`: a rule such as a date format, which a part can break); by the layout (`layout`: cash flow on top); or by an answer (`behaviour`: when to save is a question, not a part).
3. **Live SUI candidates per need.** For each need, show the SUI parts that might meet it, live on sample data, each with the needs it meets, what it does that no need asks for (going over), what it lacks in words (`short`), and the rules it breaks. The first offered is the largest, most comprehensive part that meets the need without going over; the developer picks one per need. One pick fills every need the part meets.
4. **Show what is met.** Every need shows Met, Partly (with what is lacking) or Open, and its id is ticked wherever it appears; a count stays in view with a jump to the next open need. Status is always worked out from the picks, never stored, so a changed rule or part re-judges at once.
5. **Short rounds** (`rounds.tsx` over `narrow.ts`). Keep only the answers given. Each answer narrows the rest: `narrow` works out what follows and why, `inOrder` asks first the question that narrows the most, and nothing that follows from an earlier answer is asked. Answers come in any order, and taking one back undoes only what followed from it. A constraint or answer the developer gives in the thread is an answer too, and it shows on the page at once (Adlai, 2026-12-23): first write it to the page's store (`said.tsx`: `db_write` set `answers/<key>-said`), before building anything, and the open page shows it live under "Answered, being built" with no rebuild; then build and publish the behaviour one piece at a time, and take each answer off that list as its piece goes live. Group needs that one part would answer into one question.
6. **Roll up what is settled.** Answered questions and met needs fold into one line that expands (`Settled`), so they get out of the way. The page reads: open questions first, the roll-up, the page so far (the picked parts live in the chosen layout), then what is still to pick (`StillMissing`).
7. **Relations, then layouts.** Say how the needs relate: what controls what, what must be seen with what, what is the detail of what. A few layouts follow; each is drawn live with the picked parts (a part goes in the first region that holds one of its needs; layouts that come out the same are shown once), says its trade-off, and names any inherited constraint it goes against, which choosing it turns into an override with a reason.
The outcome (the picked parts, the chosen layout and the constraints) is the framing for step 2 and the sections and options for steps 3 and 4.
Known limits so far: "largest fit" ignores how much data there is and how people work (a grid that is too wide past five columns, nothing to drag), so the developer still picks; SUI's search (`needs.json`) missed the right part for most needs in the first runs, so candidates are judged by hand and the search's finds are listed as not judged; a part can meet a need and still be awkward, so say what it lacks in words.
DRAFT, waiting on the developer: whether a wide constraint can be locked against overrides (today none can), and whether an app may have several app types (today it may, and must settle any topic they disagree on).

## Step 2. Frame
Ask, then confirm:
- Does the page fill the window? Does anything scroll at all? If nothing may scroll, each list must say what it does when its rows don't fit (fold, page, summarise, shrink).
- Desktop-first or mobile-first? Which size classes (phone under 600px, tablet, desktop from 1024px) does this run define? A size is supported only when every section is defined for it; the others show a "not ready for phones yet" notice, not a half-built layout.
- Read-only or editable?
- Which sections change with a tab or a state, and which tab or state is built first?
- Which known pattern fits (bucket queue: list, statuses, detail, form; time-series explorer: series list, linked charts, event detail; or another composed layout SUI has)? For a novel page, list the things it shows and settle each one's role (header, side panel, main, aside, modal).
Always answer with an ASCII sketch of the proposed layout, wide and narrow: regions, ratios, what scrolls. Letter the sections in the sketch (A, B, C...); the blueprint keeps those letters. Get an OK.

## Step 3. Blueprint (layout only)
Now open the **prototype**: `npx vite build` in the page folder writes `dist/`; publish it as a claude.ai artifact and set its link as `PROTOTYPE` in `notebook/notebook.tsx`, so the notebook embeds it live. It runs SUI natively in Solid from this checkout of SUI `staging` (no React wrappers) and holds only the page design.
Level 0 is a raw box model, from SUI layout parts where they exist: unstyled boxes tile the whole page, with no rounding, gaps or padding. Every box shows at a glance:
- its letter, top left;
- its width rule along the top edge and its height rule along the left edge, edge to edge with arrowheads: fixed px, a grow share ("grow 1.618"), or "shrink wrap";
- a scroll mark on the right edge, only if it scrolls;
- its name about a third of the way down, then a list of features, 1 to 2 lines each (chart: x, y and data size; table: columns, predicted rows, pagination, filtering; list: what is on each card).
Hovering a box whose contents don't fit shows a card that follows the same rules, at the box's proportions.
Bars: the ends shrink-wrap and the middle grows.
Iterate by letter (ratios, splits, new sections, order, breakpoints) until the user approves the layout.

## Step 4. Pick components, section by section
Name each section's need in words in `needs.json` (section name -> need). Every build reruns SUI's own search (`npm run find`) for each need on the SUI checkout it builds, after fetching `staging` (it warns when the checkout is behind), and writes `search.json`. A section offers what the search found, in its order: never a part SUI marks deprecated (a stored pick of one moves to the part SUI names instead), and a found part the page has no demo for shows as "New on SUI staging" until a demo is added. So a part that lands or is replaced on staging changes the options at the next build, with no list kept by hand. A page's demos only show parts; they never decide which parts exist. Offer only options that really differ; a settled part starts in its box (`picks`).
A page marks its recommended option `best: true` to put it first.
**Group sections into one component.** When several sections turn out to be one SUI part with holes (the app header is `AppTopBar`: brand, company switcher, page nav, actions), draw them as one `BpGroup` with a `BpHole` per section; the letters stay as the holes' names. An app fills such a part once, in `prototypes/<app>/` (Forecasting: `prototypes/forecasting/header.tsx`), and every page of that app imports it, so it is the same on every page and has no options to pick per page.
Clicking a section opens a large modal: the section zoomed at its proportions, its rules and features, and every SUI option rendered live on sample data: the best pick, its close cousins, or for a gap a composition from SUI atomics plus what SUI lacks. Each option is labelled grows or shrink wrap per axis. "Use" fills the box on the page. A corner chip in each box shows the picked number and expands on hover; clicking anywhere in a section lets digits and arrows swap its options (keys a live widget needs stay with it).
Until a gap is filled it renders as a `Stub<D, A>`: the data shown generically, one button per action, so the plumbing already works.
The slot itself sets only:
- placement `{x, y}` of a shrink-wrapped component: start, center or end;
- inset `{x, y}` as a SUI space step.
Stretch is the grows contract, not a placement.

## Step 5. Sort every requested change into one of three kinds
1. **Composition** (layout, sizes, placement, picks, data, wiring): do it in the prototype at once.
2. **Theme token**: write it as data (token = value, no selectors) in `themeOverrides.ts`; it lands in SUI's theme in batches.
3. **Component change** (a new prop, behaviour, atomic or composed component): ASK the user before starting anything. Once they say yes, it gets its own thread: built in SUI on the user's machine in its own worktree and port, reviewed there, then landed as one commit on SUI `staging`, saved as a named curried component whose description says how to find it ("use for ..."). The prototype rebuilds from staging. No unreviewed SUI part is wired in, and no PR or release per change.
Approving a process is not approving a build. It should become rare for SUI to lack an atomic.

## Step 6. Review
- Click through the whole page in the prototype to check its behaviour.
- Wrap the page in `BpViewport`. Its bar sets the page width (Fit, 1440 ... Phone 390, 360), so every layout can be checked on a desktop. A chosen width draws the page in a frame of that width (its own document), so a SUI part that reads the window's width (a media query) shows the form it would on that device; a page names one layout per size class in `BpLayouts` (`sizes.tsx`), which reads `pageWidth()`, never the window. A size it doesn't list shows the notice; a paused size's layout stays in the source, unlisted. Its Reset button sets every section, the app header group too, to nothing picked and restarts the sample data; width and Blueprint stay. A page's settled picks are only where a first visit starts. After a Reset the button reads Undo, which puts the cleared picks back, until the next pick. A section's content holds between sizes (Adlai 2026-12-22): page state is `createHeld(key, seed)` (`held.ts`) or `createPrototypeStore`, never a plain `createSignal`, because a chosen width is another document. Tab and Shift+Tab move through the sections in page order (a group counts as one); the arrows and digits then swap the section's options, Enter opens its modal, and with a modal open Tab carries it to the next section. Its Blueprint switch hides every blueprint mark so the page shows as its components only. On a real phone the bar hides and a small ◧ switch stays in the bottom-left corner.
- Visual QA in every theme: selecting something must not change its size or its neighbours' (wait about 250 ms after each click); no component leaves unfilled space.

## Step 7. Port
Slots pass only data and callbacks, so porting means copying the wiring into the app and binding real data and actions; it should take minutes. Anything the app still assembles from SUI parts itself (a page-built control cluster, say) is a missing curried component: it becomes a step-5 kind 3 change, not app code.

## Rules
- When a consolidation lands in SUI (one part replaces several), the old parts are marked deprecated in SUI in the same change (`@deprecated Use X.` on the export, "**Deprecated: use `X`.**" in COMPONENTS.md), so SUI's search and every page drop them.
- When the developer tells a page thread something about the process, change this skill and the kit then, not later; the purpose of the runs is to build this workflow (Adlai, 2026-12-23).
- A change the user asks for to how the blueprint, its tooling or this workflow works (not to one page's design) goes into the shared kit (`prototypes/page-kit/`) and this skill, as well as the page it was asked on (Adlai, 2026-12-22). In a project with a coordinator, the page thread that gets such a request tells the coordinator at once, which passes it to whoever owns the kit and skill and to the other page threads, so every run picks it up (Adlai, 2026-12-22).
- Strict on structure (components, elements, layout), loose on pixels: take the nearest system step. No per-screen style tweaks.
- Read the user's words literally; when a request could mean moving a section or moving its content, ask or pick the reading that keeps letters in place.
- UI work on SUI or the app runs on the user's machine with a live localhost view. The only exception is a prototype that lives entirely in a Claude artifact.
- Each thread cleans up its own dev server and worktree when done (`git worktree remove <path>`, never prune).
- Always push work branches. Never merge or release without asking.
