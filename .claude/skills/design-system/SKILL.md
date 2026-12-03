---
name: design-system
description: Use the SUI design systems in `design-system/` (one per theme). Use when you design or mock a screen with SUI; when you change, add or regenerate a theme, `Text.css`, `DESIGN_LANGUAGE.md` or a component preview; when someone asks to publish a theme as a Claude "Design System" artifact; or to check whether a published copy is current.
---

# SUI design systems

`design-system/<theme>/` holds one generated design system per theme in
`src/themes/manifest.ts`. `npm run design-system` writes every file in it.

**The repo is the only source.** The team uses more than one Claude account,
and an account cannot see another account's artifacts. So:

- Edit the sources, never a generated file.
- A copy in a Claude account is a read-only view. Publish it again after each
  change.
- Write nothing about the design system into Claude memory or an account.

`docs/design-system.md` is the full guide. Each branch below names the section
that holds its steps. Pick the branch, follow that section, and stop only when
the branch's completion criterion holds.

## Branch 1: design or build a screen

Follow § *Use it to design or build a screen*.

1. Ask which theme the screen targets, if the request does not say. Default to
   the theme the consuming app ships. For a design that must switch theme,
   use `design-system/all/`.
2. Read `design-system/<theme>/README.md` and `tokens.json` before you choose a
   colour, a size or a component.
3. Find components with `npm run find -- "<need>"`. Use curried public
   variants only.
4. Check the design in every other theme folder. Users switch themes at run
   time.
5. Where SUI has no component, follow § *When SUI has no component* in the
   theme `README.md`: `GapBox` for a missing component, `Placeholder` for
   content not designed yet, and a hit list of every gap at handover.

**Done when:** every colour and size in the screen is a token name, every
component is a public SUI export or a marked gap, you named the themes you
checked, and the handover lists every gap.

## Branch 2: change a source, or add a theme or preview

Follow § *Regenerate it*, § *Add a theme* or § *Add a component family preview*.

1. Make the source change.
2. Run `npm run design-system`. It runs `build:client` first, so `bundle.css`
   gets the current component CSS.
3. Run `npm run design-system` again. The second run must change nothing.
4. Open `design-system/<theme>/gallery.html` for each affected theme and check
   each preview.
5. Commit the source change and the regenerated `design-system/` in one
   commit.

**Done when:** the second run leaves `git status design-system/` unchanged,
and the commit holds both the source and the generated files.

## Branch 3: publish a theme to a Claude account

Follow § *Publish a copy to your own Claude account*. The guide gives the
rule. These are the mechanics:

1. Run `npm run design-system`, so the copy matches the repo. This step also
   builds `components/bundle.js`, which git does not track.
2. Call the Artifact tool's `quickstart` with `intent: "other"`, then list the
   types and find the "Design System" type.
3. To update an existing copy, read that artifact first, then publish to its
   URL. To make a new copy, create it from the Design System type.
4. Publish every file under `design-system/<theme>/` at `project/<path>`,
   except `gallery.html`. A call takes at most 255 files, so a theme
   (about 230 files) fits in one call. Send each `.d.ts` file with
   `contentType: "text/plain"`, because the tool does not serve `.ts`. For
   example, `tokens.json` goes to `project/tokens.json`, and
   `components/Button/preview.html` goes to
   `project/components/Button/preview.html`. The index `design-system.json`
   already points its readme at `project/README.md`.
5. Stamp the copy. In the index you publish, set `lastChange` to
   `{"by": "<the person>", "at": "<now>", "via": "Claude Code · solid-ui-components@<short sha>", "note": "Published from npm run design-system"}`,
   where `<short sha>` is `git rev-parse --short HEAD` of the checkout you
   generated from. Branch 4 reads this stamp. An index already in the
   artifact keeps its `createdOnFiles`.
6. Write nothing into the repo.

**Done when:** the artifact lists every file of the theme folder under
`project/`, its index carries the stamp, and you gave the person its link.

## Branch 4: check whether a published copy is current

A published copy does not update itself, and nothing outside a Claude
session can publish one. Run this check when someone asks, and before a
design session that depends on a recent SUI change.

1. List the person's Design System artifacts (Artifact tool, `list` with
   `type: "Design System"`). Keep the ones titled `Solid UI Components — …`.
2. For each, `read` `project/design-system.json` and take the short sha after
   `solid-ui-components@` in `lastChange.via`. No stamp means an unstamped
   copy: treat it as behind.
3. Run `git fetch origin main`, then
   `git log --oneline <sha>..origin/main -- src scripts/design-system DESIGN_LANGUAGE.md catalog.json`.
   These paths are every source the generator reads. An empty result means
   the copy is current.
4. Report each copy as current, or behind by the commits listed, with their
   one-line subjects. Offer to republish the ones behind with Branch 3.

**Done when:** you named every SUI copy in the account as current or behind,
with the commits that make it behind.
