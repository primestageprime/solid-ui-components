- **Selecting something no longer changes its size.** `NavLink`, `AppNavLink`,
  `SegmentedInput`, `ValueMatrix`, `MultiSelectFilter`, `HeatStreamGrid`
  labels, `PressableLabelButton` and the nav drop-down keep one weight in both
  states. A selected `ValueMatrix` cell takes a tint and a ring, a full
  `HeatStreamGrid` row or column takes a line, an active `AppNavLink` takes an
  accent outline, and a selected `ListItem` draws its accent edge without
  moving its text. In Material 3, every `SegmentedControl` segment holds the
  room for the check mark (about 16px wider), and `ScrubChart`'s y-axis switch
  drops the mark for a full accent fill.
- **A selected `MultiSelectFilter` chip is readable in every theme.** Its text
  used a colour name that no theme defines, so Material 3 light showed dark
  text on dark purple (2.92:1). It now takes `--sui-on-accent`, and its hover
  fill takes `--sui-accent-dim`.
- **Selected text in bronze clears 4.5:1.** Selected `MultiSelectFilter`
  chips, `SegmentedControl` and `SegmentedInput` segments, `FilterBar`
  lozenges and the `ScrubChart` y-axis switch fill with the new optional token
  `--sui-accent-fill`, which bronze sets to its primary button's deeper red.
  Bronze also sets `--sui-on-success`, so its green segment has a white label.
- **`FilterBar` is readable in every theme.** Its lozenges, search box and menu
  hover used names that no theme defines, so light themes showed near-black
  boxes under dark text. The `MultiSelectFilter` menu hover had the same fault.
- **A test rejects a new undefined `--sui-*` name in component CSS**
  (`src/themes/__tests__/undefinedTokens.test.ts`). It lists the wrong names
  that remain.
