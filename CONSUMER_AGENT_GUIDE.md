# SUI consumer guide for agents

Read this file before you write or change UI code in an app that uses
solid-ui-components (SUI). It applies to jtf-ui, thorcasting-ui, amygdala-ui,
dside-ui, diddit-ui and every other app that depends on SUI.

This file ships inside the SUI package. Your copy matches the SUI version
that the app has installed. Find it at one of these paths:

- `node_modules/solid-ui-components/CONSUMER_AGENT_GUIDE.md` (apps that link
  SUI as `solid-ui-components`)
- `node_modules/@primestageprime/solid-ui-components/CONSUMER_AGENT_GUIDE.md`
  (apps that install it from the registry)

This guide is for work in an app. For work inside the SUI repo, read SUI's
`CLAUDE.md` and `AGENT_GUIDE.md`.

## 1. The rule

**All visual decisions live in SUI. The app supplies data and callbacks only.**

An app screen composes curried SUI components and passes them data props
(`children`, `value`, `onClick`, `rows`). An app screen does not decide how
anything looks.

Do not add any of these in the app:

- A new `.css` file, or new rules in an existing `.css` file.
- An inline `style={...}` prop.
- A hard-coded colour (`#1a1a1a`, `rgb(...)`, `hsl(...)`). Colours come from
  the theme's `--sui-*` variables, and only SUI components read them.
- A visual or layout prop at render time (`padding`, `gap`, `size`,
  `variant`, `bg`) on a curried component.
- Raw HTML or SVG that draws something a SUI component can draw.
- A third-party UI primitive (a date picker, a chart, a dialog) used
  directly.

```tsx
// WRONG: the app decides how the card looks
<div style={{ display: "flex", gap: "8px", background: "#1a1a1a" }}>
  <span style={{ "font-weight": "bold" }}>{value}</span>
</div>

// RIGHT: the app composes SUI and passes data
<CompactCard>
  <TextValue>{value}</TextValue>
</CompactCard>
```

## 2. Before you write JSX

1. Find the SUI component that does the job. Read all of
   `catalog-index.md`, next to this file, or give it whole to a Haiku
   subagent with the need. It has one line per component, with its depth and
   tags. Do not grep it for the name you expect: a keyword search finds the
   right component far less often than a full read. To look up a name you
   already have, such as `CompactLabel`, search `catalog-variants.md`. It
   lists each variant on its own line with its factory.
2. Use the component with the highest depth that covers the need. Use a
   table before table parts, and a card before card parts.
3. Read its props in `dist/index.d.ts` or in the component's own `.d.ts`
   file under `dist/components/`.
4. List the components you chose before you write the screen.

## 3. When SUI has no component for the job

Do not build it in the app. Do not copy a SUI component into the app and
change it.

1. Stop and tell the user what is missing, in three lines: what the screen
   must show, which SUI component comes nearest, and why that component
   cannot do it.
2. Wait for the user's decision. A new SUI component, variant, size or prop
   needs approval from the SUI owner.
3. After approval, make the change in the SUI repo, on a branch off
   `origin/main`. Follow SUI's `CLAUDE.md` there: the `/workshop`,
   `/sui-build` or `/promote` and `/ship` skills own that work.
4. Use the new export in the app only after the SUI change merges.

A test, a story or a showcase is not a consumer. Only a shipping app screen
justifies a new SUI variant.

## 4. The app's styling check

SUI ships the check as the `sui-check-styling` command. It counts inline
`style` props, hard-coded colours and CSS declarations in each file under the
app's `src/`. It compares the counts against `styling-baseline.json` in the
app root. It fails when a count goes up or when a new `.css` file appears.

To adopt it in an app (one time):

1. Run `npx sui-check-styling --init` in the app root, and commit
   `styling-baseline.json`.
2. Add `"check:styling": "sui-check-styling"` to the app's `package.json`
   scripts, and run it in CI.
3. Add a Claude Code `PostToolUse` hook (matcher `Edit|MultiEdit|Write`) to
   `.claude/settings.json` with this command:
   `"$CLAUDE_PROJECT_DIR"/node_modules/.bin/sui-check-styling --hook`

Rules for agents:

- If the check fails on your change, remove the styling and use SUI. Do not
  raise the baseline to make the check pass.
- If your change removes styling, the check tells you to lower the baseline.
  Lower it in the same commit.
- Old styling in the app is debt, not an example. Do not copy it.

## 5. Theming

The app imports one SUI theme CSS file at its root. That import is the only
SUI CSS the app touches. To change a colour, a font or a spacing value,
change the theme in SUI.

The theme choice lives in Settings, and Settings opens from the profile icon
(Peter, 2026-12-30). Put no other visible theme control or Settings button in the
bar, the nav or a page; keyboard shortcuts are allowed. An app with its own
Settings sheet may open it from the profile icon and hold the choice there, with
one button per entry of `STOCK_THEMES`. Otherwise pass `theme` to `UserMenu`,
`BarUserMenu` or `TopBarActions`, which list `STOCK_THEMES`.

```tsx
const [theme, setTheme] = createSignal(getPersistedTheme());
createEffect(() => loadTheme(theme()));
const pickTheme = (id: ThemeId) => {
  persistTheme(id);
  setTheme(id);
};
<UserMenu theme={{ value: theme(), onChange: pickTheme }} /* user, items, … */ />
```

Do not keep a list of theme ids in the app: it goes out of date when SUI adds or
removes a theme. `THEMES` is the full registry, for tools that work on themes. Type a theme choice as `ThemeId`, so that a
default which SUI removes fails the typecheck.

Selecting an item must not change its size, in any theme. Check this as your
final pass (SUI's `STYLE_GUIDE.md` § *Selecting something must not change its size*).

## 6. Animation

Before you animate anything, read the wiki page `animation-algebra`. Then use
only SUI's `motion` verbs: `motion.emerge("card-7", ".card-7-line", showLines)`.
They take ids or classes and measure the page themselves. Text that arrives
or is reformatted uses `motion.typeIn` or `motion.reformat`. Do not write a
keyframe, a transition, an offset or a duration in the app, and do not add an
animation library. The verbs are in `src/motion/README.md` in this package. If
no verb fits, follow section 3.

Call `motion.setMotionUser(userId)` on sign-in, so that each person keeps their
own choice of Off, Subtle or Whimsical.

## 7. Report

When you finish UI work in an app, report:

- The SUI components you used.
- Each SUI gap you found, and the decision the user made about it.
- Any styling you left in the app, and why.
