# Changelog

## Unreleased

## 0.315.0 — 2026-12-25

### Added

- `ActionPill`: a pill for something that a person made and can still take back. A press goes to it, and its cross takes it back.

### Changed

- `StackedRolePayRow`, `RolePayRow` and the group rows: the name and a long badge share the line, and each has a limit. The badge gives up its room first, down to about 7 letters (3 on a one-line row), with an ellipsis and its whole text in `title`. Then the name is cut. A badge of 8 letters or fewer stays whole.
- `RegionGrid` and `EarlyRegionGrid`: under 575px of its own width, a grid with an `aside` puts its regions in one column, and scrolls to the aside. `side` gets the full width there, not 3/5 of it. Wider grids, grids with no aside and `PanelRegionGrid` do not change.

## 0.314.0 — 2026-12-25

### Added

- Named parts for looks that apps made with a factory: **`PlainBox`** (a box for a mark, a ref or a pointer handler), **`FillScrollYBox`**, **`InsetScrollFillColumn`**, **`EasedHeightBox`** (a box at a measured height that eases to the next one), **`EarlyRegionGrid`** (a `RegionGrid` that is wide from 1200px), **`ShortProfitLossBar`** (340 × 112 px) and **`SentenceLink`** (a link that reads as part of its text).
- **`LetterPages`** and the parts of a printed document: fixed US Letter pages with a head and a foot, white paper and dark ink in every theme. `LetterPage` holds cards and charts, `LetterTablePage` holds tables. On them go `LetterHeadline`, `LetterTitle`, `LetterSection`, `LetterFigureRow` of `LetterFigureCard`, `LetterPairRow`, `LetterLowPointCard`, `LetterMixPair`, `LetterReadingCard`, `LetterChangeTable` and `LetterAddUp`. Every part is text, borders, filled boxes and simple SVG marks, so that a program can read the pages and write a PDF. The parts measure their words, so a figure, a label or a name of any usual length stays in its card and off the chart's marks.
- Two-line pay rows name the people in a role (`people`), and `RolePeopleDialog`
  edits the names, one field for each head.
- A role row can open to a row for each person (`onToggle`, `expanded`).
- `PayRowList levels={n}`: one pay stands at one x at every indent.

### Changed

- `AssetDetails`: `vendor` and `onVendor` are optional. The "Paid to" field draws only with `onVendor`.
- The light Material 3 theme sets `--sui-cashflow-positive` and `--sui-cashflow-negative` to its own success and danger colors. Before, a cash flow chart on a light page drew the bright colors made for a dark page. An app that set the two tokens itself can remove that rule.
- `catalog-index.md` leaves out a description that only repeats the depth, such as "Composite (Depth 2).". The index is about 2,400 characters shorter.
- A two-line group's bar is as long as a role's slider, thinner and with no
  handle, in place of the range's short span.
- A two-line row always keeps the change badge's room, so the first move of a
  slider shifts nothing.

### Fixed

- `PaySlider`: a press on the handle now counts as a drag, so the fill follows
  the handle at once and the value pill shows.

## 0.313.0 — 2026-12-25

### Added

- `ChartsTrayLayout`: charts and a dial over a tray of controls, and
  `NeutralFillCardSurface`, a full-height card with the plain border.
- `ContractTypeDetails` with `SplitInput` and `RoleHoursFields`: a field for
  every figure of one contract type.
- `DatedJumpRow`: quiet buttons that go to the day each thing starts, with the
  reason on a day that is out of reach.
- `FormDialog`: a `moneyRange` field that can follow the other answers, an
  `optional` figure, a field asked only `when` the answers call for it, and
  `blank`, the field's own words when it is empty.
- `MonthBadgeTable`, `MonthBadgeCards`, `HintedTitle` and `HintedBadges`: one
  badge per row per month, as a table or as cards for a narrow column.
- `ControlCard` and `SeriesMark`: one group of controls in a narrow column.
- `PressableMetricCard`: a `MetricCard` to press, with an edit button in the
  corner on hover, on focus and on touch.
- `RateGauge`: `callouts: "fit"` picks flyouts or corners from the box, and
  `settling` and `pending` draw the gauge between two answers and before the
  first one.
- `WholeNumberInput`, `SignedWholeNumberInput`, `DecimalNumberInput` and
  `AmountInputByScale`: number fields that bake what they take. `DigitsInput`:
  a whole figure that may be absent.

### Changed

- `FormDialog`: the words of an error stand right under their field in the error
  colour, also for a field with no hint. The line above the buttons does not
  repeat them.
- Every number and money field refuses a typed or pasted letter, commits its
  text on Enter before a form reads it, moves only the caret on Home and End
  (also with bounds), and never changes on a mouse-wheel tick.
- **Breaking:** the `changeOnWheel` and `allowedInput` props are removed from the
  number and money fields. Delete `changeOnWheel`: the wheel never changes a value
  now. In place of `allowedInput`, use the field that takes those characters:
  `WholeNumberInput` (digits), `SignedWholeNumberInput` (digits and a minus),
  `DecimalNumberInput` (digits and a point), or `AmountInputByScale` (money).

### Deprecated

- **ActualForecastChart** (with `createActualForecastChart`) and **BalanceReviewChart** are deprecated: use `CashflowCompareCard`, with what happened and the forecast as a pair of lines. **WeeklyCashflowChart** is deprecated too: use `CashflowCompareCard` for its balance. The card does not draw its weekly revenue and expense bars. Nothing is removed and nothing draws differently.

## 0.312.0 — 2026-12-25

### Added

- **`categoryLookOf`** and the theme tokens `--sui-category-1` to `--sui-category-6`: the shape and colour of each category in a list, by place.
- `StackedTimelineChart`: `hoverLabel` may give a `ChartReadout`, a title with a line per series.
- **`KeepClearPopover`**: a hover card that takes the nearest spot that covers none of the boxes a chart names.
- `DenseLabelTable` and `StripedLabelTable`: `DenseTable` and `StripedTable` whose first column is a name, so it keeps the body font.
- `LegendItem.mark`: a `Legend` draws a named mark as the charts draw it (`outline`, `solid`, `translucent`, `lighter`, `hatched`, `missing`, `now`), in the color of a series or in neutral grey.
- `WeeklyHoursChart` (hours a week as bands) and `MonthlyMoneyChart` (cents by month as columns): `StackedTimelineChart` with its mark and units fixed.
- **`MonthlyProfitLossChart`**: revenue, expense and profit or loss per category and month, on the page's plot lock, with averages, season lines, a spotlight and segment pins that drag. With it: `createHeldProfitLossDomain` and `ProfitLossSwatch`.
- `barSeriesColor` and `stackSeriesColor`: the color a chart draws a series in, for a page that marks a name with it.
- `TrendFigureRow`: a name, a small trend line and the figure now, or a quiet word when there is none.

### Fixed

- `CashflowScrubChart`: the name of a line takes the color of the line again when the width of the chart changes. On paper (`PaperSheet`) the name and its leader print in the color of the paper, not of the screen.
- `npm run find`: a composite always ranks above the parts that point at it. One new component could change that order.

## 0.311.0 — 2026-12-25

### Added

- `HeadedStep`, `CheckQuestions` and `ApproveRow`: a step that scrolls as a whole, and what it asks.
- `OpenedCombobox`: a Combobox that a button or a key opens; it takes the focus at once.
- `PrintReport` and `PrintReportTable`: a saved record to read on the screen and to print, with every rule for the paper.
- `PaperSheet`, `PaperBar` and `PaperWhole`: the part of a page that goes on paper. `PrintReport` uses them.
- `ProjectionBench` and `BenchColumn`: the groups, the open group and its payments.
- `AskLine`: a question on the page before a small step that can be done again.
- `QueueStep`, `QueueGroupRow`, `QueuePaymentRow`, `PaymentToPlace` and `QueueEntries`: a step that works through a queue.
- `StepTables`: a step whose answer is a table, with its note, hint, warning and empty line.
- `PairedTables` and `WidePairedTables`: rows of two sides, in two tables side by side or in one.
- `SummaryStep`, `CardBucket` and `AmountCard`: what a flow comes to, in groups of cards.

### Changed

- `PaperSheet`: table headings and chart lines print in one dark accent, `--sui-paper-accent`, in every theme.
- `PaperSheet`: buttons and fields inside the sheet stay out of the print.

### Fixed

- `PaperSheet`: a chart prints at the width of the paper. Before, its screen drawing was squeezed, and its axis text with it. Parts that measure themselves now also measure at a print.

## 0.310.0 — 2026-12-25

### Added

- `AttentionRing`: rings around the one control a person needs next.
- `CaptionedField`, `FieldFlow` and `FieldBlock`: the fields of a form side by side, each with its caption, hint and error.
- `ChipChoice` and `ChipMultiChoice`: a short set of choices as chips that wrap.
- `CompactDayOfWeekPicker`, `CompactMonthOfYearPicker`, `NameAmountGroup` and `SchedulePickerGroup`: sizes and break widths baked in.
- `DescribedChoiceCard` and `DescribedChoiceFlow`: one of a few kinds of thing to make.
- `EditableTitle` takes a `mark`, drawn after the name inside its click target.
- `EntryRow` and `EntryLine`: one entry of a list that opens in a pane.
- `ListDetailPanes`: a list and what it opens, each with its own scroll.
- `PreviewGrid`: what a form comes to, in a few rows of plain text.
- `RecordForm`, `ResultLine`, `FormSection` and `CodeNote`: the editor of one stored thing.
- `TrendList`: one thing in several scenarios, as small lines on one scale.

### Fixed

- `EditableTitle`: the Enter that commits a name is used up (`preventDefault`), so a page whose Enter saves does not save as well.
- `loadTheme`: a switch between themes goes straight from one to the other. In Firefox the look under the theme showed for a moment, because the theme waited for its `@import`s. The web font now loads from a tag of its own, `#sui-theme-fonts`.

## 0.309.0 — 2026-12-25

### Added

- `CashflowCompareCard`: a `pair` takes `range: "primary"`. The card then draws the primary's range under the shaded gap, and lists it in the hover card. Use it for a model beside what happened.
- `PanelRegionGrid`: a list, its detail and short facts, at shares of the width. From 900px it is one row at 1:2:1. Narrower, the list keeps a full-height third, and the detail sits over the facts at 1.618:1. It is `RegionGrid` with the new curried `split: "shares"`. The default split, `"fixed"`, does not change.
- `ShortReportChart` takes `folded`. The room is then only as tall as the header of its collapsed chart, not 320px.

### Changed

- `THEMES` is the one list of themes for every app. An app's theme picker offers all of it and keeps no list of its own (`CONSUMER_AGENT_GUIDE.md` § *Theming*).

### Fixed

- `CashflowCompareCard`: a collapsed pair shows the last balance of its solid line, which the title names first. It showed the dashed line's balance before.
- `AssemblyTree`: a long row name wraps in a narrow column. It pushed the last button of each row out of the card before. `NameButton` wraps for this, and `Button` takes `wraps`.

## 0.308.0 — 2026-12-24

### Added

- `createLinkedRule`: a rule's clauses and a day's facts, each in its own panel, linked so hovering or focusing one lights the other; each clause marked met, not met or can't tell, beside the day's value (from the engine, never worked out in the page). Out of drafts now that the Timeline page is settled.

### Changed

- `GroupedBucketQueue` draws only the rows near the visible part when more than
  100 rows are open. With 1,341 rows, a toggle or a selection takes about a
  fifth of the time. Callers change nothing. The browser's own find sees only
  the drawn rows, so put a filter above a long list.
- **HUD has square corners, and cuts two corners of its panels, cards, tiles and modals, as it cuts its table. No line runs along a cut.** Board panels, gauge tiles, figure tiles and card-level `Surface`s (`radius="md"`, the status surfaces among them) have the top left and bottom right corners cut: 12px on a panel or a card, 8px on a tile or a card with no padding. The straight edges stop at the cut and no line runs along it, as on the table. The other corners, and every other box corner (buttons, inputs, segmented controls, folder tabs), are square, also when an app loads `colorblind.css` after `hud.css`. The older cuts look the same: `corners="clip"` and `"notch"` on `Panel` and `Modal` (`ConfirmationModal` among them) and the modal's close button keep their size and place, and lose the line that HUD drew along the cut. They now also show in an app that loads `colorblind.css` after `hud.css`, where they were square, and in HUD they no longer cut the glow or a menu that opens past the modal. New treatment tokens: `--sui-corner-scale` (HUD `0`, every other theme `1`) squares the corners that a component sizes in px; `--sui-cut-shape`, `--sui-panel-cut` and `--sui-tile-cut` state the cut (`initial` in every other theme). The cut uses CSS `corner-shape`, so it clips no menu, tooltip or focus ring; a browser without it shows square corners. In HUD, `::before` of a cut panel or card (`::after` of a `Panel`, a `Modal` and its close button) draws its border, so a card with an inline `overflow` keeps square corners, and a card that clips in its CSS needs `overflow: clip` and `overflow-clip-margin: border-box`. A `TabTray` card keeps its corner whole where the open tab reaches it. `colorblind.css` now yields its corners to the theme it is loaded with; on its own it looks as before. Pills, dots, avatars, switch tracks and thin bars stay round. The other themes do not change.

## 0.307.0 — 2026-12-24

### Added

- `AnswerLine`: what came of the one thing a page does (busy, done or failed), for a page with no notification bell.
- `ArticlePage`: one long text to read, with a notice over it and a link out at the end.
- `StandaloneLink`: a link on a line of its own, with 44px to tap.
- `CenteredPage`: a page with one short job, such as sign in or connect an account. Its title stands at one height, so it does not move when the content changes.
- **`CashflowCompareCard` `collapse`**: a chevron that folds a card with one chart to its header, with the last balance of its line and the dates. The page holds the state (`collapsed`, `onChange`). `StackedChartFrame` takes the same prop.
- **`src/draft/`**: SUI parts whose page is not settled yet. Its barrel is not published (no `./draft` export, never re-exported from the root or `/unstable`; `draft.test.ts` enforces it), so a release leaves out another page's unfinished parts. Page prototypes import it from source; a settled page's parts move to `src/components/` in one commit.
- **`createLinkedRule`** (draft, not exported from the package): a rule beside the day it is read on, as two halves for two panels. Each clause is marked met or not next to the day's own value, and a clause and the facts it reads light each other on hover, focus and tap.
- `ReportPage`, `ReportHeader`, `QuestionSection`, `AnswerText`, `Figure`, `ReportChart` and `ShortReportChart`: a report a person presents, as numbered questions with their answers.
- `ScenarioOutcomeRow` and `GoalLine`: where each scenario ends up against one goal, to read and not to pick.
- `StrongShareBarList`, `QuietShareBarList` and `ShareBarColumns`: what a total is made of, as a bar for each part with its figure and share.

## 0.306.0 — 2026-12-24

### Added

- **`CategoryMark`** and **`CategoryGlyph`**: one category's shape and colour, the same beside a name and in a chart. `outline` draws it hollow. `categoryDescriptor` gives the mark to the parts that draw a chart `Descriptor`.
- **`ChartTooltip`** takes `active`: the datum to describe when the caller chooses it, not the hovered x. The box then stays inside the chart, above and below too.
- **`StackedColumnChart`** and **`GroupedColumnChart`**: columns over ordered categories, split by the same few parts. Hover, a tap or the arrow keys read a whole category with its total.
- `CashflowCompareCard` can say that a scenario changes: a line takes a `state`, such as "unsaved", for the card's title only. `awaited` names the selected scenario while its figures are not known: only the baseline is drawn, and the plot and the y-axis stay in place.
- `CashflowCompareCard` takes an optional `plotLock`: the time scale of the page, for a chart in another card on the same days. A day is then at the same x on both charts. Without it the card keeps its own.
- `CashflowCompareCard` can share its height with a second chart: `lower` takes `height: "share"`, with optional `weights` and `split`, as `StackedChartFrame` does. A panel without `height` still takes the height it needs. `CashflowChartCard` takes `split` and `weights` too.
- **`FilePickerButton`**, **`FilesPickerButton`** and **`FilesPickerCard`**: a control that opens the file dialog, owns the hidden input and checks each file against `accept`. `FileDropZone` uses the same check, and so also takes a type such as `text/csv`.
- **`NotedCard`**: a card with a title, a one-line note and its content.
- **`PercentScatterChart`** and **`AmountScatterChart`**: one mark per item in its category's shape and colour, with reference lines, quarter names, a trend line and faded marks. Hover, a tap or the arrow keys read a mark, and a hidden list has the same words.
- **`PercentSliderBeside`**: content that takes the width, with one vertical percent slider beside it in a column of fixed width.
- `TabTrayBar`: the bottom bar of a `TabTray` by itself, for a page whose tabs run
  along the bottom and whose body is not one tray card. `TabTray` draws the same
  part, so the tabs stand in the same place on both kinds of page. `TabTray` looks
  as before.

### Fixed

- **`ChartTooltip`**: the hover box is opaque in every theme. Bars, marks and labels no longer show through it in the HUD theme.
- `DirtyComboBox`: the caret's tip does not show while the list is open. It covered
  part of the first row.
- `FolderTab` with `opens="up"` (the bar under a card): the open tab stays in line
  with the other tabs. It stood 1px higher, and 5px higher in Material 3 light.
- `LevelsTimeline` draws at the exact size of its box. In a box with a fraction of a pixel it was a little too small, so a day was up to 1.5 px away from the same day on the other charts of its plot lock.
- `LevelsTimeline` on a plot lock picks the day whose cell is under the pointer,
  the same day as the lead chart. The left half of each day's cell picked the day
  before, for a hover and for a click. A `pickAt` strategy now receives that day.
  A chart without a lock behaves as before.
- `ScrubChart`, and so `CashflowScrubChart` and `CashflowCompareCard`, draws at the exact width of its frame, and reads the pointer in the drawing's own units. In a frame with a fraction of a pixel, the last day was up to 0.5 px from the same day on the other charts of a plot lock, and a pointer near the edge of a day could read the day beside it.
`StackedChartFrame` keeps its charts on the page when its props change. New figures replaced the upper chart's card, so a chart that follows a slider was built again on each step.
- The dev gallery's component list can be reached in a window shorter than about
  800px, and the gallery works on a phone.

## 0.305.0 — 2026-12-24

### Added

- **`DatedChoiceCards`**: a card for each thing that has choices, with the choices by the day they start. A press on a choice reports it, a circle marks a choice that replaces another one, and the filter and sort bar is the one of `ChoiceStacks`.

### Changed

- **`OutcomeCards`** showcase: a live row that works as the Compose page does,
  and a fixed row for each state.

## 0.304.0 — 2026-12-24

### Added

- `StepNote`: the note under a step's header, such as "12 of 14 checked". It owns the gap above it.
- `TabbedCard`: a card with a tab strip, a rule from border to border and the open tab's body. A
  `ThreePanelLayout` in it takes no background of its own.

### Changed

- `CheckboxCell`: Material 3 light and dark draw round corners and a complete border, and no glow. HUD
  keeps its cut corners. In every theme the box edge is now at least 3:1 on the row, the box shows a
  focus ring, a finger gets a 44px tap area, and a check does not change the row's height.
- `Checkbox`, its variants and `CheckboxField`, `CheckboxCell` and `SelectableTable` share one look for
  the box: corners by theme (HUD cuts two, Material 3 rounds all four), an edge of at least 3:1, one
  focus ring and one check mark. Each box keeps its size. A finger gets a larger tap area: 44px high in
  a table, 4px more above and below elsewhere. On a touch screen, a table row with a checkbox is at
  least 44px high.
- Tables: in a right-aligned sortable column, the sort mark stands in the header cell's side padding.
  The label ends where the numbers end, and the mark no longer makes the column wider.

### Fixed

- `BaseTable`: Tab reaches a sortable header, and Enter or Space sorts it. The label and the arrow are
  now a real button. The look, the click and `aria-sort` do not change.

## 0.303.0 — 2026-12-24

### Added

- `CashflowCompareCard`: `baseline` (`ForecastLine`) is a line that is always drawn, solid and in a look
  of its own, whatever is selected. `shown` can be `null` with it. The lines that are not selected are
  now dashed.
- `CashflowCompareCard`: `pointMarks` (`PointMark[]`) puts a dot and a caption on some days of a
  selected line, such as "Truck repair −$12,500". The captions cover no line and no other label.

### Fixed

- `CashflowCompareCard`: on paper the day marks, the captions, the reading and the strip's bars stay
  on their days when the paper is narrower than the screen.

## 0.302.0 — 2026-12-24

### Added

- **`BrandLink`** — the app's name as a real link to its first page, for the `title` of an `AppTopBar`.
- **`ChoiceStacks`**: `onCardSize` adds a "Per card" list right of the sort, where
  the reader picks how many choices a card shows, from 1 to 4. `cardSize` is now a
  `StackCardSize`, one of `STACK_CARD_SIZES`.
- **`PageShell`** — `alerts` holds messages about the page, between the controls bar and the body.
- **`ScrollingPageShell`**, **`PageBodyBox`** and **`PageFillChartBox`** — a `PageShell` whose body scrolls when the window is too short for the least heights of the chart and the body.
- **`TopBarActions`** — `notifications` also takes `busy`, `open`, `arriving` and `emptyLabel`, as `NotificationCenter` names them.
- **`TopBarActions`** — `menuPages` lists extra pages in the account menu under a heading, as real links. `currentPage` marks the open one.
- **`UserMenu`** — after a group of the caller's items, Sign in / Sign out gets the heading "Account".

### Changed

- **`OutcomeCards`**: a card is one column wide, also when there are only one or
  two. The cards no longer stretch across the page.
- **`UserMenu`** — a signed-in user with an empty email reads "Signed in" in the menu, not an empty line.

### Fixed

- **`EntityCard`**: buttons in the bottom line keep their own width, so they no
  longer cover the counts beside a long date. The date line wraps instead.
- **`PageShell`** — each part of `controls` is built once. It was built twice, and the second one was thrown away.
- **`PopoverMenu`** — the open menu is solid in every theme. In HUD the page showed through the account menu and the "More" menu.
- **`AppTopBar`** — a narrow bar shows `beforeActions` (who else is here) in the account menu, under the email. It covered the end of the navigation.

## 0.301.0 — 2026-12-23

### Added

- `AssemblyTree` rows take an `only` action, first in the row: a filter button that
  shows only what is in the row, in another part of the page. It is amber while it is
  on. The buttons' column is 28px wider.
- `TooltipIconButton` takes `pressed`, for a button that stays on or off.
- **`ChoiceStacks`**: a card for each group of choices, and a stack for a group with
  many. A stack opens in place with a card for each choice. It has a `FilterBox` and a
  "Sort by" `Picker`, and the page does the filtering and the sorting.
- **`FilterBox`**: one box that filters by words and by tags. A press lists every
  filter. Typing narrows the page, and offers the filters that the words name at the
  right end of the box. It is as high as a `SearchInput` and a `Picker` beside it.
- `CashflowCompareCard`: `startingBalanceName` names the starting balance line, such as
  "Current balance". The default is "Starting balance".
- `CashflowCompareCard`: `dayMarks` (`{ date, label }`, type `DayMark`) draws a thin upright
  line with its name on a day, such as "Today" or "Forecast made". The name keeps clear of
  the lines, of the plot's edges and of the reading's labels.
- `CashflowCompareCard`: `dayRows` (`DayRow[]`) adds rows to the hover card on some days, such as a
  difference and its reason.
- `CashflowCompareCard`: `differences` (`DayDifferences`) draws a strip under the chart with a
  bar for each day's difference and a legend. The strip has the chart's own days, and a
  pointer on either one reads the day on both.
- `VarianceStrip`: `litX` lights one bar.
- `createPlotLock`: `fullScreen: "together"` keeps the charts of one card in line in full screen.
- `ScrubChart`: the render context has `liveReadoutIndex`, the cell under the pointer or the day
  that another chart on the plot lock hovers.
- `CashflowCompareCard`: the days on which two or more selected lines have the same cash are one line in blocks of their colors. Pointing at a name shows that line whole.
- `CashflowScrubChart`: `sharedRuns` (`CashflowSharedRun[]`) draws such a stretch.
- `CashflowCompareCard`: a balance in `ForecastLine.balancesCents` can be `null`, for a day
  without one, such as each day before a forecast was made. The line is not drawn there,
  and the y-axis, the readings, the gap and the hover card leave the day out. Where one
  line of a pair has no balance, the pointer reads the other one alone.
- `CashflowScrubChart`: a `null` in `balanceLineCells` breaks the chart's own line.

### Changed

- `CashflowScrubChart`, `CashflowCompareCard`: the goal, the starting balance and the cash
  floor (tones `goal`, `opening`, `floor`) all have one look: 1px with 4-3 dashes. The
  color and the name tell them apart.

### Deprecated

- `ChoiceCards`: use `ChoiceStacks`. `ChoiceCards` still works, unchanged. `ItemAction`
  and `ItemRemove` are not deprecated.
- `FilterBar`: use `FilterBox`. `FilterBar` still works, unchanged.

### Fixed

- `CashflowChartCard`, `CashflowCompareCard`: the fitted y-axis goes 4% past the highest line, so that
  line no longer touches the top edge.
- `ChartFrame`, `StackedChartFrame`: a title of words stays on one line. In a narrow card it ends in
  an ellipsis, with the full title in a tooltip, and it no longer covers the chart.
- **`PairedMutationSliders`**: in a card that is too short, the unit under each
  slider no longer runs into the summary line. The pair keeps the height of its
  content, and the card scrolls. The new `FloorStretchRow` in `Layout` does this.
- **`AssemblyTree`**: a row keeps room only for the buttons it has, so its name
  gets the rest of the line. A date in a name never breaks over two lines.
- `CashflowCompareCard`: the amount labels keep off the lines, at rest and on a hovered day. A label
  goes to the nearest free place, and it stays near there while the pointer moves.
- `CashflowCompareCard`: in a pair, the dashed line's edge is under the solid line and no longer hides
  it where the two nearly touch.
- `ScrubChart`: the two axis lines are under the plot, in the layer of the gridlines, so a
  data line that lies on an axis shows on top of it. `CashflowScrubChart` draws a level at
  its full thickness on the edge of the plot.
- `VarianceStrip`: an `other` bar is half as strong, so it differs from a revenue bar in Material 3 too.

## 0.300.0 — 2026-12-23

### Added

- **`ContractTypeCardRow`** and **`RemovedContractTypesCard`** — the row the contract type cards stand in, and the card that offers a removed type back.
- `CashflowCompareCard` has a hover card: the day, then a swatch, a name and a balance
  for each selected line. The card builds the rows from the records it draws the lines
  from. A page passes no tooltip.
- The hover card of `CashflowCompareCard` stays inside the chart with any number of
  lines. When the rows do not fit, it keeps the line nearest the pointer and the lines
  next to it. It ends with "and N more". It keeps one width while the pointer moves.
- New variants: `WidthKeeperBox` and `NoWrapFigureSublabel`.
- `CashflowCompareCard` writes the name of each level at the right edge of the chart:
  "Cash goal", "Starting balance" and "Cash floor".
- `CashflowCompareCard` draws two more levels: `goalCents` and `startingBalanceCents`,
  beside `floorCents`. `CashflowLineTone` gains `"goal"` and `"opening"`.
- A `ForecastLine` can carry its own `color`. The line and its swatch take it, and keep
  the width and the dash that say what the line is. `CashflowScrubChart` takes the same
  as `lineColor`, and as `color` on a balance series.
- `CashflowCompareCard` names its lines by its width: with a leader from each line to its
  name, with the names alone, or, on a narrow chart, in a panel under the chart while the
  pointer is on it. The panel lists every line and takes the place of the hover card.
- `CashflowScrubChart` takes `namesByWidth`. `renderReadout` gets the case as its second
  argument (`LineNames`).
- `CashflowCompareCard` takes `onLit`, and `OutcomeCards` takes `litId`: a pointer on a name
  on the chart lights that scenario's card, and a faded card comes to full strength.
- `EntityCard` takes `lit`.
- `CashflowCompareCard`: a pointer on a name at the right edge lights its line and its
  leader, and the others fade. A grey line takes its own color while it is lit.
  `litId` does the same for a scenario whose card is under the pointer.
- `CashflowScrubChart` takes `emphasizeByNameOnly` and `lineLitColor`, and a balance series
  takes `litColor`.
- `CashflowBalanceSeries.partOf` names the line a series belongs to. A range no longer
  fades while the reader points at its own line.
- A `ForecastLine` can carry `rangeCents`: a low and a high for each day. For
  `{ kind: "one" }` the card draws it as a band round the line that leads, and the hover
  card states it. The other kinds draw no range.
- `CashflowScrubChart` takes `renderReadout`, which draws over the chart at all times in
  place of the hover rule, dots and tooltip. It takes `gutterNames`, the names that the
  right gutter keeps room for.
- `CashflowCompareCard` compares any number of lines. `ComparedLines` gains `none` (every
  line grey) and `many` (three or more, each in its color), and a pair can carry `others`.
  `compareSelected` and `toggleSelected` make it from the selected ids. `all` is
  deprecated and is drawn as `none`.
- `CashflowCompareCard` reads the chart for the reader: the highest and the lowest line and
  how far apart they are, the place of the one that is selected, or the gap of a pair. It
  reads the last day, or the hovered one.
- `OutcomeCards`: `place` can be `"selected"`, for one of any number of selected cards.
  `placeAmong` gives each card its place, and the badges show only for a pair.
- **`ProfitLossBar`** — one figure's profit or loss as a bar on $0: revenue above, expenses below, a named Profit or Loss slice, and the caller's mark at the net. Every theme states its colours (`--sui-pnl-*`).

### Changed

- **`AssetCard`** shows the total the page gives it (`totalOf(quantity)`) and no longer multiplies price by quantity. Null shows "—". `formatExact` words the hover, and `quantityHint` replaces the dial's.
- **`AssetDetails`** takes `terms={null}` when nothing is in use at the month, and then says nothing of payment. A term's field stays in place while the page rebuilds its terms. New hover words: `monthHint`, `usedByHint`, `acquisitionHint`.
- **`ContractTypeCard`** gives each of its `notes` a line of its own.
- **`DivisionCard`** draws its profit bar (`ProfitLossBar`) where a placeholder stood. The page now states `expenseCents` and `netCents`; `divisionBarOf` is gone. A division that is off keeps its name's size and its solid mark, because a hollow mark means a loss. `splitHint` replaces the hover words of the cost split.
- A chart line with the tone `context` is thinner and has shorter dashes in every theme: 1.25px,
  dash 3, space 2 (before: 1.6px, and 5 4 or, in Material 3, 6 4). This changes every
  `CashflowScrubChart`, `CashflowChartCard` and `CashflowCompareCard` that draws such a line.
  The new token `--sui-chart-context-line` sets the thickness, as `--sui-chart-context-dash`
  sets the dashes.
- `CashflowCompareCard`: a line that is not selected is solid, 1px and at half strength, in
  place of dashed. A dash now only means "compared with". Every selected line has an edge in
  the card's background color, and a light shade runs from each day's lowest to its highest
  unselected line.
- `CashflowScrubChart` has the line tone `faint` (token `--sui-chart-faint-line`), `outlined` on
  a series, `lineOutlined` and `spreadCents`.

### Fixed

- `CashflowScrubChart`: the hover rule takes the text colour of the theme. It was white
  in every theme, so it did not show in Material 3 light.
- `CashflowCompareCard`: a line with fewer balances than days stops on its last day.
  The leading line fell to $0 there, and the gap was shaded down to it.

## 0.299.0 — 2026-12-23

### Added

- `npm run visual-qa` also measures a showcase that marks a page with `data-phone-page`, at 390px and 600px in real Chrome: the stack, the tab bar, the sideways slide and the note of the changes bar.

### Changed

- **`FillPaneRailGrid` in a `ProportionalStack`, below 600px:** the rail goes under the pane, both at the full width, and the page scrolls. The pane is 320px high, or 640px for a split `StackedChartFrame`. The layout switches by itself, with no prop. At 600px and wider nothing changes, and `BuilderBoard` keeps its own single column.
- **`TabTray` `placement="bottom"` under a `FillPaneRailGrid`, below 600px:** the tab bar stays at the bottom of the screen while the page scrolls. The last card can scroll clear of it, and the bar keeps the phone's safe area.
- **Tables in Material 3:** a table is a filled block with round corners and a thin line around it, under its header and between its rows. HUD's cut corners and glow are gone from the two Material 3 themes, for `BaseTable`, `TreeTable`, `AssemblyTree`, `SelectableTable`, `FilterableTable` and `TableQuickFilter`. The look is new theme values, `--sui-table-*`. A plain action button on `SelectableTable`'s selection bar is now readable there; it had the bar's own colour. The other themes look the same.

### Fixed

- **`ChangesToolbar` and `MutationToolbar`, below 600px:** `emptyNote` has its own line under the title and the buttons, and the bar grows to show all of it. A long note was cut at the top and the bottom.
- **A bar of `FolderTab` `opens="up"` (`TabTray` `placement="bottom"`), below 600px:** a bar that is wider than the phone scrolls sideways inside itself, so the page no longer slides. The open tab scrolls into view.
- **`SelectableTable`:** in Material 3, a danger action on the selection bar has a light ground (near-black in the dark theme), so its red label is readable on the accent bar. In the other themes the label stays readable on hover too. In every theme, a row's checkbox shows a ring while the keyboard is on it.
- **`SelectableTable`:** a click on a row's checkbox left the box showing the opposite of the selection. It now shows what is selected.
- `SelectableTable`: Space on a row's checkbox selects the row. Before, only a
  press with the pointer did.

## 0.298.0 — 2026-12-23

### Changed

- `ConfirmationModal` and `ConfirmListDialog` draw no ×. Cancel, Escape and a click outside still give up, and still do nothing while an answer runs. The header keeps its height. A test that pressed `Close modal` in one of them must press Cancel.
- `ConfirmationModal` with `alternatives` is wide enough for its buttons on one line: 520px for three, 720px for four or more, whatever smaller `size` it was given. On a phone the buttons fill their lines, four stand two by two, and each has a 44px tap area.
- `FormDialog` is 520px wide, and on a phone it keeps the page margin. Every label is regular weight, 8px over its field; a hint is larger and close under its field; fields are 12px apart. The reason it can't be sent stands under the fields, on a line that is held. Seven fields and a note fit a window 844px high. A field with no hint holds no line for an error: its frame turns red, and the error is read aloud and shows under the fields.
- The main button of `FormDialog`, `NameDialog` and `ConfirmListDialog` is as wide as its word, shows dots while it runs, and is an outline while it is off.
- **`SegmentedControl` in Material 3:** the picked answer is a solid accent chip in a frame, as in `SegmentedInput`, at every size (`HorizonPicker`, `HorizonRangePicker` and `FormDialog`'s choices too). The check mark, the space each segment kept for it and the lines between segments are gone, so a row is narrower. New theme values `--sui-segment-end-corner` and `--sui-segment-corner` set a segment's corners. The other themes look the same.

### Fixed

- Confirm dialogs, and panels, sections and boxed tabs with cut corners, no longer keep HUD's cut corners when an app imports `hud.css` and loads another theme over it: the four corners are round and the border is whole. In HUD the border now follows each cut of a dialog and a panel.
- `EmptyState` fits a short panel: the room above and below its message gives way first, so the buttons stay in view. The title and the message are 4px apart.
- `FormDialog`: a pick in a `choice` or `pick` field no longer leaves a
  computation behind. Solid warned that it "will never be disposed".
- `LabeledDivider`: a long label wraps, and a short piece of the line stays at
  each side. Before, it was cut off at the edge. This covers the group labels
  of `ChoiceCards`.

## 0.297.0 — 2026-12-23

### Fixed

- `OutcomeCards`, `ChoiceCards` and `AssemblyTree` keep each item by its `id`.
  A page that passes a new list no longer replaces the card or button that has
  the keyboard.
- `TreeTable`: a row keeps its element when it opens, closes or gets new data,
  so its chevron keeps the keyboard. `BaseTable` reads `rowDrag` and `rowDrop`
  live.
- `EntityCard`: a long `timing` wraps inside the card. It ran over the next
  card, for example with a long `source` in `ChoiceCards`. A card
  beside a taller one keeps its lines together at the top.
- `EntityCard`: when a text `timing` wraps, each ISO date in it stays on one
  line. This covers the `source` of a `ChoiceCards` card.

## 0.296.0 — 2026-12-23

### Added

- `CashflowChartCard`: `subject` names what is on the chart, after the title.
  `createCashflowChartCard` takes `zeroOnAxis: false` for a y-axis that fits the
  drawn lines alone.
- `NotificationCenter` takes `arriving`. A notification that arrives while a `Modal` is open then shows over the dialog, where a person can read and dismiss it. It takes no focus, stays clear of the dialog's header, its action buttons and the field in use, and takes the first Escape. The bell's own list stays behind a dialog.
- `OutcomeCards`: an outcome with figures takes an optional `foldId`, the id of
  the calculation the figures came from. The card carries it as `data-fold-id`,
  so a test can prove that a page reads one calculation.
- `NumberSettingRow`: a settings row with a number that saves on Enter or on leaving the field. A number that cannot be saved is never sent, and the line under it says why. Escape puts the saved number back. `ThemedNumberInput` takes `fit`, a range that sizes the field and limits nothing.
- `SubmitFieldRow`: a text field with its button directly after it. The button is off while a send would fail, and the field keeps its text after a refusal.
- `AccountSection` takes `title`, so several accounts can have their own names.

### Changed

- `CashflowCompareCard`: its title names what is compared: "Cash Flow · All
  pinned", "Cash Flow · Busy summer", or "Cash Flow · Busy summer against Quiet
  winter". Its y-axis fits the lines and the floor instead of zero.
- **Breaking:** `OutcomeCards`: an outcome with figures needs `monthlyCents`, its
  net change a month. The card shows it at the bottom left ("+$23.2k/mo"). The
  "Solvent", "Out", "Loading" and "No result" badges move to the top right,
  beside "Primary" or "Secondary". Money reads "$708k", with a small k.
- **Breaking:** `ManagedListSection` no longer takes `class` and `style`. It draws as a `SettingsSection`, with the same heading as the rest of a settings page.
- `SettingsPageStack` stops at 900px in a wide window. A narrow window is filled as before.
- `NumberSettingRow`, `BalanceEditRow`, `AccountSection` and `SubmitFieldRow` no longer show "Saved.", "Added.", "Deleted …", "Changes dropped." or "Done.". Tell the person in a notification when `onSave`, `onDelete` or `onSubmit` succeeds. Problems and refusals still show at the field. `NumberSettingRow` says "Saving…" while a save runs, in room that it holds from the start.

### Fixed

- `AccountSection`: the form for a new account works after a delete whose row was gone before the answer came. It stayed locked before.
- `AccountSection`: Escape in its question keeps the account and leaves the dialog around it open.
- Tabs, the more button, HUD's dialog close button and the link in a settings row have 44px tap areas on a touch screen. Nothing drawn changes.

## 0.295.0 — 2026-12-23

### Added

- `CashflowCompareCard` and `CashflowChartCard` take `lower`, a panel under the chart in the same card, also in full screen. `StackedChartFrame`'s `lower` takes `height: "content"`, for a row of cards.
- `ChoiceCards`: a choice takes a `remove` button (a trash can, or a minus with `deletes: false`), and `effect` is optional.
- `WrapSublabel`: a sublabel that wraps, also inside a parent that cuts text to one line.

### Changed

- `CashflowChartCard` and `CashflowCompareCard`: the title is "Cash Flow".
- `OutcomeCards`: each outcome takes a `kind`: `"figures"`, `"failed"` with its `reasons`, or `"loading"`. `runsOut` is a day as text ("2027-03-04"), not a `Date`. Add `kind: "figures"` to the outcomes you have.

## 0.294.0 — 2026-12-23

### Added

- **`AccountSection`** — the one account of a company on its settings page: name and kind to edit, source and balances to read, and a delete that asks first. `onSave` and `onDelete` answer done or refused with a reason.
- `AlsoHere`: who else has the page open, as up to three circles with initials and a "+2" for the rest. A hover or the keyboard shows the full names.
- `AppTopBar` takes `beforeActions`, a place left of the bell.
AppMain: `belowSubHeader` sets the top padding of a padded body under a SubHeader to 8px, the gap between cards. `PageShell` sets it.
- `AssemblyTree`: a tree of things built from other things, with put-in, edit, delete, pin and open buttons on its rows, an add button on the label line, and drag and drop.
- **`AssetCard`** / **`AssetDetails`** — new composites, ported from the Thorcasting CapEx builder: an asset card with an in-use switch, a whole-unit quantity dial against the month before and the total (cents), and the full editor its More opens.
- **`BalanceEditRow`** — a balance and the day it is true for, saved as one fact, with an optional offer from a bank.
- `BarCountButton`: a top-bar button with a count on its corner, for background work such as a job queue. It draws the same badge as `NotificationCenter`'s bell, and the badge pulses while work is running.
- `BoardGrid` (`ScenarioBoardGrid`): side, charts and rail regions on one page; the rail moves from top-left to the right edge at 1600px.
- `CashflowChartCard`: the cash flow chart in its card, with the y-axis button, full screen and the lock dialog. The card owns the y-axis state. A call site passes data and callbacks only; `datasetId` fits the axis to a new scenario. Factory `createCashflowChartCard`.
- `createCentsYAxis(fitCents, resetOn?)`: the y-axis strategy for a money chart. It runs in dollars and returns the domain in whole cents. A new `resetOn` value drops the held marks to the current fit.
- `CashflowCompareCard`: the cash flow card for comparing forecasts. The page passes the lines and what is compared, and sets no tone or fill.
- `CashflowSeriesFill.tone: "gap"`: the space between two lines on `CashflowScrubChart`, solid green where the series is above and striped red where it is below.
- `CashflowScrubChart`: line tones. `lineTone` and `CashflowBalanceSeries.tone` (`"focus" | "context" | "edge" | "floor"`) take colour, width and dash from the theme; `CashflowSeriesFill.tone: "focus"` washes a range band in the primary colour. Exported type `CashflowLineTone`.
- Design-system live bundle: `SUI.lib` (the package's functions, e.g. `createPlotLock`, `dirtyComboModel`, `dailyCells`) and `SUI.wrap(component)`; React elements inside a plain-object prop (`lower={{ body: <X/> }}`) now render, and each keeps one React root across renders, so the parts inside keep their state.
- **`ChangesToolbar`** — `MutationToolbar` with `A` on Add. `MutationToolbar` also takes `addLabel`, `addDisabled`, `resetLabel` and `resetDisabled`, and `emptyNote` is optional.
- `ChoiceCards`: draggable cards under a labelled divider for each group, with an edit button and an open button.
- **`ConfirmationModal`** and its variants — `alternatives` adds more answers between Cancel and Confirm, as data. `onConfirm` can return a promise: the pressed button spins, the others are off, and the dialog stays open until it settles. New: **`SmallDangerConfirmationModal`** and **`SmallConfirmationModal`** (360px).
- **`ConfirmListDialog`** — a small dialog for one step that takes other things with it: what goes, in groups, then yes or no.
- **`ConnectionBar`** — the state of the connection, pinned to the bottom of the window with a solid fill while it is not healthy.
- **`ContractTypeCard`** / **`NewContractTypeCard`** / **`ContractTypeDials`** — new composites (Depth 4), ported from the Thorcasting Contracts builder: a contract type as a card of vertical dials (Avg amount in cents, Avg duration, Cost share) with reset, remove and Details, and the "+ New type" card.
- **`CopyField`** — a read-only value with a Copy button. It says "Copied" only after the browser confirms the write, and otherwise selects the value and says to copy it by hand.
- **`DenseTable`** — `BaseTable` with `compact` baked and no height cap.
- **`DivisionCard`** — new composite (Depth 3), ported from the Thorcasting Divisions builder: a fixed card with the division mark and name, an Enabled switch or "Signed work only", the chart bar (a GapBox until SUI has a Primitive for it) and the cost split.
- `createDragTransfer`: drag one thing onto another. It gives a source its handlers, and a target its handlers and its state (ready, over, refuses).
- `TreeTable` and `BaseTable` take `rowDrag` and `rowDrop`: rows that can be picked up, and rows that take a drop. A row that refuses the load fades.
- `DropdownHorizonPicker`: `HorizonPicker` as a drop-down, for touch widths. It is a curried `Picker` with the same lengths, and it is as wide as its longest option wherever it is put. `createDropdownHorizonPicker({ label, options })` locks other words or lengths.
- **`EmptyState`** — an optional `title` and up to two `actions` (`{ label, onPress }`), the first one primary. Without them it draws as before. `CenteredClusterRow` comes with it.
- `EntityCard` takes `drag`, a source from `createDragTransfer`: the card can be dragged onto a table row or any other target.
- `EntityCard` takes `drop`, a target from `createDragTransfer`. A line marks the card while a load it takes is over it, and the card keeps its size.
- `EntityCard` takes `muted`: the card fades while others are chosen and this one is not. It keeps its size and still takes a click.
- **`FieldWrapRow`** — new curried `Row` variant: form fields 8px apart on one bottom line, wrapping.
- `FillCashflowScrubChart`: the cashflow chart that grows to its container's height, with `chartHeight: "fill"` curried in. It takes data and callbacks only. Exported type `FillCashflowScrubChartDataProps`.
- **`FillSimplePanel`** — `SimplePanel` that fills the height of its cell.
- **`FormDialog`** — a `choice` stacks its answers where a row does not fit, and can start with nothing picked. The new field kind `several` ticks any of a few options and gives their ids. `cancel` names the button that gives up, and `elsewhere` adds a button that leads to another place. `SegmentedControl` takes `stacked`.
- **`FormDialog`** — a few questions in a small dialog and one typed answer: `fields` says what to ask, and `onSubmit` gets a value for each key (money as integer cents) and answers done or refused. While a send would fail the main button is off, and a line above it says why. `NameDialog` says why too.
- `GaugeTilesLayout` (`CardGaugeTilesLayout`): the head, gauge and two tile regions of a gauge card, laid out by the card's own shape.
- `GaugeTilesPanel` (`SlopeTilesPanel`): a gauge card with two tiles, above and below the gauge when tall, stacked beside it when wide.
- `HorizonPicker`: how far ahead a page projects. It shows the label "Horizon", then 3m, 6m, 1y and 2y. `createHorizonPicker({ label, options })` locks other words or lengths. Moved from thorcasting-ui.
- `HorizonRangePicker`: `HorizonPicker` and the dates it covers, in one control: 3m, 6m, 1y and 2y, then "2027-01-01 – 2027-12-31". It takes `start` and derives the last day from the horizon, so the two cannot disagree. It keeps room for its widest dates, so a pick moves nothing. On a screen under 768px wide, the word "Horizon" goes. Under 600px, it is one drop-down, "1y · 2027-01-01 – 2027-12-31". Under 380px, the drop-down shows "1y" and no dates. `createHorizonRangePicker({ label, options })` locks other words or lengths.
- `Icon`: `light-mode` (sun) and `dark-mode` (moon), after M3's light_mode / dark_mode, for a theme switch.
**`LaterRolesRow`** (PayRow family): the last row of a `PayRowList`, "2 roles start later", in a dashed outline. It opens a menu of the roles with their start days; `onPick` gets the role's id. New curried `RowPopoverMenu` (`triggerStyle="row"`) draws it.
- `ListHeader`: the line above a list of cards, with its label at the left and an add button at the far right.
- `TreeTable` takes `add`, and `BaseTable` takes `headerAction`: a button at the far right of the header row. The header row then stays when the table is empty.
- Treatment tokens `--sui-chart-focus-dash` and `--sui-chart-context-dash`: Material 3 draws the focused scenario line solid and the baseline dashed; other themes keep the consumer's dashes.
- `RolePayRow` / `GroupPayRow`: the prototype's column widths (name 120px, amount 84px, heads 64px), so the slider gets more of the row.
- M3 theme generator: `M3ThemeSpec.scheme` (`"tonalSpot" | "monochrome"`). `"monochrome"` makes every role a pure grey except the error roles. The default is `"tonalSpot"`, so the shipped themes do not change.
- **`NameDialog`** — a small dialog that asks for one name. `onSubmit` answers done or refused with a reason. `FieldMessageBox` comes with it, and `NameInput` now takes `readOnly`.
- `NamedPair`: the names being edited or compared, with their badges, the state of the work, Save and Undo, for `SubHeader`.
- `NavTabs`: one strip of tabs for moving around. `to="pages"` is a nav of real links; `to="panels"` is a keyboard tablist. The theme decides the look through the `--sui-nav-*` tokens: an underline in the hand-written themes, a filled pill in Material 3. Tabs that do not fit fold into a menu, the current tab always shows, and the order never changes. Curried `CompactNavTabs` and `CenteredNavTabs`. `Tabs` and `OverflowNav` are unchanged.
- `OutcomeCards`: a card for each forecast in a row that fills the width, with its sparkline, last balance, a "Solvent" or "Out" badge, and its side of a comparison.
- **`PageShortcuts`** — new composite (Depth 3): single-key shortcuts for a page or panel (`{ key, label, run, group? }[]`) on the hotkey registry, ignored in text fields, with ⌘/Ctrl/Alt held, and while a dialog is open; the same list feeds ShortcutHelp. Also `usePageShortcuts` (Solid) and the pure `pageShortcutRows`.
- **`PageStatus`** — what stands in for a page that loads, is slow or failed, as one `status` value. `TechnicalDetailText` and its layout parts come with it.
- **`RolePayRow` / `GroupPayRow`** — new `badges` prop (strings): short tags such as "New" drawn as `TagPill`s after the name; the name shrinks first.
`StackedRolePayRow`: a struck row with `onHeads` keeps its stepper, at 0. − is off, and + ("Bring Ana back with one head") calls `onHeads(1)`. The rest of the row fades, and the name has a line through it. New text variant `StruckRowNameLabel`.
**`createRoleLift`**: hold a role's name for 500ms on a two-line row to lift the row and drop it on another group. `StackedRolePayRow` takes `lift`, `StackedGroupPayRow` takes `drop`; a row without them behaves as before. It works with touch, Escape cancels, and the row and its slider stay in place while a copy follows the pointer.
**`RowNameField`**: the rename field for a two-line pay row's `nameEditor`. It lies on the name in the same place and type, so a rename moves nothing in the row. `onSave` gets a new, trimmed name on Enter or blur; `onCancel` is called for Escape, an empty name or the same name.
RolePayRow and GroupPayRow (PayRow, Depth 2): one row of the payroll list, name · PaySlider · amount · heads. A role row renames, drags, types and steps heads, with a ⋯ menu; a group row toggles open over a read-only bar at its mean.
PaySlider (Depth 1): one pay on a horizontal Material 3 gapped track over the role's own range, with the change from a saved pay drawn on the track (a lighter stretch for a raise, a dashed outline for a cut, a caret at the saved pay) and a read-only bar for a group. `createPaySlider`, `payDomainOf`, `payPercentOf`.
- `Picker`: pick one item from a drop-down list. The theme decides the look through the `--sui-page-control-*`, `--sui-bar-control-*` and `--sui-nav-active-*` tokens, and the place decides the size: it fills a form field, hugs its longest label in a row, and takes the small control height in a `SubHeader` or an `AppHeader`. Picking never changes its size. An option that can't be picked carries its reason. In an `AppHeader` it is plain text until hover, keyboard focus or open. Every theme declares the six new control tokens, one look for each place (`ControlPlace`: `page`, `bar`). `Dropdown` and `Select` are unchanged.
- `createPlotLock({ labels: "shared" })`: the stacked charts name their lines one way together, in one right gutter (same plot width) or, without room, in a key in each head (`labelMode`, `lockLabelMode`).
- `CashflowScrubChart` and `LevelsTimeline`: `emphasis` and `onEmphasis` link a head legend and the lines both ways; `LevelsTimeline` labels its rails in the shared gutter.
- `StackedChartFrame`: `legend` and `lower.legend` put a chart's key under its title row.
- `PopoverMenu`: an item with `href` draws a real link (`<a role="menuitem">`), so a middle-click opens a new tab and a client-side router sees a plain click. Choosing it closes the menu and skips `onSelect`. An item with no `href` is unchanged.
`RateGauge`: `callouts: "dial"` draws the dial alone (no words, no brace), centred and as tall as its box allows. `GaugeTilesPanel` and `GaugeTilesLayout` gain `reading` (`GaugeReading`: a headline figure and a note), set beside the dial when the card is wide and under it when tall.

RateGauge's dial mode words the scale's ends when the curry gives `formatScale`. Its bands take the treatment's `--sui-gauge-band-gap`: in Material 3 a stroke of the panel's fill thins the ring, opens a gap between bands and rounds their corners.
- `RowDeleteButton`: the delete button of a table row or a list card. It is faint until its row is hovered or the keyboard is in it, and shows in full on a touch screen.
- **`SettingsSection`**, **`SettingRow`** — a titled group of settings, and one setting with its label, its hint and any control. The row names and describes its control from the label and the hint. Controls start on one edge, and go under their labels where the row is narrow.
- **`SettingsPageStack`** — the column that holds the sections of a settings page. `FlushDivider` and `SettingLabelText` come with them.
- `ShortDateRange`: a range of calendar days on one short line: "Jan–Dec 2027", "Jan 1 – Apr 1 ’27". It takes `start` and `end`, both inclusive, and reads them in UTC, so the days are the same in every time zone. A screen reader gets the full dates.
- `IsoDateRange`: the same range as two full dates, "2026-12-22 – 2027-12-21".
- **`SmallIcon`** — `Icon` with `size: "sm"` baked.
- **`SmallModal`** — `Modal` with `size: "sm"` baked, for a dialog with one field or one short list.
- **`SpanTooltip`** — `Tooltip` with `triggerAs: "span"` baked, for a tooltip around a button or a link.
- `StackedChartFrame`: `panelControls` gives each split card its own full-screen and minimize buttons.
- `StackedChartFrame`: `yAxis` / `lower.yAxis` (SUI's y-axis mode split button, shared with `ChartFrame`; type `ChartYAxisControl`) and `readout` / `lower.readout` (the hover readout: date, value, change; type `StackedReadout`), so a stacked chart's header needs no consumer-built controls.
- Design-system live bundle: `SUI.solid` (`createRoot`, `createSignal`, `createEffect`, `createMemo`, `batch`, `untrack`) — the same Solid the components run on, for state SUI's hooks keep (e.g. `createYAxisStrategy`).
- `TabTray`: `overflow` keeps the bar on one line; tabs that do not fit go into a "+N" menu and the open tab always shows.
The treatment contract covers the app shell: the page ground and the headers (`--sui-page-bg`, `--sui-header-bg`, `--sui-header-rule`), the header's icon buttons and avatar (`--sui-header-icon-*`, `--sui-avatar-*`), the brand (`--sui-brand-*`), primary nav links (`--sui-nav-*`: underline or tonal pill), segmented controls (`--sui-segment-*`: the selected segment's fill, ink and check mark; the small control's chips or outlined segments) and the plain button at rest (`--sui-btn-*`). A hand-written theme may declare a token `initial`, which keeps the component's own value. In Material 3 the page is one surface, the nav and the horizon are pills, and a plain button is outlined with primary ink. DirtyComboBox at the title size draws an "Unsaved changes" badge, then Reset and Save as labelled buttons; "New" moves to the name menu's footer (labels `resetButton`, `unsaved`).
Themes gain a treatment contract (`src/themes/treatment.ts`, exported as `TREATMENT_TOKENS`, `LEGACY_TREATMENT`, `M3_TREATMENT`): tokens for how surfaces are drawn, beside the colour roles. Panels (`--sui-panel-*`), figure tiles (`--sui-tile-*`), labels and headline figures, TabTray tabs and tray (`--sui-tab-*`, `--sui-tray-*`) and RateGauge bands (`--sui-gauge-*`). Every hand-written theme declares today's look (`LEGACY_TREATMENT`, unchanged); m3-light and m3-dark declare Material 3's filled tonal containers, chip tabs and extra-large corners. Surface gains `panel` and `scope`; StackedChartFrame's split cards use them, so `split` colours become each card's scope.
- `TopBarActions`: the actions at the end of an app's top bar (bell, light/dark switch, Settings, account menu), from data and callbacks only. It shrink-wraps its buttons, the bar places it, and every button has the same box, radius and ink.
- `BarIconButton`, `BarTooltipIconButton`, `BarUserMenu` and `PopoverMenu` `triggerStyle="bar"`: the shared 32px top-bar button. `NotificationCenter`'s bell takes the same rule and looks as before.
- `HugClusterRow`: a row whose box is exactly its children, on both axes.
- **`TypeToConfirm`** — a danger card that runs an action after the person types an exact phrase. `onConfirm` answers done or refused with a reason, and the card shows the reason. `PrimaryEmphasisBody` comes with it.
- **`UnclippedProportionalItem`** — `ProportionalItem` with `scrollWhenSmall: false` baked.
- **`UndoRedoControl`** — new composite (Depth 3): undo and redo icon buttons, disabled when there is nothing to step to, with ⌘Z / Ctrl+Z and ⇧⌘Z / Ctrl+Shift+Z. Ships the pure history helper `createUndoHistory` / `pushHistory` / `undoHistory` / `redoHistory` / `canUndo` / `canRedo` (cap `UNDO_HISTORY_CAP` = 80), and the `redo` icon.
- **`UpperFixedAxisFramedCashflowScrubChart`**, the fixed-axis cash flow chart for
  the upper place of two charts on one `plotLock`. It draws its tick marks and no
  month labels, and the plot takes the 18px that frees. The chart below draws the
  month labels for both. It bakes the new `hideXLabels` of `createCashflowScrubChart`
  and `createScrubChart`.

### Changed

- `AppTopBar`: one header for every app, with one rule for a narrow bar. The nav keeps at least 160px and folds into its own menu, and the switcher ends its name in an ellipsis. In a bar under 600px the switcher stands in for the title, the bar's padding is one step smaller, and `TopBarActions` moves the mode switch and Settings into the account menu.
- `BarNavBox`: the nav's place in a top bar.
- In a Material 3 `AppHeader`, `NotificationCenter`'s bell is now 32px, like the bar buttons beside it. It was 40px with a fill.
- **`MutationToolbar`**, **`ChangesToolbar`** — when the row has no room for every change chip, the chips become a `Picker` with the same changes and a × on each row. Before, the chips that did not fit were cut off. `Picker` takes its 28px height in a chart's title row, and its rows with an action are 44px tall on a touch screen.
- **`ConfirmationModal`** and its variants — Escape, the overlay and × do nothing while `loading` is true or an answer is pending. Before, they closed the dialog under the running work.
- **`DangerConfirmationModal`** — opens with focus on Cancel when its body has no field. Before, it opened on the confirm button, so a second Enter deleted.
- **`GroupedChipPicker` always shows a group's count.** A group chip reads
  `label (n/total)` before you select it too, as the `single` and `sections`
  layouts already do. Its figures all have one width. Selecting a group, or
  picking one of its members, no longer changes the chip's width.
- `Icon`: `settings` now draws the gear, the same drawing as `gear`. It drew a hub with eight rays, which reads as a sun. For a sun, use `light-mode`.
- M3 themes: the focused chart line (`--sui-chart-focus-line`) is 2px, down from 3.5px.
- **`LevelsTimeline`** — `railColors: "series"` paints each level in its series colour (`levelColorAt`), keyed by `levelKeyItems(levels)` for a `Legend`; `formatFlag` names flags by day on a pill; `today` draws a dotted "Today" rule (`todayLabel`). Defaults unchanged.
- **`Legend`** — `marker` on an item draws a point marker (circle, triangle, square, diamond, triangle-down, star, plus, pentagon; `legendMarkerAt`).
- **`RateGauge`** — `ring: "thin"`: a hairline ring drawn as one pill, its zones meeting at straight seams, round only at the two outer ends; needles keep their clearance from the ring's inner edge.
- **`GroupPayRow`** — the group's name takes its own width (up to 60% of the row) instead of the role rows' 120px column, so it no longer truncates.
- **`PayRow`** — `badge`: a status badge after the name ("New").
- **`StackedRolePayRow`**, **`StackedGroupPayRow`** — new: the pay slider on its own line, the row's whole width. The ⋯ menu stands last on the top line in a fixed column (empty on a row with no menu); a group's bar is the range's span with a tick at the mean.
- **`PaySlider`** — `bar: "span"` for a read-only bar (`createPaySlider`); the handle's hit area is 32px wide, drawn at 4px.
- **`PaySlider`** — fixed: a pointer press or drag on the track moved nothing (the track's `ref` replaced Kobalte's own); keys still worked.
- **`Button`** — `hit`: a 32px hit area round a smaller button. `TonalStepButton` takes it.
PayRow: the change badge has a fixed 40px slot and the amount its own, in tabular figures, so badges line up on every row and keep clear of the track.
PayRow: a row without `onHeads` or `onType` (a group row) shows its bare count and amount in columns only as wide as their text, so its bar gets the room.
`StackedGroupPayRow`: a round tinted button before the name opens the group (new `RoundDisclosureButton`: 24px, 32px on touch, its chevron turns down when open). A tap on the bar or an empty part of the row toggles too. With `onRename`, a tap on the group's name renames it; `nameEditor` works on a group.
`StackedRolePayRow` / `StackedGroupPayRow`: the head count is the same 14px bold figure as the pay amount, and so is an amount nobody can type. New `savedHeads` prop: a count that differs from it is underlined. The stepper column is 76px, so two digits fit without a move.
`PaySlider` follows the payroll sliders prototype of 2026-12-18: rows share an `axis`; the range ends are brackets ("[" and "]") and `range: null` draws none; the track is 16px and lighter outside the range; a drag clamps to the range while the pay is inside it and runs the whole axis once a typed pay sits outside; off the range the fill turns tertiary; a cut is a dashed outline of the whole old fill; a value pill floats over the handle while dragging and names a range end (`edgeLabels`); positions glide when the axis changes. New pure rules `paySideOf` and `payDragRangeOf`. `PayRow` passes `axis` through and takes `range: null`.
PaySlider: no gap round the handle (`--sui-pay-slider-gap` 0); the light gap hid the whisker and caret. A stated departure from Material 3.
PaySlider: the range is drawn as a sideways whisker (a tick at each end joined by a thin line) instead of brackets.
- `Picker` in an `AppHeader` is as wide as the picked name, so a pick can move the items after it. Everywhere else it still holds the width of its longest option.
`PopoverMenu` (and every menu built on it) opens upward when it does not fit below its trigger and there is more room above. It stays inside the viewport, and scrolls inside itself when neither side has the room. A menu that fits below stands where it did.
- **BREAKING: the Bronze and Bronze (dark) themes are gone.** `themes/bronze.css`,
  `themes/bronze-dark.css` and the theme ids `bronze` and `bronze-dark` no longer
  exist. Use `m3-light` or `m3-dark`. A browser that saved one of the old ids
  falls back to the app's own default. Before an app takes this version it must
  drop its own references: bookclub-ui imports `bronze.css`, thorcasting-ui and
  dside-ui offer both in their theme pickers, and thorcasting-ui's theme tuner
  checks itself against `bronze.css`.
- Every list with a delete button follows one rule: the button is faint at rest, full on row hover or keyboard focus, and full on a touch screen. `MutableList`, `ActionListItem`, `EntityCard`, `SlotCard` and table `rowActions` hid it before. `RemovableItemCard`, `ManualConfigCards`, `ContractTypeCard` and the `delete` / `remove` table actions showed it in full.
- `EntityCard`: the remove button has its own place at the end of the top row. It no longer covers the status.
- `ScenarioComboBox`: the none row reads "Baseline" (was "None"). The baseline is no scenario, so picking it is the none choice; the menu no longer shows both.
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
- **A theme can set the fill behind selected text.** Selected `MultiSelectFilter`
  chips, `SegmentedControl` and `SegmentedInput` segments, `FilterBar`
  lozenges and the `ScrubChart` y-axis switch fill with the new optional token
  `--sui-accent-fill`.
- **`FilterBar` is readable in every theme.** Its lozenges, search box and menu
  hover used names that no theme defines, so light themes showed near-black
  boxes under dark text. The `MultiSelectFilter` menu hover had the same fault.
- **A test rejects a new undefined `--sui-*` name in component CSS**
  (`src/themes/__tests__/undefinedTokens.test.ts`). It lists the wrong names
  that remain.
- `SubHeader` takes the thickness of its bottom rule from its own token, `--sui-subheader-rule`. It used `--sui-header-rule`, the app header's token. A custom theme that sets `--sui-header-rule` to `0px` must also set `--sui-subheader-rule` to `0px` to hide both rules.
- Material 3 light and dark now draw a 1px rule under the app header and under the sub-header (both tokens are `1px`). They drew neither.
TabTray: the bar is as tall as one tab (`--sui-tab-height`, 32px in Material 3) and the tray top padding is 8px, so the strip sits tighter.
- On a touch screen, a small icon button, a small primary button, a bar button, and
  the triggers of PopoverMenu and Picker take a tap over up to 44x44px. The drawn
  size and the layout do not change, and a mouse sees no change. An area never
  takes a tap that another control had: it grows at most 8px sideways and stops at
  the next control. A container that knows its room states it with
  `--sui-touch-height` or `--sui-touch-left/right/top/bottom`.
- `TreeTable`: names show in the body font and colour. They were small, muted and monospace, the style of a row index.

### Deprecated

- `AppBar` and its types and helpers: use `AppTopBar`, the one header of every app. `AppBar` works as before.
- **OverflowNav, UnderlineTabs, PillTabs, BoxedTabs, FoldingSegmentedControl** are deprecated: use `NavTabs` (for values, `SegmentedControl`). `Tabs` stays for the vertical strip. **Dropdown and its variants** (`InlineSubtleDropdown`, `CompactDropdown`, `TitleDropdown`, `EllipsizedSubtleDropdown`, `DropdownFitLabel`) are deprecated: use `Picker`. Nothing is removed; `npm run find` now ranks them last.

### Fixed

- `InboxPopoverSurface`: `NotificationCenter`'s panel fits a window under 416px. Its 400px minimum width put the left edge outside a phone's screen.
- **A picked accent button keeps its width in Material 3.** `Button`'s accent and
  danger tones had a fixed weight of 500, but a Material 3 button at rest has 600,
  so a picked chip in `GroupedChipPicker` got narrower and its row moved about
  1px. Both tones now take the theme's `--sui-btn-weight`. The other themes do not
  change.
- **Selecting a day in `DateAxis` no longer moves the days after it.** The
  selected label keeps its resting weight, because the bolder label made the
  cell about 0.6px wider. The wash, the accent colour and the line under the
  day still mark it.
- `DateTimeRange` and `formatDateTimeRange`: `mode="date"` shows each calendar day as written, the leading YYYY-MM-DD of the ISO string, in every time zone. Before, a UTC-midnight day showed one day early in the US: the year 2027 read "2026-12-31 — 2027-12-30". A point in time in `date` mode now shows its written day, not its local day. A value without a leading ISO day shows "—". `datetime` mode is unchanged.
- `CashflowScrubChart` and `Chart` bands: two lines that meet exactly on a day and then change sides now change colour there. The band kept the first colour before.
- `EntityCard`: Enter or Space on a button inside the card presses that button, and no longer the card.
- **`Modal`** — a dialog with a `title` now has it as its accessible name, so a screen reader says which dialog opened. On a touch screen its × has a 44px tap area, except in HUD, which clips it to 32px.
- **The month labels of `ScrubChart` never run into each other.** Every tick mark
  stays. When the labels do not fit, the chart keeps the labels of the smallest
  calendar stride that clears (every 2nd, 3rd, 6th or 12th month, counted from
  January), so January and its year always keep their label and a pan does not
  reshuffle them. Weeks, quarters and years follow the same rule. Every chart on
  the same plot lock draws the same labels. Where all labels fit, nothing changes.
- `NavTabs`: a strip too narrow for the current tab and the menu keeps in its box. The current tab's label ends in an ellipsis, and the whole name shows on hover. This covers a page, a group and a panel tab.
- `RolePayRow` / `GroupPayRow`: one frame whose fill follows the row's state, in place of three frames swapped in and out. The swap re-parented the slider, which dropped a drag on its first move off the saved pay.
`StackedRolePayRow` / `StackedGroupPayRow`: the name takes the room that is left, so the amount, heads and ⋯ no longer run past a narrow row, and they line up between a group and its roles. The change badge takes room only while there is one, so a group's name reads whole.
PaySlider: the focus ring shows only after keyboard input, not after a drag, so it no longer covers the row.
- `Picker` with short names is no wider than its longest name needs. Before, it was never less than 96px. With longer names, 96px is still the least width in a crowded row.
Plot lock: a member opened full screen (inside `data-fullscreen="true"`) stands apart: it draws with its own insets and no longer holds the other members to its width, nor they it (`PlotLockReport.apart`).
- **`RoleDetailsDialog`** — the add mode (no `onToggleRemoved`) now says "Add a role" and its submit button says "Add". It said "Edit the role" and "Save". `RoleDetailsDialogLabels` gains `addTitle` and `add`; `ROLE_DETAILS_LABELS` carries both, so a caller that spreads it needs no change.
- **`MutationToolbar`**, **`ChangesToolbar`**, **`FoldingSegmentedControl`** — the page no longer freezes in a row that takes its width from its content. The row's width was read as a whole number, so a bar that fits exactly read as too wide. It folded, the menu made the row wider, and it unfolded, without end. The width now keeps its fraction, and a folded control tries the bar again only when it has more room or a narrower bar.
- **`SegmentedControl`** — an arrow key, Home or End now moves the focus with the selection. Before, the focus ring stayed on the segment where the person entered. On the selected segment the ring takes the colour of the label, so it shows on an accent fill.
- **`SegmentedControl`** — the selected segment's check mark (Material 3) stays hidden when the control's parent is hidden.
- **`SegmentedControl`** — Tab now reaches the control while nothing is selected: it lands on the first segment.
- **A checked `SelectableTable` row keeps its height.** The tick gave the
  checkbox a text baseline of its own, so a checked row was 2 to 3px shorter
  and the rows below it moved up. The partly checked header had the same fault.
- **`SettingRow`** — on a touch screen a `DatePicker` in the row now has a 44px tap area, and each segment of a `SegmentedControl` one of 42px.
- **`Tooltip`, `PopoverTooltip`** — the arrow always has the border of the tooltip's box. It lost the border on screens with a fractional pixel density, such as many phones, and when the theme changed while the tooltip was open.

## 0.293.0 — 2026-12-17

### Added

- **`MonthFitGrid`**: new Layout primitive (Depth 1). Three month columns whose `MonthHeatGrid` day squares fit the container's width through a container query (5px to 50px). Diddit #4978.
- **`MonthHeatCalendar`**: new composite (Depth 2). Months as heat calendars, three to a row, fitted to the width, with year rows when the run spans years; each day's `fill` (0..1) is its density. Pure helpers `monthsByYear`, `shortMonth`, `heatCalendarTable`. Diddit #4978.
- **`MonthDayState.fill`** (0..1) on `MonthDayGrid`: an accent wash at that strength over the day, and a **`dimmed`** prop that fades the whole month. Additive; absent keeps today's look (diddit #4978).
- **`MonthHeatGrid`**: a new curried `MonthDayGrid` variant (`cell: "square"`) with square day cells, no numbers or weekday heads, sized by `--sui-month-day-size`: a heat calendar month.

## 0.292.0 — 2026-12-16

### Added

- `TabTray` takes `placement="bottom"`: the tray is a card bordered in the open
  tab's colour, and the tab bar sits under it. `FolderTab` takes `opens="up"`,
  so the open tab hangs from that card.
- `StackedChartFrame` takes `split` (type `StackedSplit`): the two charts draw
  as two cards with the layout's gap between them, each in its own border
  colour, and keep one frame.
- `StackedTimelineChart` takes `plotLock`, and `SlotStackChart` takes
  `lockedTime`: both draw on a plot lock's day cells and ticks, so they line up
  under a `CashflowScrubChart` on the same lock. New helpers `dayCellDomain`,
  `lockedXTicks`, `periodCalendar` and `joinLockedAxis`.
- A plot lock carries a shared hover: `joinHover()` gives a chart `publish(day)`
  and `echo()`, and `hoverDayOf` names the day an x falls in. `Chart` takes
  `hoverLock` and draws a dashed line at the hovered day; `ScrubChart` and
  `LevelsTimeline` show their readout at a day another chart hovers.

## 0.291.0 — 2026-12-12

### Added

- `LaneChart`: a mark in `previewKeys` gets the same accent edge as the hot mark, so a hover preview and a hover on a payment look the same.
- `Lane.ghost`: a lane that does not exist yet. Its name draws faint. A consumer keeps it as a spare row that ghost slots fill on hover, so the chart height does not change under the pointer.

## 0.290.0 — 2026-12-11

### Added

- `BucketQueue` takes `followSelection` (default `true`). Pass `false` and the
  queue never moves the selection by itself; `ManualProjectionCardRail` passes
  it through.
- `ManualConfigCards` takes `onPreview(configKey | null)`, called with the card key on pointer or focus enter and with `null` on leave. The consumer lights the payments that config holds.
- Hover preview for the Manual step. `LaneChart` takes `previewKeys` (marks
  outside the set dim) and `ghostSlots` (dashed empty outlines that take no
  room). `ManualPaymentsPane` takes `previewKeys` (rows outside the set dim).
  `ManualSuggestionCards` takes `onPreview`, called on pointer or focus
  enter, on a chip, and on leave.

## 0.289.0 — 2026-12-11

### Added

- **`Markdown` renders links, images, GFM tables, fenced code and strikethrough** (diddit #4861). Links take `http`, `https` or a relative URL (`/`, `#`, `./`); any other scheme or a protocol-relative URL stays text, and absolute links open in a new tab with `rel="noopener noreferrer"`. Images render from a relative path, or from an absolute URL whose origin is in the new optional **`imageOrigins`** prop (also `renderMarkdownHtml(source, { imageOrigins })`); `alt` is kept and `loading="lazy"` set. Tables honour alignment colons through `data-align`, and a separator needs only one dash per column (`|-|`, `|--:|`); fenced code keeps its contents verbatim with a `language-x` class; `~~x~~` is `<del>`. The source is still escaped first, so raw HTML is always text. Additive: existing output is unchanged, no new dependency.

## 0.288.0 — 2026-12-10

### Added

- **`DirtyComboBox`** — `hideReference` leaves out the `[reference] versus` lead, so the picker stands alone in a row that already names its purpose (e.g. "Payroll for"). Opt-in.
- **`DirtyComboBox` `hug`** — holds no invisible room for the dirty-state buttons, so what follows the combo sits against it.
- **`Dropdown` `size="title"`** and the curried **`TitleDropdown`** (`size: "title"`, `subtle`): a 44px trigger frame with 8px corners that holds a page-title name. The frame shows on hover. **`DirtyComboBox` `size="title"`** uses it to show the selected name as the page title.
- **`EllipsizedSubtleDropdown`**: a subtle `Dropdown` whose trigger stops at 360px, shrinks inside a row and ends its label in an ellipsis. It replaces consumer CSS that reached into `.sui-dropdown__trigger` and `.sui-dropdown__label`.
- **`createFillFramedGroupedMutationSliders`** — new `GroupedMutationSliders` factory with `entityFrame: ItemTintSurface` and `fill: true` baked. The consumer states only its axes and words.
- **`ShrinkCardRow`** and **`FillMinHeightBox`** — new Layout variants. `ShrinkCardRow` is a full-height row of `ShrinkFixedCard`s that scrolls sideways past the cards' 200px floor. `FillMinHeightBox` fills its parent and never goes below 160px.
- **`ChartTitleRow`** stamps `data-chart-title-row`, so a test finds a chart title bar by the marker. `ChartTitleRow`, `GrowStretchRow` and `FillCenteredColumn` now have catalog entries and mount tests.
- **`FixedAxisFramedCashflowScrubChart`** — new `CashflowScrubChart` variant: the framed chart with its y-axis column fixed at 56px (`CASHFLOW_FIXED_Y_AXIS_WIDTH`), so the axis never moves between pages.
- **`FolderTab`** — new atomic (Depth 1): one tab of a `TabTray`, a coloured dot and a label; the active one is a folder tab that opens into the tray.
- **`FoldingSegmentedControl`** — new composite (Depth 2). A segmented bar that folds to a drop-down (`PopoverMenu`) when its parent row has no room for the whole bar. It reads the room from the row (fixed siblings and gaps out, a growing spacer counts as free), so its siblings stay beside it in `SubHeader`'s `start` slot.
- **`GroupedMutationSliders`** `fill`: each dial takes the height its column leaves, down to 96px. **`TabTray`** exports `trayTint(color)`, the tray fill for a tab colour. **`FolderTab`**: the active tab is 40px, the bar's height; it paints over the bar's bottom line, and its side lines end on it.
- **`highlightXAxis`** on `ScrubChart`, `CashflowScrubChart` and `LevelsTimeline`: the x-axis tick labels draw in the accent at weight 700. A page uses it to show that a control (its horizon buttons) drives this axis. The y axis never changes. Default false.
- **Icon `arrows-left-right`** (⇄): right on top, left below. It is the transpose of `arrows-up-down` and joins the navigation group.
- **`MatchedWidthItem`** (Layout): a `ProportionalItem` that takes a measured `width: number | undefined` as data. A number sets `width: <n>px; max-width: 100%`; `undefined` or 0 sets nothing. It replaces a call-site `style` that matched a chart to a measured column.
`NavLink` takes `disabled`: it draws grayed, drops its `href` and ignores a click. `PopoverMenuItem` takes `disabled` and `description` (a muted second line). `OverflowNavItem` takes `disabled` and `disabledReason`: inline, the reason is a tooltip on the grayed tab; in the overflow menu, it is the grayed row's second line.
- **`OverflowNav`** — `overflowLabel` draws a text + caret trigger ("More") in place of the ⋮ kebab, with a wider fold reserve; `closeOnHover` hides a closable item's × until hover or focus-within. Both opt-in.
- **`PopoverMenu` `triggerStyle="outlined"`** — the trigger with the border and face of a plain `SmallButton`.
- **`ScenarioBadge`** (Badge): a scenario as a 22px round outline pill with a hollow `ScenarioGlyph` and its name. It is a badge, not a control. Props: `color`, `shape`, `label`.
- **`SegmentedControl` `size="sm"`** — a 28px toolbar pill with an even 2px inset, centred in its row.
- **`ShrinkFixedCard`** — new `FixedCard` variant (`size: "shrink"`). In a `ShrinkCardRow` it takes the row's height and shares the row's width, from 320px down to 200px.
- **`SmallSegmentedControl`** — new curried `SegmentedControl` with `size: "sm"` baked and `options` left as data. `MutationToolbar` now uses it, so it passes no size at render time.
- **`SmallThemedNumberInput`** — new `ThemedNumberInput` variant with `size: "sm"` baked, so a call site never passes the size. The `ThemedNumberInput` JSDoc example now uses it.
- **`SpacedClusterRow`** (Layout): a centred `Row` at the md (12px) gap, between `ClusterRow` (sm) and `LooseClusterRow` (lg). It replaces a call-site `<Row align="center" gap="md">`.
- **`StackedChartFrame`** — one card, two charts on one time axis (`lower`, `weights`, `height`), 14px titles, fills its parent by default.
- **`SubHeaderMenu`**: a curried `PopoverMenu` for a page sub-header. It bakes the outlined small trigger and `align="left"`. The trigger text is a `label` string.
- **`SubHeader`** — the 48px page-controls row under the top bar: `start`, a spacer, `end`, then a rule and `lens` when given.
- **`TabTray`** — new composite (Depth 2): a 40px tab bar (lead tabs, rule, label, tabs, summary) over a tray tinted in the active tab's colour. `bleed` spans it edge to edge inside `AppMain padded`.
- **`TooltipIconButton`**: an icon-only button that names itself in a SUI Tooltip. Props: `icon`, `label` (the tooltip text and the accessible name), `onClick`, `disabled?`. Use it in place of an `IconOnlyButton` with a native `title`. StackedChartFrame's fullscreen button and DirtyComboBox's reset, create and delete buttons now use it.
- **`TooltipTable`**: the content of a wide Tooltip. It draws a title, one sentence and a table whose first column is a name. A value cell can take a colour as data. Props: `title`, `sentence`, `columns`, `rows` (`{ name, cells }`, a cell is a string or `{ text, color? }`).
- **`TrayPinnedBox`** — new curried Box in the `TabTray` family: a sticky cell that paints `trayTint(color)`. The caller passes only the tab colour.

### Changed

- **Chart titles**: every chart card title is `TextTitle` (18px/600), and every chart title bar is a `ChartTitleRow` (30px). `StackedChartFrame` titles were 14px. **`ChartTitleRow`** is a new Layout variant.
With OverflowNav closeOnHover on a device that can hover, the close button no longer takes room in the row. It sits over the link's right padding, so the gaps between tabs stay even.
- **`DirtyComboBox`** `size="title"`: the title is plain text. The frame and the accent tint show only on hover (`TitleDropdown` is now `subtle`). ✓ ↺ + stand beside the title as three separate 28px buttons, ✓ the primary one.
- **`Dropdown` trigger** — rounded with `--sui-radius-sm`, like a button and an outlined `PopoverMenu` trigger.
- **`ScrubChart` under `chrome: "frame"`** draws no background or border of its own; the frame is the card.
In a SubHeader, a StatusBadge is no longer forced to the 28px control height and 8px corner. It is a shorter, fully round pill, centred on the row, so it does not look like a button that a user can click.
- **Controls in a `SubHeader`** — popover triggers, dropdown triggers, status badges and segmented controls share one height (`--sui-small-control-height`, 28px) and the button corner (`--sui-radius-md`).
- **`TabTray`** draws its `label` with `SectionLabel` (10.5px, weight 600, letter-spacing 0.06em, opacity 0.85) in place of its own 11px / 700 / 0.08em text. Its 10px and 12px spacings use the `--sui-space-*` tokens.

### Fixed

With OverflowNav closeOnHover, the close button stays visible on a device that cannot hover, such as a touch screen.
- **`DirtyComboBox`** `size="title"`: the swatch beside the title is a plain 12px dot in the item's colour; the md size and the menu rows keep the shaped mark. The chart `pin` shape now fills y −7..7 centred on its origin, like the other shapes.
A hugging DirtyComboBox with no onCreate no longer draws an empty slot when only canCreate is true.
`PairedMutationSliders`: each dial now fills its column (MarkedSlider `fill`, 96px floor) and draws at its own measured height, as `MutationSliders` does for payroll. With the 180px floor, a short card shrank the row below its content and the readouts drew over the summary line.
StackedChartFrame now follows its height, weights and lower props after mount. Before, a lower chart that arrived after the first render kept the upper body at weight 1 with no gap.
In a SubHeader, a plain Dropdown (not a combo) is now 28px tall with 12px side padding. Before, an md trigger stayed 43px tall, and an sm trigger lost its padding.
A browser without field-sizing support keeps the full-width rename field in a SubHeader, so the field no longer covers the combo's caret.
In a SubHeader, a hugging combo's rename field now sizes to its text plus its padding, and grows while you type. Before, the field was exactly as wide as the shown name, so its padding cut the name off.
In a SubHeader, an md SegmentedControl now centres on the row and keeps its own corner radii. Only the sm size takes the tighter inset radii.
- **Themes**: the baseline and theme tags stay last in `<head>`. A stylesheet that lands after them moves them back to the end, so a late sheet cannot override the theme. A `<script>` or `<meta>` does not move them.

## 0.287.0 — 2026-12-04

### Fixed

An opened `Modal` or `BottomSheet` focuses the field INSIDE a `data-autofocus` wrapper (a number or currency field takes the mark on its wrapper), so `RoleDetailsDialog` `focus="min"`/`"max"` now lands in Min or Max. The focused text field has its text selected, so typing replaces the value (owner, 2026-12-04).

## 0.286.0 — 2026-12-04

### Added

`MutationDial` takes `footerAction`: a third footer control after ✎ Details, drawn only with `onDetails` on an entity that is not removed (owner, 2026-12-04: the payroll prototype's role change button). `Icon` gains `arrow-up-right` (↗).

### Changed

`HeadCountInput` hugs its digits (22px for one, 29px for two), with the ones digit on the dial line; its ▲▼ stand outside the field on focus only, and a heads badge moves with the field (owner, 2026-12-03 prototype; 2026-12-04).

## 0.285.0 — 2026-12-04

### Fixed

- `PopoverMenu` opens its panel above a `Modal` overlay. The panel's z-index
  goes from 100 to 1100, the value the other popovers use, so a menu inside a
  modal no longer opens under the overlay.

## 0.284.0 — 2026-12-04

### Added

- `TitleAssetMarks` takes an optional `status` badge in its bottom-right corner,
  after the marks (e.g. "No data" on a vessel call). The SlotCard `status` slot
  takes a `neutral` tone, drawn with the new grey `StatusBadge` variant
  `neutral` (muted text colour, theme border).
- `DialMark.reshaped` (`{ tip }`): the card border in the change colour with no "+" badge, for an entity whose shape changed at the change date (a role card that a split turned into a group). The tip is the column's `aria-description`. Approved by Adlai, 2026-12-04 ("B, then build the seed command").

### Changed

- The Table status field draws the `muted` tone as the grey `neutral` badge.
  Before, it drew the orange `pending` badge, which read as a warning.

### Fixed

- `SlotCard` rows other than the name row wrap whole groups. When a card's
  "date · duration" line and a trailing chip do not fit, the chip moves to its
  own line at the right, and the date no longer breaks in the middle.
- New Layout variant `SpreadWrapRow`: a spread row that wraps.
- `SlotCard` reads each slot value reactively. Before, it read the value once
  at mount, so a slot that got its value later (e.g. a status that loads after
  the card) never showed, and a changed value never updated.

## 0.283.0 — 2026-12-03

### Added

- `MutationDial` takes `mark?: DialMark`, the payroll change marks (owner, 2026-12-03). Every mark says what changed AT the change date in view, and every mark comes from the shared column, so it works on a role card, a closed group card and a role inside an open group. `mark.fresh: { tip, frame }` marks a new role, promotion or group: a "+" badge centred on the card's top border with `tip` as its hover text (a SUI `Tooltip`), and the card's own border in the change colour (`frame: "card"`), or a square frame down that column only (`frame: "strip"`, a role inside an open group; two framed neighbours share one 2px line). `mark.heads: { delta, tip }` marks a head-count change: the count's frame in the change colour and a filled "+", "−", "+n" or "−n" badge, on the count's top-left corner for an increase and its bottom-left corner for a decrease, its right edge pinned 7px right of the corner so it grows to the left. A removed name's strike is now drawn per line, 1px and muted, 3px past each end of every line (`StruckNameText`). New exports: `DialMark`, `ChangeTabText`, `HeadsGainTabText`, `HeadsLossTabText`, `StruckNameText`, `SLIDE_REVEAL_MS`.
- Group look 9 (owner, 2026-12-03) on a `MutationDial` group column (`onToggle`): the card's front border is brighter than a role card's, a closed group shows a dim second card edge behind it (5px right, 5px up), and the roll-out chevron sits in a 15 × 30px folder tab on the column's right side, the hinge: on the card's outer right edge when closed, on the dashed line when open. The group column's hover fill reaches the card's border, as a role card's does: the whole card when closed, the card's top, bottom and left up to the dashed line when open. A change mark's border replaces the bright border. New exports: `OpenColumnToggleButton`, `ClosedFolderTabBox`, `OpenFolderTabBox`.
- Theme tokens `--sui-change` and `--sui-on-change` in every theme: the change-mark colour (the prototype's `#b392ff`; `#7048c8` on light bronze) and the text on a filled mark. Rule #2 expansion: the owner settled the change-mark design and its purple in the "Change marks" prototype, 2026-12-03, for thorcasting's payroll strip. The owner confirmed this record on 2026-12-03: "Yes, record it".
- `catalog-variants.md` ships next to `catalog-index.md` and lists every variant on its own line with its factory, for example `CompactLabel → createText`. The index line folds most variants into a count such as `+49`, so a search by a variant's name found nothing.
- `catalog-index.md` lines give a factory's variant count, not six of its names. The index budget is now 80,000 characters, and `npm run build` fails when the index goes over it. `CONSUMER_AGENT_GUIDE.md` tells agents to read the whole index, not to grep it.
- `changelog.d/`: one file per change, so two branches never contend for the `## Unreleased` anchor. `release.yml` groups the fragments under the dated heading when it cuts, then deletes them. `scripts/changelog-fragments.mjs` composes them into a synthetic `## Unreleased` for every reader, so `catalog.mjs` still reads `Unreleased` as a version token and `release.mjs` keeps its pure functions unchanged. `npm run new:component` and `npm run new:variant` write their own fragment instead of editing `CHANGELOG.md`.
- `DialCardStrip` side count strips: while a card is open, a 28px strip on each side shows how many top-level cards are hidden there, in the mono font (removed cards count, because they still show). No strip shows when its count is 0. A press on a strip closes the open card once it is fully open (a press during a step is ignored), then moves keyboard focus to the card's own toggle and scrolls it into view. Each strip is in a `SlideReveal`, so it is inert and hidden while closed, and it keeps its last count while it shrinks. New prop `sideLabel?: (count, side) => string` (English default `defaultSideLabel`), shown through the SUI tooltip, never a native `title`. New Button variant `SideCountButton`; new type `DialStripSide`. Owner approval (Rule #2), 2026-12-03, for the Button variant and `sideLabel`: "Approve all four". No new colour tokens.
- MutationDial `strip?: "first" | "next"`, for the role columns of an open group card (the group open animation). Each role column is a darker strip (`--sui-bg-deep`) that reaches the inner edge of the card border top and bottom: its own fill plus a 4px shadow above and below (`STRIP_CARD_PADDING`). Every strip after the first has a faint dashed rule on its left (`--sui-border`); the column keeps its width. A strip makes no stacking context, so a name's hover box still draws over the next strip. The open group card is a step lighter (`--surface-bg: var(--sui-bg-elevated)`), and draws its border again above the fills (a `::after`, z 2, under a strip's change frame at z 3; not on a card whose border is a change mark). A consumer passes `order={i}` to each role column's `SlideReveal` and `strip={i === 0 ? "first" : "next"}` to its `MutationDial`. No new colour tokens. Owner approval (Rule #2), 2026-12-03, for MutationDial `strip`: "Approve all four".
- Two ratcheted health metrics for the composition axiom: `compositesWithIntrinsicHtml` (45) counts Composites rendering a raw HTML element instead of a Primitive, and `compositesWithOwnCss` (38) counts Composites owning a CSS file. They are the two HIGH rules `scripts/adherence.mjs` has computed since 2026-09-17 while gating nothing, because `githooks/post-commit` discards its exit code. The owner's call, 2026-12-02; `docs/adr/0013-the-high-adherence-rules-are-ratcheted.md` records it, and `docs/adr/0008` already required that a human make it. They may only fall; this is NOT a drive-to-zero.
- `SlideReveal` `order`: sibling reveals that each carry an `order` open one after another. Each waits `order × staggerStepMs(n)` (80ms, or less so the last starts at most 400ms after the first) and slides its children in from 28px to the left; it closes with no wait. Reduced motion turns off the wait and the slide. The `settled` timer waits for the wait plus the slide, so the box does not stop clipping while it still slides. New exports `staggerStepMs` and `openStaggerMs(root)` (how long the open run takes, for a parent's next step). The 180ms ease-out timing is unchanged. Owner approval (Rule #2), 2026-12-03, asked "Approve these?" for SlideReveal `order`, MutationDial `strip`, the count-strip Button variant and DialCardStrip `sideLabel`: "Approve all four". On timing: "Keep SUI's 180ms".

### Changed

- A group column's hover and keyboard focus fill nothing (group look 9, prototype v179, owner 2026-12-03). Only the folder tab round the chevron lights up: a lighter fill and a brighter border (`--sui-folder-tab-bg`, `--sui-folder-tab-border`, set by `.sui-btn--column-toggle`). A press anywhere on the column still opens the group. This replaces the hover fill that reached the card's border.
- The group card's stacked edge is a role card's own border colour (accent at 0.3, was 0.2, which read as almost nothing on a dark strip). The group card's front border and its folder tab are accent at 0.7 (was 0.55), so the front reads clearly brighter than a role card's border.
- A removed `MutationDial` column fades as a whole (opacity 0.4, `data-dial-removed`), and its slider does not fade a second time. Its name is struck per line (`StruckNameText`) also when the name is a toggle button; that button then draws no line-through of its own.
- `SlideReveal` clips only while it slides: `SLIDE_REVEAL_MS` after it opens, the box takes `--settled` and its children may draw past its sides, so a change mark on a rolled-out column is not cut off.
- `FillScrollXBox` keeps 8px clear above the cards (`STRIP_MARK_ROOM`), so a badge on a card's top border is not cut off. The cards in a `DialCardStrip` are 8px shorter.


- `ci.yml` answers the `merge_group` event, so a merge queue has checks to run. It is inert until the queue is turned on in branch protection, which makes enabling it a settings-only change. Branch protection's strict checks require a branch to be level with `main`, and `main` moved ten times between 18:24 and 21:12 on 2026-12-02 against a 5-to-7-minute CI run.
- Coverage runs on `main`, not on every pull request. Jobs run in parallel, so a pull request waits for the slowest, and that is the test job: measured on this tree, 121.5s plain against 151.7s with coverage. `execution-coverage` moves with it, so a `componentsNeverExecuted` regression now fails on `main` rather than on the pull request. The `test` gate stage runs the plain suite; a new `coverage` stage holds both coverage commands and is skipped on the push tier.


- `catalog.json` and `catalog-index.md` are generated, not committed. Every reader builds the catalog when it is missing or older than its inputs (`scripts/catalog-ensure.mjs`, a 36ms mtime scan). A stale committed copy was the single largest cause of CI failures — 22 of the 43 failed runs between 2026-09-30 and 2026-12-02, nine on `main` — and `npm run find` could rank a stale one silently, so an agent would not find a component that exists and would build it again. The `catalog` gate stage retires with it: there is no committed copy to be stale. `catalog-index.md` still ships in the npm package, produced by `npm run build`; `publish.yml` builds before it publishes. Recorded in `docs/adr/0014-the-catalog-is-generated-not-committed.md`.
- `FillScrollXBox` draws no scrollbar (new `box--no-scrollbar` class in `Layout.css`: `scrollbar-width: none` and a hidden `::-webkit-scrollbar`). The `DialCardStrip` still scrolls sideways by wheel, trackpad and keyboard (the group open animation, owner 2026-12-03).
- The health ratchet runs on push. It was the PR gate only, on the stated grounds that it `needs a full coverage run` — it does not: `health.mjs` calls the static analysers and reads no coverage artefact, so a full run is 6.3s. It was the second cause of CI failures (13 of 43 runs since 2026-09-30). `gate.mjs` already routed the push tier to `healthStepPrePush`, which auto-commits a baseline the push only failed to lock in and still blocks a real regression.
- `npm run new:component` takes a required `--tags <facet:value,…>` and writes the `Tags:` header line, validated against the closed vocabulary in `scripts/tags-vocabulary.json`. Without it the finder cannot return the new component, so the next agent builds it again, and the ratchet counts it (`untaggedComponents`, baselined 0).
- `npm run new:component` regenerates `catalog.json` and `catalog-index.md`. Both are generated and git-ignored (`docs/adr/0014-the-catalog-is-generated-not-committed.md`), so the scaffold pays the one 8s build and the agent's next `npm run find` answers at once instead of building it.
- The `npm run new:component` Primitive template builds its class list with a conditional template instead of `["sui-x", local.class].filter(Boolean).join(" ")`. The chain raised `collectionMethodCalls` and `dotChains` by one each, so every scaffolded Primitive broke the ratchet at birth. A scaffold now reports `health: no metric moved`.
- The SessionStart adherence banner leads with the HIGH count and then disowns the rest: `82 HIGH — ratcheted in health.mjs, may only fall (intrinsic 44, css 38).` The 641 total follows with the note that the medium and info items gate nothing, naming `unused-variants` (256) and `missing-factory` (102) as the owner's call per BEST_PRACTICES §4. Before, the banner opened with the 641 and read like a worklist, 40% of which is one info rule nobody acts on. `report.summary` gains `byRule`.
- Releases are cut on demand, not after every merge. `release.yml` drops its `workflow_run` trigger and keeps `workflow_dispatch`; the job is guarded to `refs/heads/main`, which the old trigger's branch filter used to provide. Ask `npm run release:decide` whether one is owed, then dispatch. Firing on every green CI meant one merge moved `main` twice — the merge, then `chore(release)` — so every other open pull request went stale twice and had to be brought level and re-tested twice.
- `scripts/health-history.json` is git-ignored. It is telemetry: `npm run health` appends a snapshot on every run that moves a metric, so a tracked copy is dirty after every run in a shared checkout, and two branches that both ran health conflict on it. `docs/adherence/README.md` already made this argument, naming the file as the cautionary example it chose not to follow. `scripts/kpi-table.mjs` already handled the file being absent, and `gate.mjs` no longer tries to `git add` it. The ratchet's contract, `scripts/health-baseline.json`, stays tracked.
- The new-prop / new-component gate names **the owner**, not Peter, in 13 files and 46 places. Any human owner clears it, which the repo already ruled: `docs/superpowers/plans/2026-07-24-bucket-queue-merge.md` records "Rule #2 expansion approved by Adlai, 2026-07-24 … Peter's separate blessing was offered and not taken." Naming one person made a dispatched subagent stop at `AskUserQuestion` with no reader. Dated attributions and anecdotes are untouched: they are the provenance of the rules.
- `/promote` leads with **The normal path — do nothing**: leave a `changelog.d/` fragment, merge, ask `npm run release:decide`, dispatch `release.yml` if a release is owed. The manual bump-and-tag steps move under *Manual fallback — a patch or a major ONLY*, since `scripts/release.mjs` only ever calls `bumpMinor`. Its *Done when* demanded a tag on every promotion, which ordered the one step with no cheap undo on a routine minor.
- `/sui-build` Step 4 opens with `npm run new:component` and states that the ten items below are what the generator cannot decide. It described hand-building the folder, the barrel, the test, the showcase, the catalog entry, the manifest and the changelog — all of which the generator writes.
- `CLAUDE.md` opens with a router: one skill per request, plus the four rules a table cannot hold (`/promote` needs an existing folder, never hand-build a component, never bump or tag, splice `sui-agent-brief` into any UI subagent).
- The release path reads the same in every doc that states it. `/ship`, `/promote`, `/sui-build` step 10 and `AGENT_GUIDE.md` each said the entry goes under `## Unreleased` and that a green CI run on `main` cuts the version. Fragments ended the first (`changelog.d/`), and the on-demand trigger ended the second. `/ship` also dropped `--delete-branch` from its merge command: the merge queue sets the strategy and refuses that flag.
- `AGENT_GUIDE.md` § *Scaffold generators* prints `npm run new:component` with its required `--tags <facet:value,…>`, and counts eleven artefacts, not ten: #347 made the tags a required argument and the `Tags:` header line an artefact.

### Removed

- The finished workshop benches whose components have shipped: the import kit (all eight `Import*` components are in `src/unstable.ts`, and their real showcases live in `dev/showcases/import-kit/`, a separate surviving directory), the manual-group kit (`SlotTrack`, `PointCaptions` and `OutOfRangeMarkers` are in `src/components/Chart/`) and the cash-hindcast bench (`ActualForecastChart` is promoted). 26 files. `CONTEXT.md` says a workshop surface is deleted as components are promoted out of it, and `/promote` step 7 does that — these were left behind when it did not run.
- `dev/showcases/workshop/import-kit/benches.test.tsx` goes with them: 9 tests that were 31.7% of the suite's summed test-body time, mounting three throwaway bench pages against 360 KB of generated board fixtures. Every component it exercised has its own test in `src/`.

### Fixed

- `DialCardStrip`: a hidden card leaves no gap. `DialCardStripRow` has no gap now, because a card that slides shut is a 0-wide item and a row gap stays beside it. Each card holds its 12px in the new `DialCardSlotBox`, inside its own `SlideReveal`, so the space closes with the card and the open group sits next to the scale.
- `DialCardStrip` keeps one cancellable step timer. Every act that changes the open or the rolled card clears the pending step and the busy mark first, so a late step cannot undo a newer act. A card that leaves `cards` while it is open closes at once. The roll-out step lasts until the open card's last `SlideReveal order` column has slid in (180ms + 60ms + the last column's wait, never less than `STRIP_STEP_MS`), so a press cannot close a group while its columns still slide in.

## 0.282.0 — 2026-12-03

### Fixed

- `MutationDial`: the count row takes the pointer (`data-takes-pointer`). In a solo card inside a `data-pass-through` card, the pointer no longer leaves the column when it moves from the count field to the `countAction` button. The button stays shown and the user can click it.
- `MutationDial`: the reveal of `countAction` and the link button now follows the real state. Before, the buttons could stay shown after the pointer left, or after the focused button unmounted, because the browser sent no leave or blur event. Now a pointer move, a press, or a focus change anywhere in the page re-checks `:hover` and the focus while the buttons show.

## 0.281.0 — 2026-12-02

### Changed

- `Dropdown`: a row's `reason` shows in a SUI `Tooltip` that opens at once on hover and on keyboard focus, on a disabled row too. The row no longer carries the reason as a native `title`, because the browser's title delay is too slow. The `aria-describedby` screen-reader text stays. `Dropdown` now composes `Tooltip`, so it is Composite (Depth 2). `DirtyComboBox` rows get the same tooltip.

## 0.280.0 — 2026-12-02

### Fixed

- `AddDialStack` takes its card's full height (`height: 100%`, `align-self: stretch`). In a rolled-out strip card, the dashed rule now runs from the card's top to the bottom edge of the dials beside it at any strip height, and the plus sits at its vertical middle. Before, the column stopped short of the card's bottom.
- `HeadCountInput` and `HeadCountText` are 20px tall (were 18px), and the ▲▼ draw their chevrons at the stepper's own 12px, so both arrows show whole and take a click. The strip's head-count row (`STRIP_COUNT_ROW`, `StripCountRow`) is 20px, so a dial in a `DialCardStrip` starts 2px lower; `StripCountActionBox` centres an 18px button in the row. `BuilderBoard` keeps its 384px bottom-half floor: the dial it keeps there is 156px (was 158px).

### Added

- `MutationDial` `nameEditor`: an editor in place of the name text, in the same name row, so the head count never moves or hides. Pass it while a rename is open, `null` otherwise. New curried `NameInput` variants for it: `DialNameInput` (16px tall, 13px, weight 600, centred, accent border; it takes focus with its text selected) and `StrongDialNameInput` (the same at weight 700, for a group). `NameInput` gains `look` and `autoSelect`, and now passes its field to a `ref`. Enter, Escape, blur and an empty name stay the consumer's logic.
- `MarkedSlider` `priorLine` (and so `MutationDial` `readout="line"`): a 10px band on the track from the dashed previous-value line to the value. Green (`--sui-success-rgb` at 0.55) when the value is above the previous one, red (`--sui-danger-rgb` at 0.55) when below, none when they are equal or there is no previous value. It shows at either end of the range too. The geometry is the pure `priorBandFor` (`MarkedSlider/priorBand.ts`).

## 0.279.0 — 2026-12-02

### Added

- `ExcursionMarks`, a Chart slot: a small triangle just outside the plot where a line leaves a held y domain and where it comes back. Two triangles that would overlap draw as one in the middle. The pure steps are `excursions` and `mergeOverlapping`.
- `ExactPlotClip`, a Chart slot wrapper that clips its children to the plot exactly. The Chart's own plot clip is inflated above and below the plot.
- `ReferenceLine` takes `labelSeat` (`"inside"` default | `"above"`). With `"above"`, a vertical rule's caption sits in the margin above the plot, clear of the data.
- `BandedSeriesChart` (and its four curried sizes) takes `offScaleMarks` and `markerCaptions`. `offScaleMarks` draws `ExcursionMarks` for the first series and clips the series and envelope exactly to the plot. `markerCaptions: "above"` seats marker labels above the plot.
- `PopoverMenu` and `UserMenu` take `footer?: JSX.Element`, a non-interactive line below the items (below Sign in / Sign out in `UserMenu`). It has `role="presentation"`, takes no focus, and a top border separates it from the items. Use it for low-priority facts, such as the app's version, that must not take room in the app bar.

## 0.278.0 — 2026-12-02

### Added

- `Sparkline` and `RangedSparkline`: `derivedCount?: number` (default 0). The first `derivedCount` values are derived, not measured, and draw as a dashed muted line that joins the solid line with no gap. Line mode only. The area wash still follows the full line.

### Changed

- `RoleDetailsDialog`: `onToggleRemoved` is optional. Without it the dialog shows no Remove/Restore button, so a caller can use it to add a role (for example with the title "Add a role" and the save word "Add") and make the role only on confirm.

## 0.277.0 — 2026-12-02

### Added

- `DialCardStrip` fills the height its parent gives it (the approved payroll prototype, version 82). No card has a fixed height, the dials take the spare height, and the strip scrolls sideways only. New optional `namesOf(card)`: every card gets one name-row height, as `view.nameLines`: two lines when any name is drawn wider than the name row (measured in the page with the name label's font, again when the strip's size changes), else one. Before the strip is laid out, a name longer than 14 characters counts as two lines. The shared axis starts and ends where the dials do. `height` is now optional and not read.
- `MutationDial` `fill` lays out the card in stated rows (`MutationSliders/stripRows.ts`): the name row (`nameLines`, new, 1 or 2 lines of 16px), an 18px head-count row with the ones digit on the dial's line, the dial (at least 96px), ONE 16px readout line, an 18px total and a 36px button row. A `flag` (OFF RANGE) replaces the readout line, so there is no separate flag row.
- `DialTotalText`: the 14px bold total of a dial card, the same on a role card and a group card. `SliderField` `size="total"` is its typed twin, 18px tall.
- `StripReadoutText`, `CountSlotGhostButton` (18×18, for a split button), `FillDialStripFrame`, `DialScale` `fill` and `nameLines`, `MarkedSlider` `fill` (no basis, a 96px floor), and the strip row Layout variants (`StripNameRow`, `TallStripNameRow`, `StripCountRow`, `StripCountFieldBox`, `StripCountActionBox`, `StripReadoutRow`, `StripTotalRow`, `StripFooterRow`, `StripScaleBox`, `StripScaleTrackStack`).

### Changed

- `BuilderBoard`: the bottom half (C changes + D rail) is now max(384px, 46% of the board less the gutter); the top half takes the rest. Before, the halves were equal. This changes every builder tab.
- `MarkedSlider`: the track inset at each end is 9px, not 12px.
- The strip card surfaces (`StripDialCardSurface`, `SelectableDialCardSurface`) have 4px padding.
- `HeadCountInput` and `HeadCountText` are 18px tall.

## 0.276.0 — 2026-12-02

### Fixed

- `Button` `fill`: the content's child now grows to the button's width (`flex: 1 1 auto; min-width: 0`). In 0.275.0 the child stayed a shrinking flex item, so the `BreakdownRow` parts bar still had 0px width.

## 0.275.0 — 2026-12-02

### Fixed

- `BreakdownRow`: the parts bar had 0px width, and the value and share sat right after the name. `RowToggleButton` now bakes the new `Button` `fill` override: the content span fills the button, left-aligned, so the row's grid gets the whole width.

## 0.274.0 — 2026-12-02

### Added

- Six composites for a page of balances, all data + handlers only: `SignedText` (`SignedChangeLine`, `SignedShare`, `toneOfSign`), `ProportionBar` (`HeadlineProportionBar`, `CompactProportionBar`), `StatHeadline`, `BalanceTile`, `RangedSparkline`, and `BreakdownRow`.
- `Sparkline` `area`: a light wash of the line's colour under the line. New factory `createSparkline` and curried variant `AreaSparkline` (fill width, 80px, area).
- `Surface` `edgeColor` (data): a 4px left edge in that colour.
- `Legend` item `tone: "danger"`: an owed item, drawn as danger text with no swatch.
- `StackedProgressBar` factory `createStackedProgressBar` and curried variants `ProportionStrip` (16px) and `ThinProportionStrip` (10px).
- Text variants `HeadlineFigure`, `BalanceFigure`, `ChangeLine`, `TabularBody`; Layout variants `BreakdownRowGrid`, `BreakdownLinesStack`; Surface variant `FlushCardSurface`; Button variant `RowToggleButton`.

## 0.273.0 — 2026-12-02

### Added

- `BottomSheet` `fill`: the sheet opens to its full height and its body does not scroll, so one child fills it and scrolls its own parts (two lists side by side).

## 0.272.0 — 2026-12-02

### Added

- `AppBar` `nav.menuQuery`: while that media query matches, the nav is a hamburger menu at the bar's right end, each group's pages under its heading.
- `GroupedChipPicker` `sections` (and `allLabel`): every group as its own headed section with its box and count, no group row. For a picker in a bottom sheet.
- `Panel` `frame={false}`: no border, background, padding or corner decoration. The content runs to the panel's edges.
- `Sparkline` `width="fill"`: the strip is as wide as its container, with non-scaling strokes.

## 0.271.0 — 2026-12-02

### Added

- `CellGrid` (small equal cells, three across on a phone, dense flow) and `FullRowCell` (a grid child that spans every column).
- SlotCard cards take `maxWidth="none"`: no width cap, so a card fills its container (a bottom sheet).
- `BottomSheet` `initialFocus`: `"container"` focuses the sheet itself, so a picker on a phone does not open the keyboard.

### Fixed

- A closed `BottomSheet` is `visibility: hidden`. In a container that does not clip, its grabber showed under the bottom edge and took keyboard focus.

### Removed

- `ThreePanelLayout` `rightOverlay` (added in 0.267.0). Its one consumer, CEMS Explorer, now uses a bottom sheet below 1200px.

## 0.270.0 — 2026-12-02

### Fixed

- **`RangeAmountGroup`** — children mode reads its children once. It no longer mounts a hidden second copy, so a child that writes its parent's state on mount (a number field, for example) no longer loops without end (regression from 0.266).

## 0.269.0 — 2026-12-02

### Added

- **`DialCardStrip`** — new composite (Depth 3): a no-wrap strip of dial cards with one card open at a time. Opening a card slides the others out, rolls its columns out and zooms the shared axis (#329).
- **`RoleDetailsDialog`** — new composite (Depth 3): one role's name, group and min/max range, with Remove and Restore (#329).
- **`MarkedSlider`** — `priorLine` (opt-in dashed start line with an always-visible delta), `onRangeEdge` (pressable caps on the range box), and a 260ms glide to a new domain (#329).
- **`MutationDial`** — `fill`, `amount`, `countAction`, `onDetails`, `onToggle` + `expanded` and `nameWrap`; **`DialScale`** — `mid` (#329).
- **Variants** — `DialCardStripRow`, `SelectableDialCardSurface`, `WrapDialNameLabel`, `HeadCountInput` (`ThemedNumberInput look="headcount"`), `HeadCountText`, `AmountSlotRow` (#329).

### Changed

- **`Surface`** — a row-direction surface now gives its inner row the full height; a surface with no stated height is unchanged (#329).

## 0.268.0 — 2026-12-02

### Added

- Nav groups. `AppBar` and `OverflowNav` items take `children`: a drop-down in the bar, and a headed section in the kebab.
- `PopoverMenu` items take `group` (a heading over each run of one group). `PopoverMenu` takes `triggerStyle="nav"` and `triggerActive`.

## 0.267.0 — 2026-12-02

### Added

- `Tabs` `size="compact"` (8px × 12px padding, 11px text). `GroupedChipPicker`'s group tabs use it.
- SlotCard cards take `onIntent`: it fires when the pointer rests on the card for 60ms, or when focus enters it.
- `ThreePanelLayout` `rightOverlay`: the open right panel is a drawer over the center pane.

## 0.266.0 — 2026-12-02

### Changed

- **`RangeAmountGroup`** — takes any number of slots, not only a trio: a min / max pair falls back to `Min` / `Max` labels, and four or more slots lay out the same way. The one-line/stacked break width now grows with the slot count (`--rag-slot-min`, default `10rem`, per slot), so a pair breaks at `20rem`; a trio still breaks at `30rem`, and a caller's `--rag-break` still wins.

## 0.265.0 — 2026-12-01

### Added

- **`MutationSliders` `onType`** — `(id, text) => void`: the consumer gets the figure the user typed in a dial's amount, unclamped, so a value outside the dial's range can be set (Thorcasting payroll role cards, #318).
- **`BandedSeriesChart`** — new composite (Depth 2): a series against an expected band, with variants `BandedSparkline`, `BandedDetailChart` and `BandedMultipleChart` (#313).
- **`SeriesTile`** and **`GroupedChipPicker`** — new composites (Depth 2) (#313).
- **`SlotCard` `TitleNoteMetaRemovable`** — a three-line template with remove and action slots; **`TitleAssetMarks`** takes an optional caption `label` as a third line (#313).
- **`leftCollapsed` / `rightCollapsed`** on every three-panel variant, and the token `--sui-collapsed-strip` (24px, shared with `CollapsiblePanel`) (#313).
- **Text variants** `CompactMonoValue` and `RecordTitle` (#313).

### Changed

- **Dial card parts** — `DialFooterRow` is removed: a dial's Reset and Remove sit in an `IconClusterRow`. `ReservedDialMathText` now has tabular figures, as `DialMathText` does. The dial card gaps use the spacing scale (`DialCardRow` lg, `AddDialStack` sm, `DialFigureStack` xs). `PickCountPopover` lays out its rows with `IconClusterRow` and `EndClusterRow` (#318).

### Fixed

- **`Button`** — the filled accent tone is no longer painted over by the theme's `.sui-btn` rule, and it stays filled on hover (#313).

## 0.264.0 — 2026-12-01

### Added

- **`MutationDial` `flag`** — a small status mark (an "Off range" badge) on a line of its own under the amount. `null` holds the line empty, so every dial in a card keeps one height whether or not its badge shows.
- **`FlagLineRow`** — new curried `Row` variant: one centred 20px line for a status badge that comes and goes, held when empty.
- **`DialScale`** — new composite: a shared scale's high and low figures level with the tracks of a row of `MutationDial`s.
- **`PickCountPopover`** (`clampPick`) — new primitive: an icon button whose popover asks how many of a whole to take ("Split out [− n +] of N").
- **Dial card parts** — new curried variants for composing a dial card: `DialCardRow`, `DialCardSurface`, `RuledDialStack`, `AddDialStack`, `NameSlotRow`, `CountSlotBox`, `DialMathStack`, `DialFigureStack`, `DialFooterRow`, `DialEmptyBox`, `DialScaleStack`, `DialScaleTrackStack`, `DialNameLabel`, `AnonymousDialNameLabel`, `DashedCountText`, `DialMathText`, `ReservedDialMathText`, `DialEmptyText`, `DialScaleText`, `RoundIconButton`, `ReservedRoundIconButton`, `EdgeRoundButton`, `DialAddButton`, `LinkIconButton`. `dev/showcases/dial-cards.tsx` shows them as the payroll role-card mockup (2026-11-30).
- **`MutationDial`** — `headerAction`, `edgeAction`, `nameTone`, `empty` and `ruled` props; `labels.started` names the start marker's figure on hover.
- **`ThemedNumberInput` `stepper: "sides"`** — − before the number and + after it in a 28px box. **`SliderField`** takes `tone` and `size`.

### Changed

- **`MutationDial`** (and so `MutationSliders` and its grouped, paired and weighted users) is laid out as the payroll role-card mockup: a 128px column; the muted figures (`footnote`, one line per `\n`) sit ABOVE the amount; Reset and Remove are round outlined icon buttons, Reset greyed until changed. In `readout="hover"` nothing says "New": a new entity just has no start marker.
- **`CountInput100` / `CountInput10K`** use the sides stepper (− n +).
- **`MarkedSlider`** — the start and now markers, the allowed band and a value off its range drawn as the mockup's dial; a drag stays inside the range, typing goes outside it.

### Fixed

- **`MutationDial`** — the header (the name and a chevron or badge beside it) stays inside the dial's column: the name is cut short with "…" instead of running into the next column. `PressableLabelButton` may now shrink below its text (`min-width: 0; max-width: 100%`).

## 0.263.0 — 2026-11-30

### Added

- **`Icon`** — added a `split` glyph (actions group): one stem forking into two legs, for taking part of a group off into a group of its own (Thorcasting payroll role cards).
### Changed

- **Tables show as cards on a phone held upright** (roundtuit #612; Peter: "Unless it's a very brief one, or our orientation is sideways, prefer card layout for responsive phone"). `BaseTable`, `SelectableTable` and `Markdown` tables of three or more columns, at 640px or less in portrait, draw one card per row. New optional `TableColumn.card` (`"title"` | `"actions"`).

### Changed

- **No text strip under a sticky foot in an Accordion section** (diddit #4704): a `StickyFooterBox` (the `ReplyComposer`) covers the section's bottom padding, where a line of the scrolled text used to show through.
- **`AppShell fixed` is `100dvh` tall** where the browser knows `dvh` (diddit #4704; first seen in bookclub, #4282). At `100vh` a phone browser's address bar covered the end of the pinned shell, so a bottom tab bar was out of reach. Desktop is the same height.
- **Accordion section tones rest in the foreground** (diddit #4687). `accent`, `success`, `warning` and `danger` sections resolve `--sui-accordion-tone` through the ADR 0013 `--sui-tone-*` tokens, so at rest the open section's rail, icon and count are shades of the theme foreground (the HUD's Consent section was the brand green) and the hues return under `data-sui-color="on"`. `now` and the client slots are unchanged.
- **Two text tiers in the one hue** (diddit #4687; Peter: "headings in the bright cyan, all other text in the muted cyan"). New baseline token `--sui-text-heading`, defaulting to `var(--sui-text-primary)` so every theme renders as before unless it sets it; `--sui-chart-title-color` now rests on it (Chart.css used to fall back to a bare `#dfdfdf`). Heading-role components read it: the Text `title` variant and any Text rendered as h1-h6, `Accordion` section names (empty and past-day sections stay muted), `StatusCard` and `RowCard` names, and in a big-names calendar Accordion only the `now` section's letter (the open letter no longer takes the section tone). The hud theme sets the heading to its accent `#00d4ff` and rests body text one shade down: `--sui-text-primary` `#00b3d6`, `--sui-text-secondary` `#00a3c3`, `--sui-text-muted` unchanged `#0099b8`. Contrast contract: heading and primary pairs at 4.5:1, heading in the one-hue check. ADR 0013 amended. Additive.
- **Monochrome means one hue** (diddit #4681; Peter: "The monochromatic guidance should have resulted in the cyan foreground that is the default instead of white"). The hud theme now rests in shades of its cyan foreground, `hsl(190 100% L)`: `--sui-text-primary` is the accent `#00d4ff` (was near-white `#e0f4ff`), `--sui-text-secondary` `#00b3d6`, `--sui-text-muted` and `--sui-chart-tick-color` `#0099b8`, `--sui-series-1..8` and `--sui-client-1..8` share the ramp `#c2f5ff` to `#00a2c2` (L 88 to 38, every step 4.5:1 on bg-primary), and the chart warm-up / shutdown bands are the accent at low alpha. The tone tokens follow by inheritance. New contrast contract "one hue at rest": every rest token of a theme in `ONE_HUE` sits within 6° of its foreground hue. Other themes have a near-neutral foreground and are unchanged. ADR 0013 amended.
- **Monochrome by default** (diddit #4675; Peter: "by default, displays are monochromatic; he'll call out when something needs a different color"). Every theme now rests `--sui-series-1..8` and `--sui-client-1..8` as a lightness ramp in its own grey (contrast contract unchanged and still enforced), and new baseline tone tokens `--sui-tone-accent` / `--sui-tone-accent-dim` / `--sui-tone-accent-wash` / `--sui-tone-warning` / `--sui-tone-danger` / `--sui-tone-success` rest on the text greys. `TaskStatusRow` (kind bar and word), `CalendarDayGrid` (current block), `HatchedProgressBar` and `AsyncProgress` (fill, track, overrun) read the tone tokens, so they render neutral until asked. Colour is one attribute, `data-sui-color="on"`, on `<html>`, any ancestor, or a component root through the new **`colored?: boolean`** prop on `ClientTag`, `TaskStatusRow`, `CalendarDayGrid`, `HatchedProgressBar` and `AsyncProgress`. New exports `colorOptIn`, `setDocumentColor`, `documentColor`, `SUI_COLOR_ATTR`. The brand tokens, buttons, focus rings and explicit status variants are untouched; no prop removed. The dev gallery has a Colour checkbox beside the theme switcher. ADR 0013.

### Changed

- **hud theme, calendar**: the desktop week calendar (`CalendarAccordion`, `CalendarDayGrid tone="now"`, `CalendarLegend tone="now"`) has the phone form's colours. `--sui-now` is now the theme's accent, not a teal, and both forms read it (diddit #4725).

### Added

- **`planning` theme**: the diddit Planning mockup's look, beside the hud theme, which does not change: grey panels, pale grey-cyan text, one cyan for headings and what is current. Its fonts (Instrument Sans, JetBrains Mono, Bricolage Grotesque; SIL OFL 1.1) ship in `themes/fonts`. An app that uses `loadTheme("planning")` also imports `solid-ui-components/themes/planning-fonts.css` once; other apps download nothing (diddit topic 4729). Panel borders, outlined buttons and the chosen tab's name take the mockup's quiet colours, and two small captions clear 4.5:1 (diddit topic 4734).
- **`LargeSheetModal`**: `LargeModal` that becomes a bottom sheet on a phone (`narrow: "sheet"`, opt-in; other modals are unchanged) (diddit #4725).
- **Dragging between `RankedTable` and `WeekBoard`**: share one `createDragScope` as `drag`, with `onPlace` on the board and `onDropCard` on the table; also `WeekBoard` `note` (diddit #4725).
- **`CountFilter`**, six `marks` icons (`layers`, `anchor`, `wrench`, `chat-check`, `bolt`, `grid`) and **`ClientTag`** `icon` / `iconOnly`: a project filter with counts, and a mark per project (diddit #4725). A tag without an icon renders as before. `ICON_GROUPS` has a new `marks` key, so an exhaustive record over its keys needs one more entry.
- **`WeekBoard`**: one week as days by blocks by people, with status, project and title on each card (icons alone when the card is narrow), and a one-day form on a phone (diddit #4725).
- **`RankedTable`** and **`createDragScope`**: a ranked list with aligned columns, reordered by dragging the handle (touch included) or with Up and Down on it, and the shared pointer drag behind it (diddit #4725).
- **`AssigneeToggle`**: one person on one piece of work, off, asked or accepted (diddit #4725).
- **`CalendarDayStack`**, **`CompactCalendarAccordion`** and **`CalendarLegend compact`**: the week calendar's phone form (diddit #4713). Centred block headings, one row per person with the name on the left and a list of one-line cards (none, one or several per block), the current ones filled left to right; a content-sized accordion with a solid accent Now pill; a legend of flat rectangles. `CalendarDayGrid`, `CalendarAccordion` and the plain legend are unchanged. Additive.
- **`BottomTab.badge?`**: a count on a `BottomTabBar` tab's icon (none at 0 or absent, `99+` past 99; pure `badgeText`), also said in the tab's accessible name. The current tab gains a bar on its top edge (diddit #4704, the HUD's phone tabs). Additive.
- **`TaskStatusRowTask.kind?`** — the consumer may state the row's `TaskKind`; when given it wins over the flag and the percent (`taskKind = task.kind ?? derivedTaskKind(task)`, `derivedTaskKind` newly exported), so the word, icon and duration line follow the consumer's own state: a task at 90% with nothing in flight and `kind: "todo"` reads `Not started` with no `running` text. Absent, every existing law holds. (diddit #4665, the #4663 finding.) Additive.
- **`StatedHeightBox`** and **`ViewportHeightBox`** — two prop-bearing Layout boxes (Depth 1) beside `FixedHeightBox`, which stays as it is. `StatedHeightBox` takes `height` (a number) with `unit` (`px` default, `rem`, `%`; never a raw CSS string, per the prop rubric) and `ViewportHeightBox` takes `fraction` (0-1) or `vh` (0-100); both clip and scroll inside (`min-height:0; overflow:auto`). The viewport box writes only `--sui-vh` inline and `Layout.css` states the height in `vh` with a `dvh` override. Pure `statedHeight` and `viewportUnits` exported beside them. Bench: Layout Variants > Boxes. (diddit #4662, the gaps found sizing the HUD in #4660.) Additive.
- **`CalendarDayGrid`** — one day of a week calendar as lanes (people) by blocks (Morning 9–12, Afternoon 1–4): a block-label column with a tree line, then a cell per person per block with a `ClientTag` and a few words, or an N/A reason. Cell state is the pure **`cellState(day, block, now)`** (`past` | `current` with progress | `future`; `cellKind` adds `n/a`), laws-tested; past cells shaded, current cells bright and bold with a fill down to now and a now line, N/A hatched. Current cells are `<button aria-pressed>`; the fill is painted from `data-progress` (0..20 via `progressStep`), no inline style. Hover title `{person}, {day} {block}: {client}, {what}`. Bench: Workshop > Calendar Day Grid. (diddit HUD task 8, #4634.) Additive.
- **`CountGroup`** — a header button (icon, label, count, turning chevron) over a kept-mounted `Collapsible`; open state fully controlled (`open`/`onToggle`), closed by default, so data changes never reset it. Hidden at count 0 (`PersistentCountGroup` stays). Variants `CountGroup`, `PersistentCountGroup`, `PendingCountGroup`; pure `toggleOpen`, `showsGroup`, `groupTitle`. Bench: Workshop > Count Group. (diddit HUD task 6, #4631.) Additive.
- **`Accordion`** — Composed (Depth 2) on top of `Collapsible`: one section open at a time, header slots for icon, name, summary, aside and count, an empty section (count 0) is a collapsed `aria-disabled` header that cannot open, and the `PinnedAccordion` variant pins the headers below the open section to the bottom of a definite-height host. The click is the pure **`openSection`** reducer (with `normalizeOpen`, `splitAround`, `isOpenable`), laws first. Closed icons are 12% of the section tone over the muted ink, open ones the full tone; tones are theme tokens (`accent`, `success`, `warning`, `danger`, `client-1..8`). Bench: Workshop > Accordion. (diddit HUD task 2, #4630.) Additive.
- **Client colour slot tokens `--sui-client-1..8`** in every theme (default, hud, bronze, bronze-dark, colorblind and the colorblind modifier). Unlike `--sui-series-*` these are text-safe: the contrast contract test requires 4.5:1 on `bg-primary`, `bg-secondary` and on the slot's own 15% wash. Domain-neutral slots; the consumer maps its client slugs. (diddit HUD task 4, #4628.) Additive.
- **`ClientTag`** — a `TagPill` in a client colour slot: dot before the pill, 15% wash behind the label, slot via `data-slot`. Pure **`clientSlot(slug, map?)`** (with `normalizeClientSlug`, `CLIENT_SLOTS`, `CLIENT_SLOT_COUNT`) picks a stable slot from the slug unless the consumer pins one. Bench: Workshop > Client Tag. Additive.
- **`TaskStatusRow`** — one current-block task row for the diddit HUD: 2px left status bar, kind icon plus word, `ClientTag` and title, who, `HatchedProgressBar` with percent, and a duration line (`running 1h 12m` / `took 27m` / `45m overdue` / the blocked reason) whose `Tooltip` gives the exact times to hover and keyboard. Muted for done, bright for doing; every state readable without colour. Pure row model exported beside it: **`taskKind`**, **`taskKindLabel`**, **`formatTaskDuration`**, **`durationLine`**, **`timesTooltip`**, `clampPercent`, `TASK_KINDS`. Bench: Workshop > Task Status Row. (diddit HUD task 5, #4633.) Additive.
- **`TagPill` reads `--sui-tag-pill-bg`** for its background (transparent when unset) so a composing parent can hand down a wash. No change to any existing pill. Additive.
- **Motion tokens `--sui-duration-reveal` (180ms) and `--sui-ease` (ease-out)** in every theme, with `--sui-duration-reveal: 0ms` under `prefers-reduced-motion`. Both join the theme token contract. `HeightReveal` (and so `ChartFrame`'s collapse) now runs on them: no `180ms` literal is left in its CSS or TS, and `revealDurationMs(el?)` reads the token for code that has to wait on the transition (`HEIGHT_REVEAL_MS` stays as the no-theme fallback). Pure `parseCssTimeMs` / `formatCssTimeMs` in `src/internal/style/cssTime.ts`.
- **`Collapsible`** — Curried Variant of `HeightReveal` via the new factory `createHeightReveal({ keepMounted })`: the children stay mounted while shut (a reply draft survives a collapse), and shut content is `inert`, `aria-hidden` and `visibility: hidden`, so keyboard focus cannot enter it. The base of the diddit HUD's queue items, accordion sections and count groups (diddit #4626).

## 0.262.0 — 2026-11-26

### Added

- **`MutationDial`** is now public (`MutationDialProps`, `MutationDialLabels`, `resolveMutationSliderLabels`, `MUTATION_SLIDER_DEFAULT_LABELS`): one entity's column of `MutationSliders`, for a consumer that composes its own card from dials. SUI exports its components; none stays internal.

- **`FieldHeightGhostButton`** — new curried `Button` variant: a small ghost button pinned to the small number field's 29px.

- **`WeightedGroupCard`** (`createWeightedGroupCard`, `CompactCurrencyWeightedGroupCard`) — new composite (Depth 3): a role and its counted members. The role's dial is read-only at the members' count-weighted mean, its count expands the card, its name opens a min/max range dialog, its Reset resets the set and each member's resets only that member. Every dial shares one height and one scale.
- **`MarkedSlider` `readOnly`** — a dial that shows a value and cannot be moved: keys and drags move nothing, the thumb carries `aria-readonly`, and there is no grab cursor or hover ring.

### Fixed

- **`MutationSliders`** — a dial unmounted before its first frame no longer reads the style of a name that has left the page.

## 0.261.0 — 2026-11-23

### Added

- **`FixedCard`** — a fixed-size card (320 x 240) for a wrapping row. It never grows: a summary that overflows clips with a fade, and a **More** button opens the rest in a `Modal` (the `detail` slot, or the summary in full when there is no detail). For the Thorcasting divisions and CapEx builders.

## 0.260.0 — 2026-11-21

### Changed

- **`Tabs`: a horizontal strip folds the tabs that don't fit into a kebab menu** (thorcasting settings dialog). Peter, 2026-11-21, on the settings tabs running under the dialog's close button: "Make it responsive so that if there isn't enough space, we collapse the overflow into kebab menus. Don't do this specifically for this UI. Have SUI make the tabs responsive so that they always do that." Every horizontal `Tabs` (and `UnderlineTabs`, `BoxedTabs`, `PillTabs`) now measures its room (ResizeObserver, via `observeSize`) and moves the tabs that don't fit into a trailing kebab (`PopoverMenu`, labelled "More tabs"). The active tab always stays in the strip, and nothing is reordered: the strip keeps the leading tabs plus the active one in their own places, and the kebab lists the rest in tab order. The rules are the pure `tabsFold` (`src/components/Tabs/fold.ts`, table and property tested). **Behaviour change:** a horizontal strip now takes the full width it is given (`width: 100%`, `min-width: 0`), since that width is what decides the fold; tabs no longer shrink or wrap. It folds inside a parent that sizes itself from its content too (a plain `Row` beside a title, as in a `Modal` header): every decision is made from the unfolded strip, and the strip, its three nearest boxes and the window are watched for a change of room. Something drawn *over* the strip (an absolutely placed button) is still the caller's to leave room for. **DOM change (horizontal only):** the root keeps the variant classes but is no longer the tablist; the tabs sit in an inner `.sui-tabs__list` with `role="tablist"`, and the kebab sits beside it. Vertical strips are unchanged and never fold. No new prop.
- **`PopoverMenu`: keyboard and screen-reader access to the items.** The panel is portaled to the end of `<body>`, so Tab from the trigger never reached it. The menu now takes focus on open (first item), walks the items with ArrowUp / ArrowDown (wrapping) and Home / End, and hands focus back to the trigger on Escape or a choice. The trigger carries `aria-haspopup="menu"` and `aria-expanded`; the panel carries `role="menu"`. No new prop.

### Added

- **`Icon`: `more-vertical`**, the kebab (three vertical dots), in the `ui` group.

## 0.259.0 — 2026-11-19

### Removed

- **The `stax` theme** (diddit #4578). Peter, 2026-11-19: "Remove the STAX theme entirely. It's ok for apps to define a custom theme. But the default themes from SUI should not be company branded". `src/themes/stax.css`, its `THEMES.stax` manifest entry (so `ThemeId` no longer includes `"stax"`) and the `solid-ui-components/themes/stax.css` export are gone. **Breaking for an app that names `stax`:** jtf-ui now ships the same file as its own app theme (`src/themes/stax.css` + `src/themes/appThemes.ts`, painted into `#sui-theme` after `loadBaseline()`); goose-ui drops it from its list. An app that lists every `THEMES` entry (thorcasting-ui) simply stops offering it. No other built-in theme carries company branding.

## 0.258.0 — 2026-11-16

### Changed

- **Every text-like input carries the no-autofill attributes by default** (thorcasting 4530). Peter: "can we work on getting rid of the autofill dialog on our inputs? This should be a standard SUI feature." One helper, `noAutofillAttrs()` (`NO_AUTOFILL_ATTRS`: `autocomplete="off"`, `data-1p-ignore`, `data-op-ignore`, `data-lpignore="true"`, `data-bwignore="true"`, `data-form-type="other"`, `data-protonpass-ignore="true"`), is now spread on every text-like `<input>` / `<textarea>` the library renders: `ThemedInput`, `ThemedTextarea`, `FillTextArea`, `NameInput`, `SearchField` / `SearchInput`, `BigNumberInput`, `ThemedNumberInput` (and what wraps it: `CurrencyInput`, `IntervalInput`, ...), `Combobox` (single and multiple), `DatePicker`, the `DateRangePicker` time inputs, `MarkdownEditor`, `TableQuickFilter`, `FilterBar`, `SliderField`, and the inline editors of `EditableTitle`, `StatusChip` and `MutableList`. **Behaviour change:** a `ThemedInput` (or textarea, search, big-number or date field) that relied on the browser or a password manager filling it must now opt in with the new `autofill` prop, or by stating an `autocomplete` value such as `"email"`; either drops the whole set and the stated `autocomplete` renders as given. No field is renamed. Checkboxes, toggles, file and range inputs are untouched. Exports `noAutofillAttrs`, `NO_AUTOFILL_ATTRS`, `wantsAutofill` and the types `AutofillProps`, `AutofillChoice`, `NoAutofillAttrs`, so an app's own raw field can spread the same set. A guard test fails when a component renders a text-like field without the helper. **Free-text fields also carry `inputmode="search"` and `enterkeyhint="done"`** (`noAutofillTextAttrs()`, `NO_AUTOFILL_TEXT_ATTRS`): `ThemedInput` (when its `type` is text or unstated), `NameInput`, `TableQuickFilter`, `FilterBar` and the inline editors of `EditableTitle`, `StatusChip` and `MutableList`. Reason: the popup Peter saw is NordPass's "Contact Info", which publishes no opt-out attribute and ignores every one above (`NameInput` already carried most of them and still drew it); it fires on a text input whose label, placeholder, `aria-label`, `name` or `id` reads "Name" (also "Email", "Phone", "First name"). Tried in the browser on 2026-11-16 over 65 variants: `inputmode="search"` stopped it in every case and is only a keyboard hint (no effect on a desktop; on a phone the return key reads "done"). A caller's own `inputmode` / `enterkeyhint` wins; number fields keep `inputmode="decimal"`. This is observed behaviour, not a vendor contract. **Limit:** the attribute set is honoured by 1Password (documented), LastPass, Bitwarden, Dashlane and Proton Pass, and `autocomplete="off"` stops browser history dropdowns; any other manager without an opt-out attribute decides from the field's label.

## 0.257.0 — 2026-11-16

### Fixed

- **`Combobox`: pressing a list row keeps focus in the input** (thorcasting 4516). The list did not prevent the mousedown default, so a press blurred the input, the filter reset, the list reflowed to every option, and the pointer-up picked whichever row was now under the pointer (clicking Create "carpenter" picked Owner). The list content now prevents the mousedown default in single and multi mode; the selection itself is unchanged. No new prop: every `Combobox` gets the fix.

### Added

- **`RateGauge`: `align`, the leader drawing centred in a wide box** (thorcasting 4517). The leader layout pins the dial to the left margin, so in a box far wider than the drawing the dial and its flyouts sat at the left with the rest empty. `align?: "start" | "center"`, default `"start"` (unchanged); it curries. With `"center"` in a measured box the dial, leaders, ticks and labels move together to the middle, and the dial holds still as the words change length. The corner layout and an unmeasured gauge ignore it. `GaugeGeometry` gains `offsetX` (0 by default). Type `RateGaugeAlign`. Additive.
- **`RateGauge`: `textScale`, the words, gaps and strokes drawn larger** (thorcasting 4517). In a full-screen panel the dial grows with the box but its words stay 11px. `textScale?: number`, default 1 (unchanged). In a measured box the words, row pitch, column width, label boxes, gaps and strokes scale by the one factor, in the leader and the corner layouts, and the dial still fills its box. 1, a non-positive value or an unmeasured gauge changes nothing. Additive.
- **`MetricCard`: `size="xl"`, a card read full screen** (thorcasting 4517). `lg` grows only the value; `xl` grows the label (1rem), the value (4rem), its units and the padding, so the card keeps its proportions. `md` and `lg` are unchanged. Additive.
- **`rateGaugeLeadersFitWidth`, and `holdDial` / `textScale` on `calloutModeFor`** (thorcasting 4517). `rateGaugeLeadersFitWidth(height, labels, textScale?)` is the narrowest width at which the leader dial is bound by the height with its column whole, for a caller that picks the layout from the box alone. `calloutModeFor(box, labels, previous?, options?)` takes an optional `{ holdDial?, textScale? }`: `holdDial` picks leaders only where the dial is one size whatever it says, hysteresis included; `textScale` reads the breakpoint in the box a scaled gauge lays out in. Omitted, the answer is unchanged. Type `RateGaugeCalloutModeOptions`. Additive.

## 0.256.0 — 2026-11-13

### Added

- **`SlotStackChart`: `labelParts`, which parts of a labelled column carry a figure** (thorcasting 4467). Peter, on the hovered dollars column: "it's confusing to see + and - numbers. just show the values that are there, not the shortfalls for now". `labelParts?: "all" | "present"`, default `"all"` (unchanged: filled, unfilled and overflow, the last two signed). `"present"` labels only the filled part and the overflow, each as a plain amount with no sign; the unfilled part keeps its dashed outline and carries no figure, nested or callout. The line above the column is the same either way. Type `SlotStackLabelParts`. Additive.
- **`SlotStackChart` — a stacked column whose segments fill or overflow an expected container** (thorcasting 4454). Peter, on the stacked-dollars mockup: "it should appear that the amount is 'filling up' the dashed container. Making the borders solid as it goes" and "it should appear as if the striped area 'overflows' the bar. Do not have separation between the solid bar at the bottom and the striped area". Each series' segment is a slot the size of its expectation: solid from the bottom, dashed where still empty (no line where the fill ends), striped above it with no line at the join and no border ("I don't want the white outline if there's overflow"). **Two states per column**: "By default show just the two values. (expected and actual)... When hovering with a mouse, show the breakdown by type". Given `totals` (each column's own slot, netted by the caller), a column at rest is one slot in the default blue (`var(--sui-accent)`; "instead of white, use the normal blue default color for the dollars chart"; `totalPaint?` overrides it and the legend's marks follow) and the hovered column alone breaks into its per-series slots; its height is not held, the y axis covers both states. `expand?: "hover" | "always" | "never"` forces either. The caller states `expected`, `filled`, `unfilled` and `overflow` per slot (and, optionally, `filledByClass` / `overflowByClass`); the chart only lays out. Read-only by construction: no grip, nothing focusable; hover is the only interaction, read from the `Chart` root's pointer signal; an SVG title per part. `createSlotStackChart({ words?, nowLabel?, columnWidth?, slotGap?, margin?, totalPaint?, labelFormat? })` curries a screen's words; `SlotStackLegend` / `slotStackLegendItems` draw the marks with the chart's own mark; `slotStackRows(series)` is the headless table. **Amount labels, on hover**: "If the bar is big enough, nest the amount in the bar itself. If not, show a callout with the amount" and "only show them on hover. (both the nested and the flyout ones)". `labels?: "hover" | "always" | "never"` (default `"hover"`): the hovered column's drawn parts each carry their amount, nested when the part is at least 15px tall and wide enough, otherwise a callout on a leader line (right of the column, flipped left at the plot edge, laid over the neighbouring columns on chips where a narrow panel's gaps hold no text, never over the hovered column itself); plus for overflow, minus for what is still unfilled; no pointer events. With `totals`, the labelled column also carries one line above it, "$79k of $65k" (arrived of expected, from the caller-stated totals; "exp $75k" when nothing has arrived; `words.of`, `words.expectedOnly`): Peter, on mockup v6 with March hovered, "this is correct. Please implement that for real". `labelFormat?` (curried) overrides `valueFormat` for the label text. `yTop?` is an exact top for the plot (no padding, no rounding; wins over `yMax`, which pads 8% and rounds to a step), by the same rule as `TargetBarChart`'s `yTop`. A slot's 2px overflow sliver is no longer swallowed by the 2px gap above it. Types `SlotStackSeries`, `SlotStackSlot`, `SlotStackClasses`, `SlotStackExpand`, `SlotStackLabels`, `SlotStackWords`. Additive.
- **`TargetBarChart`: `yTop`, an exact top for the plot** (thorcasting 4455). The y axis ends at the stated value, unpadded and unrounded, with ticks on the round steps at or under it (`targetBarAxisTo`: a whole top gets whole steps, so 10 reads 0 / 5 / 10). For a caller whose own rule states the top, such as "the tallest bar sits at 80% of the axis". It wins over `yMax`, which stays a held ceiling rounded a little above. Additive: a chart that passes no `yTop` draws as before.

## 0.255.0 — 2026-11-08

### Changed

- **`RateGauge`: a dimmed caution (warning) band is brighter** (thorcasting 4389/4398). Its unlit fill goes from 0.14 to 0.4 alpha, so the yellow section reads whatever the needle shows. The success and danger dim bands stay at 0.14; the lit fills are unchanged.

### Added

- **`createPlotLock()` — stacked time charts share one time axis** (thorcasting 4395). Peter: "the markers in the middle chart don't line up with the date/times in the cashflow chart". Hand one lock to every chart in a stack. Each chart reports its own natural insets (y-label gutter, legend gutter) and its box on the page. All of them draw their plot over the one page span that fits every member (`lockedInsets`). Every date maps to x by one day-cell rule, a day at its cell's centre (`dayCellX`, `dayCellEnds`, `dayCount`). The lead chart's x ticks are published for the others to draw. Additive.
- **`plotLock?` on `ScrubChart`, `CashflowScrubChart` (and its curried variants, `FramedCashflowScrubChart`) and `LevelsTimeline`.** ScrubChart reports and applies the insets and publishes its ticks. LevelsTimeline applies the insets, maps its domain by the day-cell rule (the click, the hover and a drag read back by the same rule), and draws the lead's ticks and labels. Its flag dates stay long ticks, without labels. With no lock, nothing changes. Additive.
- **`Frame.domainEnds?`** (LevelsTimeline geometry): where the domain's end days sit when they are not the plot's edges; `xScaleFor` and `timeAtX` read it. **`LevelsRailGeometry.naturalInsets`**, **`lockedAxisTicks`**, **`LockedPlot`**. Additive.

## 0.254.0 — 2026-11-06

### Added

- **Money arrows step at the scale of the money** (thorcasting 4376). `CurrencyInputByOnes`, `CurrencyInputByTens`, `CurrencyInputByHundreds`, `CurrencyInputByThousands` and `CurrencyInputByScale` (step from the current value, or from `scaleOf`). Pure `stepForAmount(cents)` (two significant figures from $1,000 up, $1 floor), `moneyStepFor(dollars, direction)`, `MONEY_SHIFT_MULTIPLIER`. The arrows never make a one-cent edit, even with a caller's `step={0.01}`; typing cents still works. Additive.
- **`ThemedNumberInput` `stepFor?(value, direction)`**, an arrow step read from the current value; `step` still sizes the field. Additive.
- **`ManualPaymentsPane` `dateFormat?`** (unstable), forwarded to each row's `DateCell` `format` (a preset like `"medium"` or a pattern like `"MM/DD/YYYY"`). Unset, the date stays ISO `YYYY-MM-DD`. Additive.

### Changed

- **`ThemedNumberInput` (and every field built on it): Shift+↑/↓ and shift-click ▲▼ move 10 steps**, snapped to the 10× grid like PageUp/PageDown. Before, kobalte dropped Shift-modified keys, so Shift+↑/↓ did nothing.
- **`ManualEditConfigModal` (unstable) takes Configure's compact one-row layout** (thorcasting 4372). The full 1–28 day grid is now a `DayOfMonthField` that reads "28th" and opens the grid in a popover, the amount is a `CurrencyInputByScale` (was `CurrencyInput` step $100), and each field sits under a sublabel in one wrapping row, so Amount and Grace period are no longer squeezed. Same props; thorcasting's app-side `ManualEditConfigDialog` can go back to this modal and be deleted.

## 0.253.0 — 2026-11-06

### Added

- **`DirectionGlyph`, `CadenceGlyph`, `AmountShapeGlyph`** — the three icons after a config form's name: a red down or green up arrow, a calendar whose pattern shows the rhythm (weekly, biweekly, monthly, or Y, N, 1), and a metronome or error bars. Each has its tooltip and `aria-label` built in. Pure `cadenceLabel`. Additive.
- **`PopoverField` and `DayOfMonthField`** — a compact field that reads as its value and opens a picker in a popover under it (click or Enter, never hover; Escape, outside click or the picker's `close` closes it). `DayOfMonthField` is the day grid 1 to 28 plus Last day as a field reading "5th". Pure `dayOfMonthText`. Additive.
- **`ShortcutHelp`** — a desktop-only `?` button at the bottom right that opens a translucent overlay of the active shortcuts (`{ keys, label, group? }[]`); the `?` key opens it, `?` or Escape closes it, and it is the top hotkey layer while open. Pure `groupShortcuts`. Additive.
- **`Button` `variant: "quiet-danger"`** with `QuietDangerButton`, `SmallQuietDangerButton` and `HotkeyQuietDangerButton` — Delete that has no border and muted text until hovered or focused, then turns red. No existing variant changes. Additive.

### Changed

- **Form controls are one height and one text size (BREAKING visual, every consumer).** New tokens `--sui-control-height` (43px) and `--sui-control-font-size` (0.875rem) in `global.css`. `Select`'s trigger (was a fixed 32px, inherited font), `DatePicker` (was 32px), `SegmentedControl` md and `SegmentedInput` (they share `.sui-segmented`; was 35px, 13px text) and `PopoverField` (was a 2rem minimum) now read them, so they sit level with `ThemedInput` and `ThemedNumberInput`/`CurrencyInput` md (43px, 14px). `SegmentedControl size="xs"` keeps its own height. Rows that paired these with a 32px control get taller: `SearchInput`/`SearchField` (32px) beside a `Select`, `Dropdown` (32px), `MutationToolbar`'s as-of chips, `SettingsTabs`, `CadenceStrip`/`WindowStrip` date fields, `IntervalInput`'s unit Select. Peter, thorcasting 4354: "Change the default everywhere".
- **`Dropdown` md (framed) and `SearchInput`/`SearchField` join the form control height and text size** (thorcasting 4357). The framed md trigger (was about 30px, 13px text) and the search field (was 32px) read `--sui-control-height` and `--sui-control-font-size`, so a filter bar pairing a search or a dropdown with a `Select` stays level. The subtle trigger (inline text, e.g. a header switcher) and `sm` (`CompactDropdown`, `InlineSubtleDropdown`) keep their sizes. `PinnedFillColumn`'s pinned search header gets taller.

### Fixed

- **Dev showcase CSS**: `dev/main.css` was missing a closing brace after `.hotkey-scope-demo`, which nested every later demo rule under it, so those demo frames (PayChain, ChannelChart and others) only applied inside the hotkey demo. Dev only; nothing shipped changes.

## 0.252.0 — 2026-11-03

### Added

- **`StepChain` / `PayChain`** — a name, a muted tag and a chain of steps that folds by measured width: one line, then name above chain, then first two steps · "N more" · last, with the full chain in a popover on hover, focus or tap (Escape closes). `PayChain` takes `{ name, cadence, steps: { amount_cents, months?, weeks? }[], ends? }`, drops zero-length $0 gaps, merges equal neighbours, writes whole dollars with `/mo` or `/biwk` and `mo` / `wk` spans. Pure `foldChain`, `cleanSteps`, `toChainSteps`. Additive.
- **`PopoverTooltip` `contentClass`** — an extra class on the floating content, for a body that needs its own width. Additive.

## 0.251.0 — 2026-10-30

### Added

- **The key-button family: `hotkeys`, `hotkeyRank` and `disabledReason` on `HotkeyButton`** and its new wrappers `HotkeyDefaultButton`, `HotkeyPrimaryButton`, `HotkeySecondaryButton`, `HotkeyDangerButton`, `HotkeyGhostButton`, `HotkeySmallPrimaryButton` and `HotkeySmallButton` (each looks like its plain twin). The plain `Button` variants (`PrimaryButton`, `SecondaryButton`, …) take none of these props and ship none of the hotkey code, so a one-button page stays at 17 KB. `hotkeys={["Enter"]}`, `["Mod+z"]` (⌘ on macOS, Ctrl elsewhere), `["i", "g t"]`. A press runs the button's own click path (`onClick`, `onAction` / `action`, `onTrigger`) and shows the pressed state for 150 ms. The label shows the hint after the children (`↵`, `Esc`, `⌘Z` / `Ctrl+Z`, an underlined letter), `aria-hidden`, and the button carries `aria-keyshortcuts`. With `hotkeys` the children may be any JSX. A disabled button with a `disabledReason` does not fire; a light popover (a span around the button takes the hover; the text portals to `document.body`, below the button, `role="tooltip"`; no Kobalte) shows the reason on hover and for 1.5 s on the key. A pending (`loading`, an unsettled `onAction` / `action`) or spent button does nothing and shows nothing. `hotkeyRank` (`"modal" | "step" | "page"`) breaks a tie of keys; a tie on one rank goes to DOM order with a dev warning. Pass `disabledReason` on every render (even `undefined`) of a button whose reason comes and goes: the prop's presence decides the reason wrapper at creation. `HOTKEY_FLASH_MS` and `DISABLED_REASON_MS` are exported. The released `HotkeyButton` API (`hotkey`, `onTrigger`, `armed`, `once`, the emphasized letter in string children) is unchanged; `hotkey` is now optional, `hotkeys` wins over it, and a caller's `onClick` now runs on click too.
- **`useHotkey({ keys, run, rank?, enabled?, element?, inFields?, repeats? })`**: a buttonless claim for the life of the owner (Undo, number keys). `keys` and `rank` may be accessors. Inside a Modal it joins the Modal's layer (`HotkeyLayerContext`, `useHotkeyLayer`). `registerHotkey`, `allocateHotkeyLayer` / `openHotkeyLayer` / `activeHotkeyLayer` are the registry underneath.
- **Key matching** (`stepMatches`, `parseKey`): a bare printable key ignores Shift and case (`?` works, Caps Lock does not disarm `i`); a named key or a modifier chord matches the modifiers exactly; a non-ASCII `e.key` (a Cyrillic layout, macOS Alt) matches by `e.code`; an auto-repeat is cancelled and does not fire; nothing fires during an IME composition. Registering `Mod+w`, `Mod+t`, `Mod+n` or `Mod+q` is a dev error (`isReservedKey`). `keyGlyph` and `ariaKeyShortcut` print the hint. `dispatchHotkey` entries take `rank`, `order`, `match`, `repeats`, `inFields` and `chordWindowMs`; its outcome adds `repeat` and the `rivals` of a tie. `TracePress` takes `shift`, `code`, `repeat`, `composing` and `target`.

### Changed

- **One hotkey registry (#53325).** `createHotkeyScope` / `useHotkeys`, `HotkeyButton` and `Modal`'s Escape are now claims on ONE capture-phase window `keydown` listener (`registerHotkey`), kept on `globalThis` under a versioned key so two copies of SUI share it (a second copy logs a dev warning). One press runs at most one claim. `createHotkeyScope` keeps its exact matching and its own scopes; with a `target` it keeps a listener of its own there.
- **`Modal` is a hotkey layer while open.** Only the top layer's claims fire; page keys (a `HotkeyButton`, a `useHotkey`) are blocked. Escape is the layer's claim, so one Escape closes the top modal once, also from a field in it. Its document Escape listener is gone. `createHotkeyScope` tables ignore layers, as before.
- **The key guard.** `isEditableTarget` no longer calls a checkbox, a radio or a button-like `<input>` editable. `hotkeyGuard(target, key)` sorts a press into `editable` (a field keeps every key), `owns-key` (Enter and Space on a button, link, `role="button"` or `role="option"`; Space only on a checkbox, radio or `role="tab"`; Escape on an open popup or inside a listbox or menu) or `free`.
- **A pressed look.** `.sui-btn:active` and a hotkey press (`data-hotkey-flash`, 150 ms) share one style (`filter: brightness(0.85)`).
- **The hotkey flash paints before the click.** A key press shows the pressed state, waits two animation frames so the browser paints it, then runs the click, then holds the flash for 150 ms. A click that holds the main thread no longer hides the flash. A press while one is pending does nothing.

## 0.250.0 — 2026-10-30

### Added

- **`PaceProjectionChart` `markers`** — labelled dashed vertical rules at x, each with an optional dot at y, e.g. a "Meeting · Nov 24" line beside today. Colliding captions stack into rows. `x` is numeric, in the same units as the points. Pure `stackLabelRows`; type `PaceMarker`. Additive.

## 0.249.0 — 2026-10-30

### Added

- **`MonthDayGrid` `hideWeeksBefore`** (ISO day) — a week renders only if at least one of its days is on or after that date, so a calendar shows only weeks with days still to come. Pure `visibleWeeks(weeks, from?)`. Additive: omit it and every week shows.

## 0.248.0 — 2026-10-30

### Added

- **`NumberPickGrid` `muteBelow`** — numbers below it render muted (grey), stay pickable, and get ", before your furthest point" in their label. Additive: omit it and nothing changes.

### Fixed

- **A flag drag no longer adds an event.** When a dragged flag snaps or clamps away from the pointer, the release lands on the plot, and the browser sends the click to the `<svg>`. `Chart.onPick` then reported a pick. `MutationFlags` now drops the one click after a drag in a capture-phase `document` listener, wherever that click lands.

## 0.247.0 — 2026-10-30

### Added

- **`SmallQuietButton`** / Button `variant: "quiet"` — muted, faint-outlined at rest, full contrast on hover and focus-visible, slightly stronger on touch screens.

### Changed

- **`TieableRankList`** — the rank badge is vertically centred against the tier's content, and the = tie / ≠ untie toggles are `SmallQuietButton`s, so they recede until hovered or focused (Peter's bookclub feedback; bookclub is the only consumer).

## 0.246.0 — 2026-10-30

### Added

- **`ParticipantAvatar`** (`SmAvatar` / `MdAvatar` / `LgAvatar`) — `referrerPolicy` is forwarded to the `<img>` (Google profile photos need `"no-referrer"`). A failed image load now falls back to the initials disc on its own, and the new `onImageError` callback fires; a new `imageSrc` is retried. Additive: with neither prop set, a working image renders exactly as before.

## 0.245.0 — 2026-10-30

### Fixed

- **`PairwiseMatrix`** — fits phone widths. Columns are headed by a number key (an `<abbr>` with the full name), rows read "n name" clipped to 6 characters (full name in a title), and the table scrolls inside its own `ScrollXBox`. Five candidates fit a 390px card, and the page never scrolls sideways (it measured 425px before).

## 0.244.0 — 2026-10-30

### Added

- **`MonthDayGrid`** (+ `MondayMonthDayGrid`) — one weekday-aligned month of 44px days with multi-select, a count badge per day, tone washes, disabled and past days, and a roving-tabindex keyboard. Pure `monthLayout`, `dayMove`, `daysInMonth`, `firstWeekday`, `weekdayLabels`, `addDays`.

## 0.243.0 — 2026-10-30

### Added

- **`TierSurface`** — accent-washed, accent-bordered surface for a group of items that count as one.
- **`SortableList` `rowChrome="framed"`** — bare chrome with the grip always visible (no hover on touch).

### Changed

- **`TieableRankList`** — a tied group is now unmistakable. It uses `TierSurface` (accent wash + accent border), and an untied book stays a plain card. The rank badge is pinned top-left, the drag grip is always visible, and the tie controls now read "= tie" (outlined, in the gap between cards) and "≠ untie" (on the divider inside a group).

## 0.242.0 — 2026-10-30

### Added

- **`CompactLabelTable`** — `CompactTable` whose first column keeps the body font (it holds a name, not a row index); backed by a new `BaseTableProps.firstColumn: "index" | "label"` (default `"index"`, so nothing else changes).
- **`fromTiers`, `moveTier`** — pure tier ops beside the existing tie helpers.

### Changed

- **`TieableRankList`** — tied items now JOIN into one card: one surface and one rank per tier, a divider with ≠ between tied items, and = in the gap between cards. Dragging a card moves the whole tier, and Alt+Arrow on a tier's rank moves the tier. To pull one item out of a tier, untie it first. The props are unchanged.

## 0.241.0 — 2026-10-30

### Fixed

- **`SegmentedControl`** — the selected segment's label uses `--sui-on-accent` instead of `--sui-bg-deep`. On light themes the old colour nearly vanished (stax: 1.5:1 on lime; bronze 3.3:1). Dark themes are unchanged, because they define `--sui-on-accent` as `--sui-bg-deep`.

## 0.240.0 — 2026-10-30

### Added

- **`BottomTabBar`** — Primitive (Depth 1): the phone's icon-over-label primary nav of plain links; `items` + `active`.
- **`NumberPickGrid`** — Primitive (Depth 1): numbered cells in rows of ten with a picked value, a tinted run to a `target`, a dashed `marker`; roving-tabindex keyboard. Pure `numberGridCells`, `gridMove`.
- **`PaceProjectionChart`** — Composite (Depth 2): N cumulative series toward one total with dashed projections, initials discs at projected finish, a plan line with diamond waypoints and a today rule. Pure `projectionEnd`.
- **`PairwiseMatrix`** — Composite (Depth 3) over `ValueMatrix`: head-to-head "a–b" table toned by winner. Pure `pairwiseMatrix`, `pairwiseOutcome`.
- **`TieableRankList`** — Composite (Depth 3) over `SortableList`: drag-to-rank with = / ≠ ties between neighbours, N-way ties, an action slot, Alt+Arrow keyboard moves. Pure `toTiers`, `ranksOf`, `toggleTie`, `tieAll`, `splitAll`, `retie`, `moveBy`.
- **`LockedRow`** (base `RedactedRow`) — a hatched, padlocked row for content the viewer may not see yet.
- **`getPersistedTheme(fallback?)`** — optional fallback theme (default `"hud"`), so an app with a house theme can boot it without a picker.

### Changed

- **`ValueMatrix`** — `format` now also receives the cell's `(row, col)`; existing one-argument formatters are unaffected.

## 0.239.0 — 2026-10-30

### Changed

- **`LevelsTimeline` paints no "Levels timeline" tooltip.** The canvas is named by `aria-label` instead of an SVG `<title>`, which browsers show as a native tooltip on every hover.

### Added

- **`flagsPassNeighbours`** on `LevelsTimeline` and `StackedTimelineChart` (and `passNeighbours` on `MutationFlags`): a dragged flag may cross its neighbours and land on a neighbour's day; the drag and the arrow keys clamp to the domain only. The consumer owns the order, so the flags renumber on its next render. Default `false` keeps the neighbour clamp. `clampMutationTime` and `dragTimeAt` take it as a trailing `passNeighbours` argument.
- **`CountPoint.names`** (`LevelsTimeline`): who holds the level from that point on. The hover readout lists them (cut to `READOUT_NAMES_MAX` with "…") in place of the bare count. `readoutCellOf` is the pure rule.
- **`onMoveMutationEnd`** on `LevelsTimeline` and `StackedTimelineChart` (and `MutationFlags`): called once when a flag's drag ends: on release, on `pointercancel` or `lostpointercapture`, or on Escape. A drag holds while the button is down, inside the chart or out of it (the time clamps to the domain). **Escape cancels a drag:** the flag is reported back at the day the press found it, then the drag ends. A mouse move with no button down counts as a missed release and ends the drag too.
- **`Mutation.dragRange`**: an optional `[earliest, latest]` (either end open) a drag and the arrow keys clamp THIS flag to, inside the domain. Lets a consumer keep a flag out of a state its rules refuse, such as past the next change of the same entity.

## 0.238.0 — 2026-10-29

### Added

- **`ManualProjectionCardRail` and `ManualRailCard`** (unstable; Peter, 2026-10-28: "The left one is better. Though use the ellipses string displayer"). The Manual rail with each group as a card: the name on one line (`EllipsisText`, the full name in its tooltip when cut), the review note in warning ink, then the payment count at the left and the total at the right. Type `ManualRailCardItem` = `ManualRailItem` + `count`, `total`, optional `unmatched`. Showcase: "ManualProjectionCardRail".
- **`LooseFillCardGrid`**: `LooseCardGrid` with `auto-fill` tracks, so one or two cards keep a single column's width instead of stretching across the row. `ManualConfigCards` and `ManualSuggestionCards` use it.
- **`showsUnmatched`, `laneNameLines`, `laneLabelHeight`** and `LANE_NAME_CHARS` / `LANE_NAME_TOP` / `LANE_LINE_HEIGHT` from the LaneChart geometry (pure).

### Changed

- **`LaneChart` leaves out an empty Unmatched lane** (no bars, no boxes: $0): no label, no rule, no height, so the config lanes start under the month heads. `LaneChartData` is unchanged.
- **`LaneChart` wraps a long lane name** inside the 150px name column, one `tspan` per line with the sub under the last; the row grows to fit instead of the name running over the bars.
- **`ManualPaymentsPane` rows are the date and the amount** (Peter, 2026-10-28: "Don't show when they're due"): `DateCell` (YYYY-MM-DD, UTC) at the left, the amount right-aligned. `ManualPaneRow.slot` is optional and deprecated; it is no longer drawn, and `date` should be a `YYYY-MM-DD` value.

## 0.237.0 — 2026-10-28

### Added

- **`fill` on `Chart`.** The primitive measures its container and draws at that size, one SVG unit per px, so text and strokes keep their natural size in a `ChartFrame`. `width` and `height` stand in until the first measurement. Wins over `responsive`.
- **`size="fill"` on `BalanceReviewChart`**, forwarded to `Chart`, so the review chart takes a `ChartFrame`'s box as the Cash Flow charts do.

### Changed

- **`BalanceReviewChart` draws the Cash Flow look by default** (owner, 2026-10-28: "the same style as the other cash flow charts (but still a hindcast)"). The balance runs in `--sui-cashflow-line-stroke` (the accent), 2px; the frozen forecast runs in `--sui-text-muted`, dashed `6 4`; the floor runs in `--sui-cashflow-negative`, dashed `4 3`, 1px. A caller's `colors` still wins. The drawing logic, the strip, the marks and the bracket are unchanged.

## 0.236.0 — 2026-10-28

### Added

- **`ActualForecastChart`** (Depth 4; Peter, 2026-10-27, for thorcasting's briefing). One `FramedCashflowScrubChart` that holds the past and the future of a balance: solid actuals up to an anchor cell, a labelled anchor rule with a dot, the forecast DASHED after it with its range cone, and flat rules for the opening balance and the cash floor with captions in the right gutter. Data props: `cells`, `anchorIndex`, `range?`, `openingBalanceCents?`, `floorCents?`, the y-axis props it forwards, `renderHoverTooltip?`. Words are an Override: `createActualForecastChart({ labels })`. `CashflowScrubChart.css` gains the `--hidden`, `--actual`, `--projected`, `--range-edge`, `--opening`, `--floor` line modifiers and the `__band--range` fill the composite uses. Sits inside a `ChartFrame`. Showcase: "ActualForecastChart"; reference composition: the `workshop:cash-hindcast-chart` bench.

## 0.235.0 — 2026-10-28

### Added

- **`forecastBand` on `BalanceReviewChart`** (#300). An optional list of the min and max balance per day. The chart fills that range around the dashed forecast line in the line's colour, and the y axis fits the band. Omitted or empty, no band.

### Fixed

- **Right-gutter labels sit at the ends of their lines** (owner, thorcasting 2026-10-27: "the labels should line up with the ends of the charted lines"). Each label's centre is now the y where its line ends. Only labels that would touch move: they form one stack, one minimum gap apart, in the order of their line ends and centred on the mean of those ends, inside the plot band. Before, a greedy packer moved a colliding label down, then up, so at the plot bottom a label could sit above a neighbour whose line ended higher, and a cluster slid away from its lines. A stated `"right"` label and an `"auto"` label that fell to the gutter now spread as one set; the fallen label spills first when the gutter is full. `packGutterRows` (internal) is replaced by `spreadGutterRows`. Applies to every chart that uses the label ladder's right zone, for example `CashflowScrubChart`.

## 0.234.0 — 2026-10-27

### Added

- **Import kit under `/unstable`** (owner, thorcasting 2026-10-26; promoted on the owner's word, pending Peter's review). The display pieces of thorcasting's import screens, from the import benches: `ScoreBadge` / `ScoreBadgeList` / `TooltipLines`, `PaymentsPopover`, `ImportStepShell`, `ImportTierTable`, `ImportAutoStep`, `ImportSummaryGrid`, `ImportManualGroupStep` (with `ManualGroupQueue`, `ManualGroupCard`, `ManualGroupLegend`), `ImportProposalsTree` (with `proposalLeafIds`, `proposalParentIds`, `proposalStartChecked`), `ImportChangedTable`, `ImportHaltedTables`, `LaneChart` (with `LaneMarks`, `LaneDotsPattern` and the pure `laneGeometry` helpers), and the Manual (projection) pieces `ManualProjectionRail`, `ManualPaymentsPane`, `ManualProjectionHeader`, `ManualChartLegend`, `ManualSuggestionCards`, `ManualConfigCards`, `ManualEditConfigModal`, `ManualOneOffConfirm`. Plain display props and key callbacks only. Exported from `@primestageprime/solid-ui-components/unstable` only, NOT from the root: they can change in any release. Showcases: the "(unstable)" entries in the gallery.

### Added

- **`once` on `HotkeyButton`, `useHotkeys` and `createHotkeyScope`** (opt-in; thorcasting import review 2026-10-26: a held `i` added one ignore per auto-repeat, 8 repeats gave 8 ignores). With `once`, a held key fires once: its auto-repeats (`KeyboardEvent.repeat`) run nothing but are still cancelled (`preventDefault`), so the browser does not act on them; a repeat of an unbound key stays the browser's. **No default change:** without `once` a held key repeats as before. `dispatchHotkey`, `HotkeyEntry`, `HotkeyPress` and `hotkeyFires` are unchanged, and there is no new outcome kind. The import kit (`ImportStepShell`, `ImportManualGroupStep`) sets `once`.

## 0.233.0 — 2026-10-22

### Added

- **Enter submits a dialog's form** (owner, thorcasting 2026-10-21: "hitting enter in every form should [submit that form]"). `Modal` takes an optional `onSubmit`; with it, body + footer are one `<form>`. Enter in a one-line field commits the field (fires `change`, so a `ThemedNumberInput` / `CurrencyInput` clamps first) and runs `onSubmit`; a footer button with `type="submit"` runs it on click. Cancel (now `type="button"`, below) never submits, a disabled submit button stops Enter, and Enter keeps its own meaning in a textarea, an open `Combobox` list and on a `Select` trigger. Without `onSubmit`, nothing changes. The rules are exported as `submitOnEnter` / `submitHandler` (plus `isSubmitEnter`, `explicitSubmitterOf`) for a plain `<form>`.
- **`ConfirmationModal` confirms on Enter** — it now passes `onConfirm` as the Modal's `onSubmit` and its Confirm button is `type="submit"`. New `confirmDisabled` prop grays out Confirm and stops Enter.
- **`MutationSliders` role groups** (thorcasting payroll builder, owner 2026-10-21: "yes, shift. that looks great"). New data props `groups` (`MutationSliderGroup[]`: `{ id, label, memberIds }`), `expandedGroups` and `onExpandedChange`, passed through by `CompactCurrencyMutationSliders` and every curried row. A group collapses to ONE dial, `Roofer × 3`: the members' mean, the union of their ranges, the mean of their old amounts, and `avg · $lo–$hi` under the header when they differ. A move on it SHIFTS every member by the same delta, clamped into each member's own range, through the existing `onChange` (one call per member, batched). Reset puts every changed member back; there is no group Delete. A chevron shows each member's own dial. A group of one is that member's dial under the group label. Without `groups`, nothing changes. Showcase: "Role groups" on `#/mutation-sliders`.
- **An opened form puts focus in its first field** (owner, thorcasting 2026-10-21: "opening a form composed of sui components should always put focus in the right place so I don't have to click or hit tab to be in the first input"). `Modal` (so `ConfirmationModal` too) and `BottomSheet` focus, one frame after they open and with `preventScroll`: a `data-autofocus` / `autofocus` field first; else the first enabled, visible field in DOM order (input, textarea, select, combobox input, select trigger; `ThemedInput`, `ThemedNumberInput`, `CurrencyInput` and `Combobox` land on their real `<input>`); else the first `type="submit"` button; else the dialog itself. Focus is set once per open, never on a re-render, and goes back to the opener on close. Exported as `focusOnOpen(el)` / `initialFocusTarget(el)` for any other container.

### Changed

- **Every SUI button renders `type="button"` by default** (owner, 2026-10-21). `Button` and every variant built on it (`PrimaryButton`, the ghost / glyph / icon buttons, toggles) now take an explicit `type?: "button" | "submit" | "reset"` and pass it through; omitted, it is `"button"`. Every other raw `<button>` in SUI already said `type="button"`; `scripts/button-type.test.ts` now fails on any typeless `<button>` under `src/`. **Behaviour change:** a SUI button inside a consumer's own `<form>` no longer submits it unless it has `type="submit"`. `submitHandler` no longer filters out typeless submitters, because none remain.

### Migration (consumers)

- To adopt: add `onSubmit={save}` to the `Modal`, give the primary footer button `type="submit"`, and REMOVE its `onClick` (keep `disabled`). Delete any app-side Enter keydown handler.

## 0.232.0 — 2026-10-21

### Added

- **Three-outcome find** (`npm run find:outcome "<need>"`, `scripts/find-outcome.mjs`) — a need phrased like a brief resolves to **exact** (a component to use as-is, short-circuited on the fast path), **cousin** (the nearest shape as a placeholder, from a walk of the whole candidate union) or **none** (a GapBox). Zero tokens by default; `--reader-batch` / `--judge` put a model reader on the exact/cousin boundary only when the margin or shape coverage is low (`readerGate`, `applyJudge`; ~975 tokens per gated call). Floors pinned in `find.test.ts` (50/59 on the frozen 23 exact / 19 cousin / 17 none benchmark, no exact hidden, no none as exact, cousin→exact ≤ 3); `npm run find:outcomes-bench` prints the confusion matrix and pick correctness. Gap names come from the words as written (GanttChart, SignaturePad, MapPins).
- **Build phases and ask-early fields on `gaps.json`** — exact 1, cousin 2, none 3; `askedAt`, `answer`, `answeredAt`, `status`; `planPhase` skips an accepted cousin and builds on `build` or no answer; `askText` writes the Question.
- **`find-recall`** — the union candidate set of ranker v2 + BM25 + MiniLM (`@huggingface/transformers` devDependency, vectors cached under `node_modules/.cache`), with full doc entries for a reader; held-out set `find-bench-fresh.json` frozen before any doc fix (20/20 at 3 with the exhaustive fallback).
- **Promotion loop** (`scripts/find-promote.mjs`, skill `.claude/skills/sui-find-promote`) — lexicon phrases and vocabulary words (`shows:scatter` on `Chart`, `shows:histogram` on `DistributionSparkline`) promoted from misses and pinned in `find-regress.json` by the tests.
- **Ranker v2** — strips quoted strings and negated clauses, splits PascalCase, skips panel/text as head; a curried variant or factory inherits its base's `preferFirst` edge, so `ScrubChart` ranks before `CashflowScrubChart` for a non-cashflow chart; `CandlestickRenderer` is a mark, not a chart.
- **`catalog-index.md`** — one line per component (name, depth, tags, first sentence, variants) under 15k tokens, for a model to read whole.
- **Dup guard** — `npm run new:component` prints a likely-existing-equivalent check on the new component's name and description before scaffolding.
- **Doc and tag fixes** for `GroupedSelector`, `StatusCard`, `EntityCard`, `ScrollRegion`, `DistributionSparkline`; `AGENT_GUIDE` documents the three outcomes and their benchmark; `experiments/` holds the search comparison A-F and the recall-first and reader scoring runs.

## 0.231.0 — 2026-10-20

### Added

- **`RowCard`** (Composite, Depth 2) and **`HatchedProgressBar`** (Atomic, Depth 1) — a full-width list row (name, short aside, optional bar slot) and a thin two-tone bar whose done share is solid and whose in-progress share is hatched. `CardConfig.layout "row"`, `CardConfig.progress`, `CardConfig.markerLabel` (the row marker's accessible name) and `defineChildren.progress()` returning `{ done, active, total }` feed them from the list-detail kit with no app change.
- **`SwimlaneChart` stacked routing** — `routingStyle "stacked"` (same-column edges straight, cross-column edges curved between inner sides), `DAGEdge.label` drawn at each path's midpoint (`edgeLabels`, default on), `fitColumns: false` honouring `columnGap`, `rowOrder "input"`, and `align "start"`. **`StepFlowChart`** is the curried variant (all nodes, fixed gap, stacked, no pan) that `ConfiguredDetail`'s `flowSection()` draws: done lane, active card, next lane, labelled edges; `flowEdgesOf` / `flowColumnOf` / `flowHeightOf` helpers.
- **`GroupedSelector` `variant="flush"`** — compact group rows, hairlines, no +/- glyph, an accent bar on the selection and its group, a painted scrollbar, and `--sui-grouped-indent` (6px default) for the rows under a header.
- **`TwoUpGrid`** (Layout) — a 560px-minimum tile grid for a two-column chart page; **`EqualRow`** / `Row.equal`.
- **`CountChip` `icon`** (and an empty label draws a bare centred count), **`Chart` `titleAlign`**, **`Button` `casing="normal"`**, **`UserMenu` `showName`**, **`LogLineList` `variant="plain"`** and `timeFormat "minutes"` (threaded through `SideConfig`).
- **`DetailConfig` `titleSize`, `chip`, `subtitle`, `summary`** (icon + sentence) and **toolbar actions** — the primary button in a ruled toolbar row with the caller's extra actions beside it; `action.placement "activeNode"` puts an action on the flow's active card.
- **List-detail kit** — a created item stays last in its group until the next re-sort (`view.pinnedLast`); a group that a mutation empties (update, primary, remove) folds, while a user's own unfold of a still-empty group is left alone.
- **Component tags** — every base component file carries a `Tags:` header line from the closed vocabulary in `scripts/tags-vocabulary.json` (facets shows / does / data / role); `catalog.json` records carry `tags` / `tagsSource`, and `npm run find` ranks components for a need phrased like a brief (`npm run find:legacy` keeps the prose ranker; `npm run find:bench` scores both). Health ratchets `untaggedComponents` and `unknownTags` at 0.

### Fixed

- **`EditableTitle`** — the field fits the title box (the host is sized, so text, field and replica share one font), draws an even 1px border on all four sides, keeps an 8ch minimum when empty, and shows its draft live through `onDraft`; `ConfiguredDetail` writes the draft through the kit so the rail row renames while it is typed.
- **`ConfiguredViews`** — the selected flow node is `aria-current`, not `aria-selected` on a `div`.

## 0.230.0 — 2026-10-20

### Added

- **List-detail kit typing (gen16)** — `defineChildren().child(id, extra)` is typed by where it lands (the item's own child type, so optional stamps need no `| null` and no cast); exported `ChildrenPatch`, `FocusPatch`, `ChildOf` type the `advance`/`select`/`cycle` patches (assignable to `Partial<item>`); `pickBucket` replaces `bucketOf` (kept as a deprecated alias); `dateTimeCol`/`dateCol`/`dateTimeColWith` readers may return `undefined`; the root also exports `defineCard`, `defineDetail`, `defineSide`, `tableSection` and their config types (still on `/unstable`), so a view-config file imports the builders and the column helpers from one path.
- **`IconName`** re-exported from `/unstable`, so a view-config file that names an action icon imports every type from the one path.
- **`ConfiguredCard`, `ConfiguredDetail`, `ConfiguredLog`** (root) and **`defineChildren`, `defineCard`, `defineDetail`, `defineSide`, `tableSection`** (`/unstable`) — views as configuration for the list-detail kit. The card in the rail, the centre panel and the right-hand log are drawn from plain-data configs over `StatusCard`, `EditableTitle`, `SectionTable`, `HotkeyButton` and `LogLineList`; `defineChildren` is the pure progression of an item's ordered children (focus, progress, kind, activity time, complete-and-activate-next, optional reopen) and `pickBucket` (app-supplied buckets; `bucketOf` is its deprecated alias, since the root already exports a CensusView `bucketOf`). No app nouns.
- **`ListDetailThreePanel` `rightWidth`** (`"narrow"` default, `"wide"`) — the right panel's width as configuration on the one list-and-detail variant. `wide` is the log column (`clamp(320px, 28vw, 440px)`, panel padding dropped, stacked asides uncapped); the default is unchanged (240, capped). Deprecates the content-named `ListDetailLogThreePanel` (same geometry, still exported). Peter's call, 2026-10-19: width is configuration, not a call-site-free variant per content type.
- **`LogLineList` `instantOf` / `timeFormat` / `locale`** — the list formats the time column from an instant (ISO string, epoch ms or Date): `time` (time of day, the narrow-safe default), `date-time` or `date`; the column width follows the format. `timeOf` (preformatted text) is now optional and wins when given.
- **`ListDetailLogThreePanel`** — sixth curried `ThreePanelLayout` variant: left 320, right `clamp(320px, 28vw, 440px)` (new `THREE_PANEL_ASIDE_WIDTH.logContext`) with the right panel flush and stacked asides uncapped. For a list-and-detail page whose right panel is a time + text table.
- **`BaseTable` / `SectionTable` `selectedId` + `onSelect` (+ `rowId`)** — a selected row (`aria-selected`, accent bar), distinct from the hover `highlighted`. `BaseTableProps` no longer extends the DOM `onSelect` event handler.
- **`GroupedSelector`, `LogLineList`, `LocalizationSettings`, `SharingSettings`** (root, SSR-safe) — `GroupedSelector` (renders `kit.grouped()`: titled groups with count chips, controlled collapse, selection mark kept in view as j/k move), `LogLineList` (fixed time column + truncating text, empty state), `LocalizationSettings` and `SharingSettings` (generic settings tab bodies over a stub model, `localizationState()` / `sharingState()`), and `groups.title` on `defineListDetail` (each `Group` now carries `title`).

## 0.229.0 — 2026-10-19

### Added

- **`ProgressFlags`** (Composite, Depth 3, zero CSS) — one topic's progress as a step timeline: the dashed estimate, the solid actual, the area between them coloured by verdict against a tolerance, and a flag per step along the top with a drop line to its point. No factory: every prop is data. Call sites pass a title, a `ProgressTrace`, an optional `asOf` cut, and hover/select as 1-based step numbers. `progressReceiptRows(trace)` gives a receipts table beside it rows that carry the same step numbers; `observeProgressFlags(trace)` prints the picture as text. Promoted from the `progress-flags` workshop bench.

## 0.228.0 — 2026-10-17

### Added

- **`FluidListDetailThreePanel`** — fifth curried `ThreePanelLayout` variant: left list `clamp(240px, 22vw, 360px)`, right context `clamp(180px, 15vw, 260px)` (new `THREE_PANEL_ASIDE_WIDTH.fluidList` / `.fluidContext` tokens), and stacked asides uncapped at phone width (`asideMaxHeight: "none"`). Replaces the Taskmaster touchstone's app-level clamp layout.

## 0.227.0 — 2026-10-17

### Added

- **`TreeTable` `selection.disabledReason`** — `(leafId) => string | undefined`. A hover on a locked leaf's checkbox shows the reason in a `Tooltip`, and the box carries it as `aria-description`.

## 0.226.0 — 2026-10-17

### Added

- **`Shape` `"cross"`** — a filled × for `ShapeGlyph`, `PinMarkers` and every slot that takes a `Descriptor`. At size 12 it matches a radius-6 point: "nothing here" on a track.
- **`TreeTable` `highlighted`** — lights rows from outside, over the original row, as BaseTable's.
- **`TreeTable` `selection.disabled`** — a set of leaf ids whose checkbox is locked. A parent's click changes only its unlocked leaves; a parent whose leaves are all locked is locked too.

## 0.225.0 — 2026-10-16

### Added

- **`PopoverMenu` takes `triggerLabel`.** Optional string applied as the trigger button's `aria-label`, for an avatar or icon trigger. `RightPopoverMenu` forwards it, and `UserMenu` now passes "Account menu for <name>". Without the prop the trigger is unchanged.
- **`Bucket.count` and `GroupNode.count`** — an optional number the header chip shows instead of the loaded-item count, printed with the viewer's locale grouping ("2,594" in en-US). Display only: collapse, chevron, body and sizing still read the loaded items. `CountChip` gains optional `grouped` and `locale` props. Without `count` nothing changes.
- **`StampedRow` and `PinnedStampedRow` take `timeZone`.** An IANA name forwarded to `formatStampTime`, so 08:14Z prints 08:14 with "UTC". Default stays the host zone.
- **`SearchInput`** — a Depth 2 composite: a 32px search box with the search glyph at the left and a clear cross that shows while there is text. Controlled by `value`; `onClear` empties it and keeps focus in the box. Built on the new Depth 1 `SearchField`, which takes both glyphs as slots.

- **`ClampedText`** — a Depth 1 primitive: body text whose height follows its content between 1 and 6 lines, then scrolls inside. Line counts ride CSS variables read in `lh` units. `createClampedText({ lines })` makes another range; pure `clampLines` cleans one.

- **`StampedRow`** and **`PinnedStampedRow`** — a Depth 2 composite: one timestamped line with a 16px glyph, a label that takes the width and ellipsizes, and a mono `HH:mm` at the right. `kind` (`done`, `active`, `note`, `started`, `completed`) picks the glyph, or pass `icon`. `StampedRow` is the 22px list line, `PinnedStampedRow` the 40px bar. Pure `stampGlyph` and `formatStampTime` carry the logic. Adds the Layout variants `CompactLineRow` and `BarLineRow`.

- **`PinnedFillColumn`** — a Depth 2 composite: a column that fills its parent with an optional pinned `header`, a middle that takes the leftover height and scrolls, and an optional pinned `footer`. Each bar rests on the 1px theme divider. Adds the Layout variants `PinnedHeaderBox` and `PinnedFooterBox`.

- **`GapBox`** — a Depth 2 composite: the canon placeholder for a missing component. A titled `InfoSurface` holding the JSON of `kind`, `nearest` and the intended `props`. Pure `gapBoxJson` builds the body.

- **`FillTextArea`** — a Depth 1 atomic: a themed textarea that takes all the height its flex-column parent has left, with no drag handle. The fill-the-parent sibling of `ThemedTextarea`, which is unchanged.

- **`CollapsiblePanel` can be controlled.** New optional `open` and `onToggle` props: pass `open` and the caller owns the state, so a hotkey can fold the panel. `onToggle(nextOpen)` reports every press, controlled or not. With neither prop it behaves as before.

- **`StatusChipDisplay`** — a Depth 1 atomic: the read-only sibling of `StatusChip`. The same fixed-width pill with a plain label and nothing to press: no button, caret, menu or hover underline. Pure `statusChipWidthCh` is exported so the two share one width rule. `StatusChip` is unchanged.

- **`dateTimeCol` passes `timeZone` through and takes `precision`.** The column helper swallowed the `timeZone` that `DateTimeCell` already supports. It now forwards it, and a new `precision: "minute"` drops the seconds. `dateTimeColWith` can bake both. With neither option the output is unchanged.

- **`useHotkeys` and `createHotkeyScope`** — hooks: one capture-phase window listener dispatches a table of `{ action, keys, scope }` rows to a record of handlers. It ignores editable targets, lets a `"modal"` scope block every lower scope, and reads chords like `"g t"`. The decisions live in the pure `dispatchHotkey`, which takes the clock as a number, and `traceHotkeys` prints a key sequence as a table with no DOM. `HotkeyEntry` and `HotkeyScope` are the table's types. `HotkeyButton` is unchanged.

- **`StepTimeline`** — a Composite (Depth 3): a cumulative count over a day as one band that steps up at each completion, with a numbered flag and rule per event. It is a collapsible `ChartFrame` around a `StackedTimelineChart` with a linear crossing, UTC hour ticks and whole-count y labels; the flags are LevelsTimeline's, through `MutationFlags`. Selection and collapse are controlled. `createStepTimeline({ height })` bakes another height; the `StepTimeline` variant is 200px. Also exported: `hourTicks`, `stepYDomain`, `STEP_TIMELINE_HEIGHT`. Exported types: `StepTimelineProps`, `StepTimelineDataProps`, `StepTimelineOverrides`, `StepTimelinePoint`, `StepTimelineMarker`.

- **`AppBar`** — a Composite (Depth 3): the page-top bar in header layout A. A 160px logo box, the nav centred in the remaining space and folding into a kebab when it runs out, then the status and a `UserMenu`. Below 480px the status moves into the user menu's header. Navigation is controlled (`nav.activeId`, `nav.onSelect`). Also exported: `appBarNavItems`, `APP_BAR_LOGO_WIDTH`, `APP_BAR_FOLD_QUERY`. Exported types: `AppBarProps`, `AppBarNav`, `AppBarNavItem`.

- **`OverflowNav` `justify`** — an Override, `"center"` or unset. It centres the items inside the nav's own box, which still fills its container, so a centred nav can still fold. Curried as **`CenteredOverflowNav`**. Unset, nothing changes.

- **`UserMenu`** — a Composite (Depth 2): an avatar that opens a right-aligned account menu. The header line is the email or "Not signed in", the caller's items follow, and the last item is Sign in or Sign out depending on whether `user` is set. An optional `status` line sits under the email. Also exported: `userInitials`, `userMenuItems`, `USER_MENU_SIGN_IN`, `USER_MENU_SIGN_OUT`. Exported types: `UserMenuProps`, `UserMenuUser`.

- **`EndClusterRow`** — a curried `Row`: a cluster packed to the end of its box, centred on the cross axis, 4px gap, and never wrapping. `EndWrapRow` wraps at phone width, which pushes a header's status chip above its avatar.

- **`ThreeSlotRow`** — a Composite (Depth 2): start, centre and end slots on one line, as the grid tracks `auto minmax(0, 1fr) auto`. The centre is centred in the space the other two leave, and its track can shrink to 0 so an `OverflowNav` in it can fold. `createThreeSlotRow({ startWidth })` fixes the start track (`"160px"` for a logo box). Also exported: `threeSlotColumns`. Exported types: `ThreeSlotRowProps`, `ThreeSlotRowDataProps`, `ThreeSlotRowOverrides`.

- **Column helpers size to the data.** `dateTimeCol`, `dateCol`, `intCol`, `floatCol`, `textCol` and the new `statusCol` take `data` (the rows) or `values` and set the column width to the longest *rendered* value in `ch`, floored at the header, plus cell padding. `dateTimeCol` takes `precision: "minute"` (`YYYY-MM-DD HH:mm`) and both date helpers size from their pattern with no sample, so a date never wraps. Every helper now sets `sortValue` to the raw field (a `sortable` helper column used to sort its JSX) and passes `group`, `ellipsis`, `contained` and `align` through. `columnCh` / `widthForValues` export the sizing rule. Pure formatters `formatDateValue`, `formatIntValue`, `formatFloatValue` and the pattern constants are exported from the cell modules.
- **Health metric `bareAccessorColumns`** fails on a `TableColumn` literal with a string `accessor` and no renderer under `dev/` or `src/`; `BaseTable` warns once per column in dev mode when a bare-accessor cell paints an ISO date/time.

- **`--sui-dense-*` density tokens (optional theme group).** Every density rule in `BucketQueue`, `GroupedBucketQueue`, `ActionList`, `ActionListItem`, `SortableList`, `CollapsiblePanel`, `ThreePanelLayout`, `Modal`, the tables, `Panel`, `Surface`, `Section` and `List` now reads `var(--sui-dense-<x>, <legacy px>)`. A theme that declares none of them renders exactly as before. Full table, with each fallback and the rules it moves, in `src/themes/README.md`.
- **`BucketQueue` reads its gap and bucket borders from the live DOM.** The water-fill used to mirror `gap: 8px` and the 2px bucket border as JS constants, so any theme that moved them left a `fill` queue short by `gap × (n − 1)` px. `measurement.ts` now reads the root's computed `row-gap` (plus a non-first bucket's `margin-top`, so a shared divider's −1px counts) and a bucket's top + bottom border widths; the constants stay as pre-measure fallbacks.

### Changed

- **`ThreePanelLayout` stacks with one 16px gutter.** At 900px and below the side panels stack above and below the centre. Their 8px padding and the centre's 16px used to add up to a 24px band (25px measured) with the aside text 8px in from the edge while the centre's sat 16px in. The stacked asides now take the centre's 16px sides, and the left aside gives up its bottom padding and the right its top, so the centre's own 16px is the whole gutter on both sides. CSS only, no API change. Side by side is unchanged.

- **Int and float cells are `white-space: nowrap`**, like the date cells. A number never breaks onto two lines.
- **Every gallery table uses a column helper or an explicit renderer** — 57 bare-accessor columns across 10 showcases converted; the FTIR/SCR grouped-header demo's Hour column is a minute-precision `dateTimeCol` sized to its data.

- **`default` and `hud` are dense.** Both themes declare the dense values (Peter, 2026-10-15: "make the default theme more dense"): buckets sit flush with top/bottom borders and one shared 1px divider, no gap between buckets or list rows, item radius 0, 28px `min-height` group headers, 4px/12px row padding, a 4px selected bar, 12px panel padding, flush `ThreePanelLayout` asides, a 32px top bar, compact table cells (6/12, head 8/12) and tighter `Modal` padding (10/16, body 16, footer gap 8). `bronze`, `bronze-dark`, `stax` and `colorblind` declare nothing and keep the legacy spacing. Measured in hud at 1280: BucketQueue header 31.5 → 28, row 31 → 27, bucket 96 → 84; ActionListItem 41 → 32; table cell 47 → 29, head cell 37.5 → 29.5; Modal header 66 → 54. Consumers see the change on their next bump; `jtf` links the shared checkout and sees it on rebuild. The flush aside padding is the one most likely to expose side-panel content that relied on the 8px inset.
- **`BucketQueue` / `GroupedBucketQueue` headers show the count as a `CountChip`** (pill at the right end), in every theme. It keeps the `bucket-queue__count` class, so the collapsed-bucket arrival motion and consumers' selectors still find it. The header aligns its items on the centre line.
- **`BucketQueue` / `GroupedBucketQueue` headers carry no leading dot; the tone is on the `CountChip`; rows indent past the label** (Peter, 2026-10-16: the dot "inverts my indentation expectation"). The label is the first thing in the header in every theme; a collapsible bucket's chevron follows it and is neutral. The chip takes the bucket tone as a 1px outline plus an 8% wash (`.bucket-queue__count--<tone>`), numerals in the chip's own text colour; `stax` outlines the accent chip in `--sui-accent-dim`. Rows and the empty strip start `--sui-row-indent` (4px) right of the header padding, dense and legacy, compact included. `GroupedBucketQueue`'s per-depth step is 8px (was 16). New stylesheet contracts: `BucketQueue.indent.test.ts` (row text >= 2px right of the label in hud, default and a token-less theme, at every depth) and `BucketQueue.tone.test.ts` (outline >= 3:1 and text contrast over the wash, every theme). The `bucket-queue__dot*` and `bucket-queue__chevron--<tone>` classes are gone.
- **`ActionListItem` selected state is a left accent bar** (width `--sui-dense-select-bar`, legacy 2px), not an accent border plus a 12% wash, matching `BucketQueue`'s selected row. Hover still owns the border colour; the hover-only-opacity geometry invariant holds. In dense themes the row's border is a flush bottom divider.

## 0.224.0 — 2026-10-16

### Added

- **`XSpan`** — a Chart slot that shades an x-range across the full plot height, under the series, with no pointer events. It takes a `tone` wash or any SVG `paint` (a `HatchPattern` for a hatch) and an optional top-centre `label`.
- **`TickSeries`** — a Chart slot that draws a short vertical tick at each point (`length` 20 px, `strokeWidth` 2.5). Put a `PointCaptions side="below"` beside it for a caption under each tick.
- **`TreeTable` `onRowHover`** — reports the original row under the pointer, anywhere in the row, and `null` when the pointer leaves the body. It passes BaseTable's `onRowHover` through.
- **`StatusCard` `children`** — a drawing in the detail area, under the description and above `actions`, at full card width. Before, `children` rendered at the very end of the card, after the meta row. No caller passed any.
- **`GapBracket` `tickAlign`** (`"inward"` default | `"center"`). `"center"` centres each end tick on the stem, so the bracket draws a min–max whisker with caps.
- **`SuccessTag`** — a 10px bold uppercase tag in the success tone, for "Recommended" beside an answer.

### Fixed

- **Chart `<title>` tooltips no longer become the page title.** `Chart`'s `title`, and `PointSeries`, `SlotTrack` and `TickSeries` `title`, drew an HTML `<title>`, because Solid compiles a `<title>` behind a `Show` as an HTML element. Chrome then showed a mark's tooltip as the tab title. Each `<title>` is now in its mark's own template, so it is an SVG `<title>`, with empty text when there is no title.
- **A collapsible `FillChartFrame` slides its chart like the stated-height `ChartFrame`.** In a parent that eases between a px height and `auto`, the chart vanished at once and the empty frame rolled up. A fill frame is now as tall as its content while it moves, and fills its parent again when the open ends. `HeightReveal` records the open height while it is open, so the close holds the chart even when the layout already shrank.

## 0.223.0 — 2026-10-16

### Added

- **`StandardThreePanel`**, **`ListDetailThreePanel`**, **`InspectorThreePanel`**, **`SplitThreePanel`** — named curried variants of `ThreePanelLayout` with aside widths baked from the new `THREE_PANEL_ASIDE_WIDTH` tokens and full height. A size change to a variant is a new named variant or a global change to it, never a call-site prop.

### Deprecated

- **`ThreePanelLayout`** at the package root — use a named variant, or `createThreePanelLayout` for an app-level one. Still works; removed in a later release.

## 0.222.0 — 2026-10-16

### Added

- **`CompactBucketQueue`** and **`BucketQueue` `density`** (`"comfortable"` | `"compact"`). Compact sets 11px headers, 20px rows, 12px text and a 4px gap between buckets, for a narrow side pane. Rows must share one height: use `SmallStatusLight` for a status, not a badge.
- **`CompactLabel`** — a 12px label (weight 500, 16px line) for a row name in a dense list.

### Fixed

- **`BucketQueue` measures each bucket's own header.** It measured bucket 0's header and used that height for every bucket. In a narrow pane a long label wraps onto more lines, so its bucket was too short and its rows scrolled, and a one-line header got a blank strip under it. `naturalHeights` takes an optional `headHeights`.
- **`HeightReveal` (and so `ChartFrame`'s body) is never wider than its parent.** Its grid had an `auto` column, so a wide child (a chart's `<svg width>`) grew the column past the frame, and the chart drew outside the frame, over the next panel. The column is now `minmax(0, 1fr)` and the inner box has `min-width: 0`, so the inner box clips wide content.

## 0.221.0 — 2026-10-15

### Added

- **`Icon` `flipped`** — turns the glyph 180°. A change animates over 200ms (none under reduced motion), so a chevron turns instead of swapping glyphs. Omit it and the icon gets no transition.

### Changed

- **`HeightReveal` holds its content at the open height while it moves.** The box clips the content like a curtain. Before, a child that fills its box (ChartFrame's chart) redrew shorter on every frame and squashed to nothing. The close measures the open height and the next open reuses it; a first open does not hold. The content now sits in a `.sui-height-reveal__content` box.
- **`ChartFrame`'s collapse chevron turns smoothly.** It is now one `chevron-up` that turns 180° when the frame collapses, not a swap to `chevron-down`. The labels and `aria-expanded` do not change.

### Fixed

- **`BaseTable` / `TreeTable`: a right- or center-aligned column now aligns its header too.** The header cell's content is a flex row, so the cell's `text-align` did not move the label or the sort mark. The `th` now carries `hud-table__header-cell--align-right` or `--align-center`, which justifies them.

### Removed

- **`SectionedList`**, **`CompactSectionedList`** and **`createSectionedList`**, with their types (`SectionedListDataProps`, `SectionedListSection`, `SectionedListItem`, `SectionedListStatus`, `SectionedListStatusTone`). 0.220.0 added them, and no consumer adopted them. The owner chose to keep `BucketQueue` for the side pane instead.

## 0.220.0 — 2026-10-15

### Added

- **`SectionedList`** / **`CompactSectionedList`** — a Primitive (Depth 1): a dense list in sections for a narrow side pane. Each section has a full-width title bar (uppercase caption, count at the right end) and one-line rows: a clipped name and an optional status. A section may collapse, with its chevron at the right end of the bar; `defaultOpen` sets its start state, and `open` controls it. A status is a shape per tone (success circle, warning diamond, neutral dash) plus its word; `CompactSectionedList` drops the word. Muted rows hide their status. Titles are headings; the list is one tab stop, and the arrow keys, Home and End move between rows. Factory `createSectionedList`. Exported types: `SectionedListDataProps`, `SectionedListSection`, `SectionedListItem`, `SectionedListStatus`, `SectionedListStatusTone`.

- **`MetricCard` `size`** — `"md" | "lg"`, default `md`. `lg` sets the value at 2.5rem (from 1.5rem) and its units at 1.25rem, for a page's headline figure. The label and the card chrome do not change. Exported type: `MetricCardSize`.

- **`HeightReveal`** — a Primitive (Depth 1): slides its content open and shut vertically (a `0fr ↔ 1fr` grid row and a fade, 180ms), and unmounts the content when the close ends. Instant under `prefers-reduced-motion`.

- **`Stack` `sizeMotion`** — an Override: the stack's height, flex-grow and flex-basis ease in 180ms, to and from `auto` where the browser supports `interpolate-size`.

- **`createSubmitAction`** and **`Button` `onAction` / `once` / `action`** — a click that sends work. The button shows its spinner and stays disabled while the work runs, and it ignores a second click. With `once`, it stays disabled after one sent run; work that returns `false` leaves it armed. The action waits one paint before it calls the work, so the spinner shows before synchronous work blocks the page. Share one `createSubmitAction` between a button and a keyboard shortcut.

- **`BaseTable`**, **`TreeTable`** — `flush` drops the frame's corner cutouts and side borders, so a table that fills a panel runs its lines to the panel's edges.

- **`ThreePanelLayout`** — `rightPanelFlush` drops the right panel's inner padding, so its content (a table's row lines) runs to the panel's edges. The content sets its own inset.

### Changed

- **`ChartFrame` collapse** and **`BuilderBoard` `panelACollapsed`** now animate. The chart slides shut and open, the frame eases to its header's height, and BuilderBoard's panels below ease into place. A browser without `interpolate-size` (Firefox and Safari today) still slides the chart, but the frame and panels change size at once.

### Fixed

- **`List`** — a compact list keeps an interactive row's 12px inline padding. The compact rule set it to 0, so the row's -12px bleed put its text flush with the list's outer edge.

## 0.219.0 — 2026-10-14

### Added

- **`TreeTable`** — a Composite (Depth 2): a table whose parent rows expand to show the rows they are made of. The caller passes the tree and the open ids; the first column draws NestedList's indent rail and a disclosure chevron. Parent rows show their own aggregate values. Optional checkboxes hold leaf ids, and a parent checks every leaf under it. A header click sorts siblings within each parent.

- **`IndentRail`** — a Layout Primitive (Depth 1): NestedList's indent and guide rail around arbitrary content, with no list semantics. It shares NestedList's stylesheet.

- **`DisclosureButton`** and **`ReservedDisclosureButton`** — curried Buttons: a ghost button with no padding, exactly as wide as its chevron, and its hidden twin that keeps the box on a row with nothing to disclose.

- **`BaseTable` controlled sort** — `sort` and `onSortChange`. With `onSortChange` set, the caller owns the sort and the row order, and BaseTable only draws the header state. The sorted header now carries `aria-sort`. Exported type: `TableSort`.

- **`ChartFrame` collapse** — `collapsible`, plus `collapsed` and `onCollapsedChange` (controlled, or owned when `collapsed` is omitted). A chevron sits after fullscreen and before the y-axis control, so the hamburger stays the rightmost button. Collapsed, the frame keeps its header and does not render its body. Entering fullscreen expands it.

- **`BuilderBoard` `panelACollapsed`** — panel A takes only its content's height, and the panels below move up. Pass the `collapsed` state of A's `ChartFrame`. The default is unchanged.

- **`ModeSplitButton` `menuIcon`** and **`PopoverMenu` `caretIcon`** — the menu trigger's glyph. The default stays the ▾.

### Changed

- **`ChartFrame`** — the y-axis mode menu's trigger is a hamburger, not a ▾, so the chevron means only expand and collapse. Its accessible name stays "Y-axis mode".

## 0.218.0 — 2026-10-13

### Added

- **`SlotTrack`** — a Chart slot (Depth 1): one lozenge per expected slot on a stated y, as wide as the slot's window, in one of three data states (`filled`, `partial`, `empty`), with an optional count above. `SlotTrackSwatch` is its legend mark. For a payment schedule against what landed.

- **`PointCaptions`** — a Chart slot (Depth 1): a short word pinned a stated distance above or below its point. `ChartLabels` finds a seat; this one has one.

- **`OutOfRangeMarkers`** — a Chart slot (Depth 1): the peak past the plot top and the trough past the plot bottom, each a chevron and a value. The pure core `outOfRange` moves from `CashflowScrubChart` to `Chart` and is exported.

### Changed

- **`LineSeries` draws a stair.** `curve="step"` holds each y until the next x and turns there. The default is unchanged.

## 0.217.0 — 2026-10-13

### Added

- **`GapBracket`** — a Chart slot (Depth 1): a vertical dimension bracket between two y values, standing past the plot's right edge by default, with a caption at its midpoint. Core `buildGapBracket` is pure. For "this far apart" where `ReferenceLine` says "this value".

### Changed

- **`BalanceReviewChart` says how far the month landed from the forecast.** `endLabels.gap` draws a `GapBracket` between the two lines' ends and its caption in the gutter, placed by the label ladder beside the end captions so the three never collide.

- **`ChartLabels` keeps body captions off the lines.** `polylines` hands the drawn series to the ladder, so a caption that would cross a line moves to the gutter instead of sitting on the ink. `rightInset` moves gutter text past a mark that stands in the gutter. `gutterWidth` tells the ladder how wide a gutter the host's margin already holds, so a caption that cannot sit beside its point moves into it instead of dropping. In the gutter, a caption that STATED `"right"` packs before one that fell there from the body rung, so a line's end caption keeps the row at the end. All optional; a caller that passes neither draws the same pixels as before.

- **Chart captions wear a halo.** `.sui-chart__label` and `.sui-chart__ref-label` paint a stroke in the chart's surface colour under the text (`--sui-chart-surface`, falling back to `--sui-bg-primary`), so a caption on a grid line, a rule or a series stays readable.

## 0.216.0 — 2026-10-09

### Added

- **`BalanceReviewChart`** — a composite (Depth 2) for the month as it happened against the forecast made when it began: the actual balance solid, the frozen forecast dashed from the day it was made, the cash floor as the chart's bottom, dots and captions on the largest variance days through the label ladder, each line's end captioned in the right gutter, and `VarianceStrip` under the plot with one crosshair spanning both. The caller states every word and format.

- **`VarianceStrip`** — a Chart slot (Depth 1): one bar per day of variance against a forecast, up is better, with the kind as a mark rather than a hue (revenue filled, costs hatched, other muted). `placement="below"` draws it in the chart's bottom margin under the plot; `placement="plot"` spans the plot. Pure geometry in `varianceStripGeometry`.

- **`VarianceStripChart`** — the strip on its own (Depth 2): a Chart that is nothing but the bars, the x axis, the ± extent and a tooltip.

- **`SplitCard`** — a `Surface` variant that lays a body and an aside side by side, centred, with a large gap: a scenario's words beside its sparkline.

### Changed

- **`Legend` items can draw a LINE swatch.** `line: true` draws the swatch as a line in the item's `color`; `line: { dash }` carries the series' `stroke-dasharray`, so a dashed line reads as dashed in its legend. A `swatch` element still takes precedence.

- **`Sparkline` draws the levels a line is read against.** `floor` and `goal` draw dotted rules across the strip and fold into the scale, so a rule is always on the rect; `endDot` marks the last value in the line's colour. Line mode only; `floorColor` and `goalColor` default to the danger and success tokens.

## 0.215.0 — 2026-10-08

### Fixed

- **`ThemedNumberInput` (and so `CurrencyInput` and every curried number or money field) keeps the text the user types while it has focus.** A controlled caller (`onChange` writes the state that `value` reads) made the field write the formatted amount back after each key, with the caret after the cents. From a blank field, typing `850000` showed `$500008.00`. While focused, the field now holds the caller's value from the moment of focus. At blur it shows the caller's current value, formatted. A caller value that changes while the field has focus shows at blur. A clear while focused still reports `onChange(undefined)` and the field stays blank. No API change. Consumers can remove a focus-hold wrapper (thorcasting-ui `HeldCurrencyInput`).

## 0.214.0 — 2026-10-08

### Added

- **`ContentAutoGrowChartFrame`** — the content-height twin of `FillAutoGrowChartFrame`: a frame as tall as its chart whose y-axis only ever auto-grows, with one fit button.

## 0.213.0 — 2026-10-08

### Added

- **`Legend` items accept `swatch?: JSX.Element`** — a mark drawn in place of the colour box, for what a flat `background-color` cannot show (a hatch, an outline, a dash). `LegendItem.color` is now optional (ignored when `swatch` is given). The showcase folds a four-mark pattern legend in a controlled `Section`; the app stores the collapsed preference.
- **`DatePicker` and `SegmentedInput` gain `label?: string`** — a caption above the control, styled like `NameInput`'s. On `DatePicker` it is a real `<label>` tied to the native input; on `SegmentedInput` it names the radiogroup (and the compact stepper) through `aria-labelledby`. Omitted, nothing changes.
- **`TargetBarChart`** — per period, N series side by side, each a stack of marks (invoiced, Confirmed, Planned, missing, above) inside a hollow projection outline, with a `ValueHandle` grip on the outline (drag, keys, double-click), a NOW rule and a delayed breakdown tooltip (Depth 2, zero CSS). Headless rows: `targetBarRows`.

## 0.212.0 — 2026-10-08

### Added

- **`SignedAreaChart`** — a running total filled against zero (Depth 2, zero CSS): green above, red below, split exactly at each zero crossing, solid before NOW and translucent with a dashed outline after. Pure geometry exported: `signedAreaParts`, `traceSigned`, `signedExtent`.
- **`FillAutoGrowChartFrame`** and the `ChartFrame` Override **`yAxisStrategy: "auto-grow-only"`** — one fit button in place of the y-axis mode split, for a chart whose axis only ever auto-grows. Existing frames (`"split"`, the default) are unchanged.
- **`ChartTooltip` `openDelay`** (ms, default 0) — the tooltip opens only after the pointer has rested on the plot that long, then follows it from point to point with no further delay, and closes the moment the pointer leaves. Omitted, every chart behaves exactly as before.

### Fixed

- **`ChartTooltip` lands on the mark at any rendered size.** It positioned in chart (viewBox) units as CSS px, so on a chart drawn larger or smaller than its `width`/`height` (`responsive`, a fill frame) the tooltip drifted away from the hovered point. It now scales by the svg's on-screen box, and also accounts for a `title` above the svg. (Chart's own pointer-to-x mapping still reads px as chart units on a scaled svg; not changed here.)

## 0.211.0 — 2026-10-08

### Added

- **`ValueHandle`** — a Chart part (Depth 1): a draggable grip on the top edge of each datum's column. Drag it to set that datum's value (`onDragStart`, `onDrag`, `onDragEnd`, reported in data units), or double-click the column to type one in. The grip arms on hover, focus and drag: thicker, wider and ringed around its own centre line, so nothing else on the chart moves.

### Changed

- **`calloutModeFor`** (`RateGauge`) picks leaders when the natural dial fits, and takes an optional `previous` mode so the choice has hysteresis and does not flicker at the boundary.

### Fixed

- **`LineSeries`: the `stroke` prop now wins over the default accent.**
- **`AreaSeries`: the `fill` prop now wins over the default accent.**

## 0.210.0 — 2026-10-02

### Fixed

- **`CurrencyInput` with a stated `maxValue`** (and so `CurrencyInput10K` / `1M` / `100M` / `1B`, the Strips' money fields) no longer spreads a row apart. Its wrapper flex-grew across the whole row while the field inside stopped at its max width, so the spare width landed between sibling fields (1052px between the amount and its Per toggle in a 1400px row). The wrapper now carries the field's own cap, so the gap between fields stays the row's gap (4px in a `ChipCluster`) and the spare width goes to the right of the group. No API change.

## 0.209.0 — 2026-10-02

### Added

- **`HourlyWageAmountStrip` and `PayrollTaxStrip`** — two payroll strips (Depth 2, zero CSS). `HourlyWageAmountStrip` edits an `HourlyWageValue` (rate per hour and hours a week) and shows the estimated annual (rate × hours × 52) and the paycheck for the chosen pay cadence (half-even). `PayrollTaxStrip` is read-only: it shows a derived `PayrollTaxValue` (rate, payroll base, tax per paycheck and per year). Pure rules exported: `hourlyAnnualCents`, `hourlyPaycheckCents`, `setHourlyAnnualCents` (scales hours, keeps the rate), `derivePayrollTax`, `rateText`. Factories `createHourlyWageAmountStrip`, `createPayrollTaxStrip`.

## 0.208.0 — 2026-10-02

### Added

- **`GrowthStrip`** — a Strips Composite (Depth 2, zero CSS) for how units change each period: none, + units per period, or % per period, with an optional churn % and an optional ceiling. Edits an engine-neutral `GrowthValue`; pure tested rules in `growth.ts` (`setGrowthChurn` keeps churn 0..100, `setGrowthCeiling` keeps the ceiling at least the starting units, `nextUnits` / `projectUnits` print units per period). Curried `GrowthStrip`, `SimpleGrowthStrip` and `UnitsGrowthStrip`; factory `createGrowthStrip` (`churn`, `ceiling`, `kinds`). `AmountStrip` gains an additive `perPeriod?: boolean` override and `unit: "units"`, with the variants `SeatsPriceAmountStrip` and `UnitsAmountStrip`; its units value keeps `perPeriod`, so existing callers are unchanged.

## 0.207.0 — 2026-10-01

### Added

- **Strips** — four Composites (Depth 2, zero CSS) that larger forms piece together: `LabelStrip` (a name), `AmountStrip` (single, per payment or per year, with the derived payment; a range of min / typical / max; or units × price with units added each period), `CadenceStrip` (annual, quarterly, monthly, semi-monthly, bi-weekly, weekly, daily, once; each carries only its anchor, shown as a compact value that opens its selector in a popover; `allowed` narrows the shapes), and `WindowStrip` ("[start] to [end]"; an open side reads "beginning of time" / "end of time"). Each edits an engine-neutral value (`AmountValue`, `CadenceValue`, `WindowValue`: integer cents, ISO dates) and the rules live in pure exported functions: `setAmountRangeField` keeps `min ≤ typical ≤ max`, `setWindowStart` / `setWindowUntil` keep start ≤ end, `perPaymentCents` derives a per-year payment half-even, `normalizeCadence` keeps the day grid to 28 and offers "last" only for monthly, `offeredShapes` narrows a cadence. Curried variants: `LabelStrip`, `AmountStrip`, `SmallAmountStrip`, `LargeAmountStrip`, `SeatsAmountStrip`, `HoursAmountStrip`, `CadenceStrip`, `RecurringCadenceStrip`, `MonthlyOrAnnualCadenceStrip`, `PayCadenceStrip`, `WindowStrip`, `StartWindowStrip`, `EndWindowStrip`; factories `createLabelStrip`, `createAmountStrip`, `createCadenceStrip`, `createWindowStrip`.
- **`CompactDayOfMonthPicker`** — the 1..28 grid in 2rem cells (the default 3.5rem cells are 392px wide), baked from the picker's own `--dom-cell-size`.

### Changed

- **`CountInput100` / `CountInput10K` are the same height as every other number field** (no longer the toolbar `sm` size). Width still follows `maxValue`.

## 0.206.0 — 2026-10-01

### Added

- **Magnitude-sized number inputs** — six curried variants that bake an expected ceiling so a call site never passes `maxValue`: `CountInput100`, `CountInput10K`, `CurrencyInput10K`, `CurrencyInput1M`, `CurrencyInput100M`, `CurrencyInput1B`. One shared rule (`tightNumberWidth`) sizes them: the widest formatted text in the field's own font (a digit = 1ch, a separator 0.4) plus half a character of slack plus the stepper.
- **`ThemedNumberInput`: `maxValue?`** — the expected ceiling; sizes the field by the same rule and is the default `max`. Omitted, nothing changes.

### Changed

- **`CurrencyInput` with a stated `maxValue` is now sized by the tight rule** (about one character of room left of the widest value) instead of the generous `0.62rem` a character; a field with no `maxValue` keeps its $1B cap.

## 0.205.0 — 2026-09-30

### Fixed

- **`SpanLanes`: a drag started from `onSpanPointerDown` now works inside a `Chart`.** The Chart's <svg> captured the pointer on every pointerdown (for `DragRangeSelect`) after the span's handler ran, so every move and up went to the svg and the consumer's drag never moved. When `onSpanPointerDown` is set, the span now stops the event reaching the svg; without it nothing changes.

## 0.204.0 — 2026-09-29

### Added

- **`SvgMarks`** — Depth-1 SVG marks on a BOX CONTRACT: each draws inside the `{ x, y, width, height }` it is handed and never positions itself; colour is data. `HatchPattern` (a striped `<pattern>` for `fill="url(#id)"`), `SegmentBar` (a clipped bar of fractional segments with seams and a hover outline), `BoxRing` (an attention ring stood off a box), `GlyphBadge` (a disc with a text or path glyph), `EndLabels` (a lead and a trail label, the trail dropped when it does not fit), each with a `create*` factory where it has overrides, plus the pure geometry (`inflate`, `centerOf`, `segmentRects`, `fitEndLabels`). The folder imports nothing from the HTML components and they import nothing from it.
- **`SpanLanes`** — a Composite (Depth 2) chart slot drawing SPANS over time as bars of consecutive segments, packed into the fewest rows (`spanExtent`, `packSpans`, `spanRowCount`, `layoutSpans` are the pure core). `paint(segment, datum)` returns any SVG paint (a token or a `HatchPattern` url); `adornments` are pluggable displays handed `{ datum, box, hovered, row }`, with three stock factories: `createSpanEndLabels`, `createSpanBadge`, `createSpanRing`. Hover, click (Enter/Space) and pointer-down are reported with the datum; each span's group carries `data-span-id`. `createSpanLanes` curries `rowHeight` / `barHeight`.
- **`FormulaCaption`** — a Composite (Depth 2) one-line caption that shows its work (`× $125 = $1,000`), built from Text atoms, with `createFormulaCaption` and the pure `formulaText`. The stock display for `GroupedMutationSliders`' new axis `caption`.
- **`ModeSplitButton`** — a Composite (Depth 2) split button over a mode: the face shows the current mode's icon and does its action (disabled with a reason when it has none), the ▾ picks the mode. Generic `modes: ModeInfo<M>[]`, `mode`, `onModeChange`, `onPress`, `menuLabel`; `modeInfo` helper. Extracted from `ChartFrame`'s private y-axis composition.
- **`GroupedMutationSliders`: `axes[i].caption`** (a display component handed `{ value, prior, entityId, measure }`, drawn under the measure's readouts, its line reserved in every column) and **`showNames`** (default `true`; `false` hides the entity name on a one-entity detail row).
- **`ChartFrame`: `height: "content"`** — the body takes its child's height — and the **`ContentChartFrame`** variant.
- **`createRangeDialog`** — the general name for `createYAxisLockDialog` (a min/max editor), with `RangeDialogLabels` / `RangeDialogOverrides` / `RangeDialogDataProps` / `RangeField` type aliases. The old names stay.
- **`BaseTable` (and every table over it): `highlighted?: (row, i) => boolean`** — rows lit as if hovered, driven from outside; the other half of an `onRowHover` cross-highlight.
- **`LeftTruthToggle`** — `TruthToggle` with its label before the switch.
- **`DoingBadge`** and **`TodoBadge`** — workflow-named `StatusBadge` variants (info and compliant tones), beside the existing `PendingBadge`.
- **`Icon`: `lock-open`** — the unlocked padlock, beside `lock`.

### Changed

- **`ChartFrame`'s y-axis mode control now composes `ModeSplitButton`.** Same buttons, labels and behaviour; `ChartYAxisModeInfo` is now `ModeInfo<ChartYAxisMode>`.

### Removed

- **Workshop benches `builder-board`, `license-board` and `solar-sankey`** (dev gallery only; nothing published changes). Hourly Board stays as the one board bench, since it runs on the shared `board-kit` config, and `BuilderBoard` stays in the library.

## 0.203.0 — 2026-09-28

### Changed

- COMPONENTS.md: the 17 chart parts documented.
- **`npm run find` now ranks depth-descending among comparably-relevant matches**, and `scripts/catalog.mjs`'s variant/factory summary synthesis now resolves an ambiguous same-named base bullet by FAMILY (the folder a factory lives in) before falling back to name, fixing a case where one family's bullet could leak into an unrelated same-named base's synthesized summary.
- **`COMPONENTS.md`: documented the 45 components across Tables (cell renderers, `FieldTable`, `FilterableTable`, `TableQuickFilter`), App shell & stacking (`AppShell`, `AppMain`, `AppNavLink`, `Sidebar`, `SidebarPanel`, `AutoStackRow`/`Item`, `ProportionalStack`/`Item`), Scenario markers (`BaselineDot`, `ScenarioDot`, `ScenarioGlyph`, `CountChip`), Pivot grids (`PivotGrid`, `LinkPivotGrid`, `HeatPivotGrid`), and Singletons (`StatusCard`, `EllipsisText`, `DatePicker`, `GhostRow`, `HotkeyButton`, `NameInput`, `AsyncProgress`, `SectionLabel`, `StickyGroupHeader`, `EpisodeCard`, `EpisodeSelection`, `StaticSplitLayout`, `SwimlaneChartStatic`, `ToastList`, `ToastRegion`) that previously showed `catalogSummaryGaps: null`. Every bullet ends by naming the largest (highest-depth) existing component to reach for first, per Peter's 2026-09-27/28 ruling. `catalogSummaryGaps` 62 → 17, `undocumentedExports` 143 → 124 (baseline updated). Also fixed the strict `(Depth N)` header format on the Table cell-renderer modules and `FieldTable`/`FilterableTable`/`TableQuickFilter` so `npm run catalog` resolves their depth (previously loose-matched only, so `missingDepthHeaders` passed but the catalog read `depth: null`).
- **`PivotGrid` family**: `HeatPivotGrid`/`LinkPivotGrid` consolidation into one factory with two curried variants is queued (Peter's ruling, 2026-09-27/28) — see `docs/adherence/pivot-grid-consolidation-2026-09-28.md`. No source change in this pass.
- **`AppNavLink`**: documented the intended usage plus a per-repo consumer-bypass survey — see `docs/adherence/app-nav-link-bypass-2026-09-28.md`.
- **`scripts/catalog.mjs`: parses the "reach for `X` ... first/instead" pointer a part's bullet uses to name the composite it composes into a `preferFirst: string[]` record field, strips that clause from the text `npm run find` SCORES (it stays in the stored/printed `summary`/`useFor`), and has `rankCatalog` rank a `preferFirst` target above the part once both match a query** — fixes the defect PR #234 left as documented honest failures: `"stacked bands over time with events"` now ranks `StackedTimelineChart` above `BarSeries` (previously `BarSeries` out-scored it by quoting `StackedTimelineChart`'s own vocabulary — "stacked", "events" — inside its own pointer's parenthetical), and `"table with typed cells and a quick filter"` now ranks `FieldTable` above every typed cell renderer whose bullet reaches for it first. `npm run find` also prints each match's `→ prefer` target(s).

### Deprecated

- **`FilterableTable`** — replacement: `FieldTable` + `TableQuickFilter`, composed directly (ruled 2026-07-18). Still exported; not removed.
- **`StickyGroupHeader`** — no shipping consumer, no composite above it. Replacement: `SectionLabel` for plain section typography, or the `AppShell` sidebar group treatment for sticky-on-scroll specifically. Still exported; not removed.

## 0.202.0 — 2026-09-28

### Fixed

- **`GroupedBucketQueue`: a header or row's DOM node — and any focus on it — no longer gets destroyed by an UNRELATED change elsewhere in the tree.** `flattenGroupHeaders` returns fresh header objects on every call by design (pure, no memoization); iterating that array directly in `<For>` meant every count/collapse/item change looked like an entirely new set of rows, remounting the whole tree — collapsing a header via click/Enter unmounted the very button just pressed (dropping focus to `<body>`), and selecting a row rebuilt every other row's DOM too. Fixed by keying `<For>` on a second memo (`headerKeys`) with a custom `equals` that only fires when the SET or ORDER of keys actually changes; each node reads its current count/label/collapsed state through a reactive `headerByKey` lookup instead. Also: the component now actually fills its parent's height (`.grouped-bucket-queue` was missing `height: 100%` — the one rule `.bucket-queue` has that this component's own docs claimed but didn't implement), and the triage-advance effect now `untrack`s the controlled selection read exactly as `BucketQueue`'s does, instead of resubscribing to every selection change.

## 0.201.0 — 2026-09-28

### Added

- **`GroupedBucketQueue`** — a Composite (Depth 2) nested-header list over `BucketQueue`'s row model, for a sidebar that groups by more than one facet at once (Direction → Category → Type, region → team → owner) where `BucketQueue`'s one flat level of buckets isn't enough. A `groups: GroupNode[]` tree of any depth, each node collapsible with a rolled-up count; reuses `BucketQueue`'s selection, roving-tabindex keyboard navigation, and triage-advance directly (imports `../BucketQueue/keyboard` / `../BucketQueue/selection` by relative path — `BucketQueue`'s own public surface is untouched). See `src/components/GroupedBucketQueue/README.md`.

## 0.200.0 — 2026-09-28

### Fixed

- **`Combobox`: Enter picks the highlighted option; Create only via its own row** (thorcasting #111) — Enter used to call `onCreate` for any text that wasn't an EXACT option label, so typing "Roofing" with "Roofing Cash-in Test Group" already listed created a new group instead of picking it. The option list now carries an explicit `Create "<text>"` row (appended only when no option matches the text exactly), so Kobalte's own highlight/select machinery decides: Enter with nothing highlighted yet falls back to the first visible row (real option, if one filters in ahead of Create), an explicit arrow-to-Create-and-Enter always creates, and an exact label match never offers a Create row at all. Single and multi mode both covered; `onCreate` omitted → no Create row, unchanged behavior.
- **`DirtyComboBox`: the `[ ↺ │ + ]` split's ↺ now follows `canReset` independently of `+`'s `canCreate`** — previously the whole split (both halves) was gated on `canCreate` alone, so a caller with nothing of its own to reset (`canReset: false`) had no way to keep `+` visible without also losing `+`. Each half now has its own `SlideReveal`, with the divider between them shown only when both are visible.

## 0.199.0 — 2026-09-27

### Fixed

- **`ThemedNumberInput` (and `CurrencyInput`, which wraps it): focusing the field selects its whole text, so typing replaces it.** Before, clicking into a field showing "$0.00" and typing "550" produced "$0.00550", which rounds to one cent (thorcasting Import Coverage saved a check as -$0.01). The mouseup ending a click-to-focus is default-prevented once so the browser can't collapse the selection; later clicks place the caret as usual and a drag-select keeps its range. No API change.

## 0.198.0 — 2026-09-25

### Added

- **`GroupedMutationSliders`: `entityFrame`** — an optional frame around each entity's whole column (name and dials), e.g. `ItemTintSurface` for a light background per license config; `MutationSliders`' `itemFrame`, one level up. An Override, so it curries via `createGroupedMutationSliders({ axes, entityFrame })`. Omitted, rendering is unchanged; a borderless, padding-free frame leaves the paging arithmetic unchanged.

## 0.197.0 — 2026-09-25

### Added

- **`StackedTimelineChart`: LevelsTimeline's mutation contract** (G24), additive: `mutations` (numbered flags in the top margin, numbered in time order, a rule through the plot; the chart reserves the margin), `selectedMutationId` + `onSelectMutation` (flags become buttons: click, Enter/Space), `onMoveMutation(id, at)` (drag and ←/→ a day, clamped between neighbours and to `xDomain` via `clampMutationTime`), and `pickAt?: PickStrategy` to snap `onPick`. `events`/`selectedEvent` are deprecated in comments and keep working. The flag lane is an internal Depth-1 Chart slot (`Chart/MutationFlags`) over LevelsTimeline's geometry.

### Fixed

- **Flag drags survive a consumer re-keying the flag mid-drag** (G22), in `LevelsTimeline` and `StackedTimelineChart`: the press follows its id, else the time it last reported, else its place in time order (`rekeyPressedMutation`).

## 0.196.0 — 2026-09-25

### Added

- **`DirtyComboBox`: pending save.** `onSave` may return a promise (its type widens to `() => unknown`, so existing callers still type-check). While it is pending further saves are ignored; past `DIRTY_COMBO_SAVE_SPINNER_DELAY_MS` (200ms) the ✓ becomes a spinner labelled "Saving…" (`labels.saving`, optional) and the `↺ │ +` split (or the lone reset) slides away. Resolve → the usual collapse; reject → ✓ and the split return and the draft stays dirty.

## 0.195.0 — 2026-09-25

### Fixed

- **`EllipsisText` looped to "Maximum call stack size exceeded" as a flex item** (G23; thorcasting Coverage, prod Roofer). When the text was clipped only by a flex sibling's share, mounting the tooltip swapped the flex item for a `<button>` that hugged its content, un-clipped it, unmounted the tooltip, and so on. The measured span is now ONE stable host that is always the laid-out element (`min-width: 0`); the tooltip trigger lives inside it as a keyboard-reachable inline span (`tabindex="0"` only while clipped), so mounting it can't change the clip state. A regression test models the squeezed flex row and fails on the old component.

## 0.194.0 — 2026-09-25

### Changed

- **`CashflowScrubChart`: the right label gutter is capped at 25% of the plot** (G14). Past `MAX_RIGHT_GUTTER_SHARE` of the plot the gutter would leave, every `"right"` label falls back to `"below"`, so a long label on a narrow chart (thorcasting at 390px) no longer eats the plot. Wide charts are unchanged; so is any chart before its frame is measured.

### Added

- **`ScrubChart`: `onChartWidthChange?(width)`** — fires with the frame's measured width whenever it changes.

## 0.193.0 — 2026-09-25

### Fixed

- **`EditableTitle` `fill`: the rename field was invisible as a field** (so `DirtyComboBox`'s rename read as a mere text selection). In `fill` mode the input is exactly its host's size and the host clips, so the default outline — drawn outside the input — was clipped away. The fill field now draws its outline inside (`outline-offset: -1px`) on the input background, with an accent caret and a small text inset.
- **`EditableTitle`: the old name flashed back after Enter** while a parent's rename round-tripped (a store, a server). The committed name is now shown optimistically until `title` changes; a rename the parent never takes falls back to `title` after 2s. Esc still reverts.

## 0.192.0 — 2026-09-25

### Fixed

- **`StackedTimelineChart` grew without bound inside `FillChartFrame`** (thorcasting's Work Mix: ~180px/s in a 186px body). It measured its own root, a `GrowFillBox`, whose height came from its content when the parent was a plain block (FillChartFrame's children slot): svg + the inline-block baseline gap, ~3px taller every frame. The measured host now takes `height: 100%` of its parent (or `aspect-ratio: 640/220` from its width when the parent's height is indefinite) — LevelsTimeline's rule — so the content never sizes it. Still grows and shrinks in a flex column. Present since the chart shipped (0.189.0 too).

## 0.191.0 — 2026-09-25

### Added

- **`rateGaugeCalloutLabels(props)`** (type `RateGaugeCalloutLabelProps`) — exactly the texts RateGauge's leader callouts draw, from the same props, for `calloutModeFor(box, labels)`. RateGauge builds its own column from it, so an app's leaders/corners choice can't drift from the gauge (G20).

## 0.190.0 — 2026-09-25

### Added

- **`BuilderBoard`: single column below 600px** — the board measures its own width and, under `BUILDER_BOARD_SINGLE_COLUMN_BELOW` (600), draws A, B, C, D in one scrolling column (A/B 240px, C and D at their stacked heights, D full width) instead of viewport halves beside a 292px rail. Pure `builderBoardLayoutFor(width)` and the table `observeBuilderBoard(viewport)`; type `BuilderBoardLayout`. At 600px and wider, and before the board is measured, it draws exactly as before.
- **`YAxisLockDialogNumber`** — the y-axis lock editor for a COUNT axis (hours, headcount): plain `ThemedNumberInput` fields. `createYAxisLockDialog` gains the `field: "currency" | "number"` Override (type `YAxisLockField`; default `"currency"`, so `YAxisLockDialog` is unchanged).
- **`BuilderBoard`: `panelD` may be `(box) => JSX`** — the same box-render slot as `BuilderBoardBelowChart` (an accessor of D's measured content box; the rail's width by 0 before layout), so an app can pick its gauge with `calloutModeFor` inside a curried board. A plain element is unchanged. New type `BuilderBoardPanelDSlot`.

### Fixed

- **`LevelsTimeline` printed the same y label on every tick for flat data** (G19) — one level at $100,000 drew five "$100,000"s. A derived value range narrower than 10% of its centre is now widened to exactly that (`padFlatRange`, `MIN_RELATIVE_SPAN`), so the flat rail sits mid-plot on a real scale; and when the consumer's `formatValue` would still print two ticks alike (small values, a pinned domain), the axis asks for fewer, coarser ticks until every label differs. Pinned domains are still never widened.

## 0.189.0 — 2026-09-25

### Fixed

- **`SliderField` (and so `MutationSliders`' editable amount) commits what the input holds.** Enter and blur now read the input's own text rather than the tracked draft, and write the formatted value back after every commit, so a change the field never saw an `input` event for (browser autocomplete, IME, a stale hot-reload) is settled and reformatted instead of left on screen as raw text ("44K", "$10"). The input also sets `autocomplete="off"`.
- **`OverflowNav` didn't fold on resize** (G16). Natural widths were measured once and cached, so a nav narrowed later (or measured before fonts/layout settled) kept every item inline; and a 0px container bailed instead of folding. Widths are now re-measured on every container resize, when labels/badges/items change, and once `document.fonts` is ready; a 0px (or narrower-than-kebab) container folds everything into the kebab. The decision is the pure, exported-to-tests `overflowNavVisibleCount` (`OverflowNav/fold.ts`). No API change.

### Changed

- **`StackedTimelineChart` is size-responsive** (G17, Peter: "responsive, space-economical charts"). From its own measured box: under 200px tall it draws 3 y ticks (the fixed domain's ends and middle) instead of the scale's 5, with a tighter default inset (4/4/20/32, was 8/8/28/36); under 400px wide it keeps every other caller-supplied x tick and asks the scale for 3. A curried `margin` still wins field by field. The rule is the pure `stackedTimelineLayout` (`StackedTimelineChart/layout.ts`). No new props.


## 0.188.0 — 2026-09-25

### Fixed

- **`FillChartFrame` drew its chart body 0px tall** (G12) at every width: its column is `height: 100%`, but the in-flow `FullscreenBox` around it sized to content (~26px), so the body row got 0px and the vertical y-title spilled into the heading. The box now fills too. **`FullscreenBox`: `fill`** (override, default off; curried **`FillFullscreenBox`**) makes the in-flow box fill a parent of definite height and hand it to its first child; a `ChartFrame` with `height: "fill"` uses it. Fixed-height frames and every other `FullscreenBox` are unchanged.
- **`ChartFrame`: the vertical y-title overflowed up into the header when the body was short** (G13). Its rail now shrinks with the body row and clips (`min-height: 0; overflow: hidden`) instead of spilling.

## 0.187.0 — 2026-09-25

### Added

- **`DirtyComboBox` parity with thorcasting's scenario chip** (each opt-in; unconfigured, the control is unchanged): `onCreate` turns the reset into a split `[ ↺ │ + ]` shown only while dirty (it slides in with ✓) whose "+" creates, selects and opens the new item's name field; `onRename` makes the name click-to-rename (Enter or blur saves, Esc cancels) with the caret as the menu button; `labels.none` leads the menu with "None" (`DIRTY_COMBO_NONE_ID`); `DirtyComboItem` gains `color`/`shape` (a swatch on the row and the selected value) and `disabled`/`reason`. Model: `dirtyComboCreate`, `dirtyComboRename`, `dirtyComboUniqueLabel`; the view gains `canCreate`, `none` and `canRename`; `dirtyComboCreate` is refused while pristine. **`ScenarioComboBox` now names all three**, so its menu leads with "None".
- **`EditableTitle`: `autoEdit`** — opens the editor at mount, focused with the text selected.
- **`EditableTitle`: `fill`** — the click target spans the whole slot (blank space after the text included, text left-aligned) and the field fills the same width. `DirtyComboBox`'s rename uses it: everything from the name's left edge to the ▾ renames. **`ReservedWidth`**: the live wrapper now spans the reserved cell, so a filling child can use it (inline content still hugs the start).

## 0.186.0 — 2026-09-25

### Added

- **`ScrubChart`: `chrome?: "own" | "frame"`** (override, default `"own"`, unchanged) — `"frame"` draws none of the chart's own controls (corner y-mode switch / y-fit button, range editor, expand chevron, top action) so a `ChartFrame` + `createYAxisStrategy` drive it through its controlled `yDomain`, `yAxisMode` and `expanded`. Passed through `CashflowScrubChart`, whose factory now curries it.
- **`FramedCashflowScrubChart`** — curried `chrome: "frame"` + still motion: the cashflow chart inside a `ChartFrame`.
- **`FillChartFrame`** — curried `createChartFrame({ height: "fill" })`, the frame for a parent of definite height (a BuilderBoard chart panel).
- **`ChartFrame`: `actions?: JSX.Element`** — the chart's own controls (a Cap field, a span picker) in the header before fullscreen and the y-axis split. Omitted, the header DOM is unchanged.
- **`createYAxisStrategy`** (`src/hooks`) — ChartFrame's y-axis strategy (auto / autoscale / fixed) over `createAxisWaterMarks`, with its pure `stepYAxis`, `displayedDomain`, `checkLock`, and the headless `observeYAxis` / `formatYAxisRows` (`AXIS_WATER_MARK_HOLD`).
- **`YAxisLockDialog`** (factory `createYAxisLockDialog({ labels })`) — the lock editor: `PrimaryConfirmationModal` + two `CurrencyInput`s, min < max with per-field errors, fields seeded from the lock at open.
- **`calloutModeFor`** (+ types `RateGaugeBox`, `RateGaugeCalloutMode`) exported from the RateGauge barrel and the root — the leaders/corners breakpoint.
- **`BuilderBoardBelowChart`: `panelD` may be `(box) => JSX`** — an accessor of D's measured content box (`BuilderBoardPanelBox`, pure `builderBoardPanelBoxOf`), so an app can pick its gauge with `calloutModeFor` inside a curried board. A plain element is unchanged.
- **`MutationToolbarChange.removable?: boolean`** (default `true`) — `false` draws no × on that chip and ignores Delete.

### Changed

- **`CompactCurrencyMutationSliders`** says "Delete" (`labels.remove`) instead of "Remove".

## 0.185.0 — 2026-09-25

### Added

- **`DirtyComboBox`** (curried: **`ScenarioComboBox`**, factory `createDirtyComboBox({ labels })`) — a list of things that can be saved or reset, with dirty detection: `[Baseline] vs [name ▾ │ ✓]  ↺`. Pristine shows no save and no reset and the frame hugs its content; dirty slides both out and the frame grows, inside an invisible reservation of the dirty width, so nothing beside it moves. Per-row delete (never the selected row; mouse or Delete/Backspace), a scrolling list, and a combo as wide as the longest name so it never jumps. The words (`labels`) are curried, never passed at a call site. Driven by the pure, exported **`dirtyComboModel`** plus store transitions (`dirtyComboViewOf`, `dirtyComboSelect`, `dirtyComboSave`, `dirtyComboReset`, `dirtyComboRemove`, `dirtyComboEqual`, `dirtyComboWidthCh`).
- **`SlideReveal`** — slides its children in and out horizontally (its box grows `0fr ↔ 1fr` + fade, 180ms; instant under `prefers-reduced-motion`), so a frame around it grows with it; collapsed children stay mounted but `inert`.
- **`ReservedWidth`** — the invisible outer element that holds a component's widest state (an invisible, inert copy in the same grid cell), so an animation inside it never moves its neighbours while the visible content keeps hugging itself.
- **`Dropdown`: `itemAction`, `onItemDelete`, `DropdownFitLabel`, `CompactDropdown`** — `itemAction` draws a component at the end of every row as a SIBLING of the option (its click never selects the row); `onItemDelete` is its keyboard path (Delete/Backspace on a focused option). `DropdownFitLabel` is a trigger-slot label as wide as the widest candidate, capped near 30 characters. `CompactDropdown` is the small framed curried variant. Additive: a Dropdown without them renders as before.
- **`LooseClusterRow`** — Layout variant: a centred cluster at the `lg` (16px) gap.
- **`numberFieldChars` / `INPUT_DEFAULT_WIDTH_MAX`** (internal `fieldWidth`) — the character count of the widest value a number field can show, and the one-billion default it is sized for.
- **`LevelsTimeline`: numbered, hoverable, draggable dated events.** Flags are numbered 1…n in time order in one two-digit box (`Mutation.label` is now announced, not painted); overlapping boxes nudge apart with a leader to their rule. Hover/focus shows the exact day plus the new optional `Mutation.details`. New optional `onMoveMutation(id, at)` makes flags draggable (day-snapped, clamped between neighbours; arrow keys move a day). The bottom axis is dated: a tick at every flag day, cadence ticks by span (weekly ≤ ~4 months, monthly ≤ 15, quarterly ≤ 35, else yearly), and non-overlapping horizontal labels via the new exported **`abbreviateDates`** (also for change-tab chips). Non-selected rules are more visible. Fixed: flag boxes clamped to 640 rather than the measured width on wide cards.
- **`createAxisWaterMarks`** hook — a held y-domain that expands with the data at once and shrinks only on `reset()` (ceiling and floor, both on `createHighWaterMark`), with the pure `holdFitDomain`, `createHeldFit`, and the headless `observeAxisWaterMarks` table. Promoted from thorcasting. **`LevelsTimeline`: `levelsValueFit(levels)`** gives it the rails' value extent; the showcase composes it with `valueDomain` and a shrink `IconOnlyButton`.
- **`LevelsTimeline`: pick strategies.** New curried `pickAt?: PickStrategy` and exported **`pickDay`** (whole UTC day under the pointer, clamped to the domain). Without a strategy the chart keeps its nearest-month pick, now deprecated as a default. The hover readout follows the strategy and refreshes when data changes under a still pointer.
- **`Icon`: `lock`, `arrows-up-down`, `fit`, `link`, `fullscreen`, `fullscreen-exit`** — the chart y-axis strategy glyphs (locked / full auto / auto-grow + manual shrink; `fit` is a double-headed diagonal inside an axis corner, distinct from `expand`/`shrink`) and a chain for linked sliders; `fullscreen` / `fullscreen-exit` are four rounded corner brackets pointing out / in (no arrows — `fit` is the one inward-arrow glyph). Grouped under `ui`, `navigation` and `actions`.
- **`ChartFrame`** (factory `createChartFrame({ height })`, plus `CHART_Y_AXIS_MODES` and `chartYAxisModeInfo`) — every chart's frame: a title, a vertical y-axis title, and fullscreen plus a Y-axis strategy split button (Auto-grow | manual shrink / Full auto / Locked, in ScrubChart's `auto` / `autoscale` / `fixed` vocabulary). Controlled mode, a stated in-flow height, and fullscreen with no remount.
- **`VerticalAxisTitle`** — Text variant: a sublabel written bottom-to-top, for a chart's y-axis title ("Salary ($)").
- **`MutationSliders`: `readout: "beside"`, `precision`, `grouping: "link"`, items, Reset | Delete** — all additive overrides (defaults unchanged). `"beside"` (type `MutationSlidersReadout`) draws the old amount beside the prior arrowhead, the new amount under the dial and a two-line difference (`+$5K` over `(4%)`) right of the bar. `precision` makes the amount editable in place (rounded to that power of ten, clamped, moves the dial like a key press). `grouping: "link"` adds a per-dial link toggle over the same `selected` selection; a linked group moves by the same AMOUNT. An entity's optional `item` groups consecutive dials of one item into an `itemFrame`. `onReset` with `onRemove` gives each dial a split Reset | Delete footer. New curried variant **`CompactCurrencyMutationSliders`** locks compact dollars, `"beside"`, `snap: 1_000`, `"link"`, `precision: -3` and `ItemTintSurface`.
- **`GutteredFillStretchRow`** — Layout variant: `FillStretchRow` at the new `xl` (24px) row gap, for instruments whose labels run into the gap between them.
- **`ItemTintSurface`** — Surface variant: borderless, padding-free, faint accent wash; the frame round one item's dials in `MutationSliders`.
- **`MarkedSlider`: `priorLabel`** — optional text beside the prior arrowhead; a `deltaLabel` containing a newline draws as lines.
- **`HotkeyButton`: `hotkeyFires(press, hotkey)` + `HotkeyPress`** — the pure predicate the button's key listener uses, exported for consumers that bind the same key elsewhere.
- **`RateGauge`: `callouts?: "leaders" | "corners"` and `formatCornerDelta?`** — overrides. `"corners"` drops the leader lines for right-aligned corner blocks (value, standing and difference top-right; the reference bottom-right) so the dial keeps its height. The gauge never picks its own layout: a product curries one gauge of each and its layout picks at one breakpoint. `formatCornerDelta(delta, baseline)` words the corner difference line (default: `formatDelta`'s line plus a whole percent of the baseline, e.g. `+50,000 (67%)`).

### Changed

- **`FullscreenBox`: the default corner button draws `fullscreen` / `fullscreen-exit`** (corner brackets) instead of `expand` / `shrink` (arrows), matching `ChartFrame`; an inward arrow now means only `fit`. No consumer uses the default corner.
- **`Dropdown`: the menu scrolls past 280px.** Menus taller than that (roughly eight `md` rows) now scroll instead of running off the page.
- **`ThemedNumberInput` never stretches the whole screen.** It caps its own width (inline `max-width`) to the widest value it can show — `max`/`min` as its `formatOptions` render them, plus a fractional `step`'s digits — or, with no `max`, to one billion (`12.06rem`). It still shrinks in a narrow column. Bare number fields that used to fill their column are now narrower.
- **`CurrencyInput` always shows a literal `$`** (`currencyDisplay: "narrowSymbol"`): the locale-driven default rendered USD as `US$` in en-GB / en-CA browsers. International currency comes later.
- **`CurrencyInput` is sized for $1B by default** (`"$1,000,000,000.00"`, `14.54rem`, was `15.16rem` for $10B). It still accepts up to $10B; a larger amount just fits tightly. `currencyWidthRem()` with no argument now returns `14.54`. `MoneyCell` is unchanged ($10B).

### Fixed

- **`RateGauge`: leader lines never cross or run on top of each other.** Leaders are now ORTHOGONAL past a radial stub — stub, then (only if the row moved) a vertical channel, then the run to the label column — nested so the higher rising row takes the channel further left (mirrored for falling rows), channels ≥ 4px apart, and each stub cut to its own length along its ray so exits bunched at a pole spread apart. Replaces the gutter-plus-diagonal dogleg, whose near-vertical doglegs all sat within a pixel of each other and crossed at the top of the arc (1,154 of 6,885 readings over four box sizes had a crossing or a stacked segment; now none cross, and only needles within ~2.5° of each other leave parallel runs under 2px apart). New pure `leaderConflicts` (private geometry) is the check. Visible change: every leader that moved off its natural height now steps instead of slanting.
- **`RateGauge`: leader callout rows stay inside the gauge's box.** The clamp held only row CENTRES, by a margin sized for one line, and moved the whole block rigidly: a two-line edge row's first line sat ~5px above a height-bound box, and a reading spanning pole to pole was pushed off the bottom to rescue the top (a 320×300 box drew text from −5 to 313px). Each row is now held half its own block clear of both edges and the pitch is restored in both directions, so the leaders bend instead; rows keep their order, so leaders still never cross. Visible change: edge rows sit a few px further in. Every sweep stop from −domain to +domain now fits a box ≥ 92px tall.

## 0.184.0 — 2026-09-24

### Added

- **`IntervalInput`** — an "Every [#] [unit]" cadence control composing `ThemedNumberInput` + `Select` in one row. `value`/`onChange` carry a plain `{ every, unit }` object; unit labels pluralise from the current `every` by default, a caller-supplied `units` array's labels are used verbatim, `min` clamps `every` to an integer floor (default `1`). Pure helpers `clampEvery`/`unitLabel`/`defaultIntervalUnits` exported for direct unit testing.
- **`BucketQueue`: `Bucket.headerAction`** — an action (`JSX.Element`) rendered beside the bucket's count, e.g. "Dismiss all" on a staging pile. Rendered as a DOM sibling of the collapse-toggle button (never nested inside it), so clicking the action never also toggles collapse. Additive: a bucket without `headerAction` renders byte-identical markup to before.
- **`BaseTable`: `fit` now shrink-wraps the frame, not just the table** — `.hud-table--fit` gains `width: max-content` (capped by the existing `max-width: 100%`), so the bordered frame around a fit table matches the packed columns inside it instead of stretching to the container's full width. No change when `fit` is unset.

## 0.183.0 — 2026-09-24

### Added

- **`FullscreenBox`** — the same element toggles in flow ↔ `position: fixed; inset: 0` (no portal, so children never remount); Escape closes; corner slot with a default expand/shrink button.
- **`ScrubChart` / `CashflowScrubChart`: `yAxisMode` + `onYAxisModeChange`** — Auto | Fixed | Fit switch in the origin corner, replacing the y-fit button when set (corner footprint guarantees kept; `Y_AXIS_MODE_COLUMN`).
- **`ScrubChart` / `CashflowScrubChart`: `onYRangeChange`** — in Fixed mode the y-axis opens an inline Max/Min editor (`yRangeField="currency-cents"` shows dollars, emits cents).
- **`CashflowScrubChart`: out-of-range markers at both edges** — the over-top chevron gains a bottom twin (Fixed mode only), fed by lines, series and the cone's fill baseline.
- **`BuilderBoardBelowChart`** + pure `builderBoardBelowChart` / `observeBuilderBoardBelowChart` — the builder board under a shell chart: "split" (B over C|D, C|D half the space below the tab bar) when the top half holds a chart of at least 220 and a B of at least 156 and the window is at least 900 wide, else "stacked" (one scrolling column; `contentHeight` sizes the scroller). Neither floor is sacrificed.
- **`SegmentedControl` `size="xs"`**, **`Icon` `expand`**.
- **`OverflowNav`: closable items + explicit overflow list** — `closable: true` on an item plus `onClose(id)` renders a trailing × button beside its link (never fires the item's `onClick`); `overflowItems` always live in the kebab, after width-spilled items.
- **`Modal` `height="fixed-60"`** — a constant 60vh modal whose body scrolls internally, so switching tabs never resizes it. Default `"auto"` is unchanged.

## 0.182.0 — 2026-09-24

### Added

- **`PopoverTooltip`** — a `Tooltip` sibling that also opens on tap/click.
  Kobalte's `Tooltip` trigger can only ever be closed by a click (never
  opened by one) and ignores touch pointers for hover, both unconditionally
  in Kobalte's own source — found while diagnosing a tap-to-open gap in the
  thorcasting import prototype's Count-cell popover. Built on
  `@kobalte/core/popover` instead: tap opens/toggles, hover and keyboard
  focus still open it, outside-click and Escape close it (all via Popover's
  own `DismissableLayer`), and it stays open while the pointer moves into
  the content so a long popover can be scrolled. `Tooltip` itself is
  unchanged — fully additive. See COMPONENTS.md § PopoverTooltip.

## 0.181.0 — 2026-09-24

### Added

- **`/unstable` — a subpath entry outside semver.**
  `import { … } from "@primestageprime/solid-ui-components/unstable"` for
  exports that may change or disappear in any release, including a patch, with
  no deprecation window. First contents: `channelModel` and
  `formatChannelTable` (+ their types), ChannelChart's pure geometry core,
  kept off the root barrel by design (0.180.0) but reachable here for a
  consumer that genuinely needs the geometry itself. Pin an exact version if
  you depend on it. See COMPONENTS.md / AGENT_GUIDE.md § "Unstable exports".

### Changed

- **ChannelChart fixtures/showcase/tests no longer carry real client
  figures.** `STAX_PERIODS` renamed to `LICENSE_CLIENT_PERIODS` with a
  synthetic band and receipts (ending $336k inside $180k–$360k, vs. the
  previous real $329.3k inside $163.8k–$337.0k); every derived test
  expectation (the printed table, end labels, bar labels/tones, margin and
  domain thresholds) was regenerated from the new fixture and checked by eye,
  not hand-edited. `RENT_PERIODS` was already synthetic and is unchanged.

## 0.180.0 — 2026-09-24

### Added

- **`ChannelChart` / `ChannelDivergenceChart` — a channel with a running
  value inside it.** A Composite (Depth 2, no CSS): a band `lo..hi` per
  period drawn with `AreaSeries lower`, the running value as a line with a
  toned marker per period and end labels; the divergence variant stacks a
  diverging-bar plot (per-period distance outside the band, labelled, zero as
  a flat tick) under it on ONE period axis with ONE margin. Everything it
  draws comes from the pure `channelModel` in `channelGeometry.ts`, whose
  `formatChannelTable` prints `i | key | lo | hi | value | outside | diff |
  tone` — the headless observation, kept internal. Factory `createChannelChart`.

- **`AreaSeries` `lower` — fill between two lines.** Additive: set `lower`
  and the area runs between `y` and `lower` (a band / channel) instead of
  down to `baseline`, one closed subpath per contiguous run; a NaN on either
  edge breaks the band. Omitted, the path is byte-identical to before (pinned
  in `Series.test.tsx` against strings captured before the change). Pure core
  `buildBandPath` in `Chart/areaBand.ts`, tested on fixtures.

## 0.179.0 — 2026-09-23

### Added

- **`BuilderBoard` — the ONE frame a scenario builder draws its four panels
  in.** A Composite (Depth 2) that owns no CSS and renders no intrinsic
  element: `panelA` (the cashflow) over `panelB` (the one series the builder
  changes) in the top half, each an equal `FillCardSurface` inside a
  `HalfFillColumn`; `panelC` (the controls) beside `panelD` (an instrument) in
  the bottom half, a `FillPaneRailGrid` whose rail is held to a STATED width
  and whose pane takes what the rail leaves, with a `ScrollFillColumn` inside
  C so a list that outgrows its half scrolls in its card instead of pushing
  the board past the viewport. **Why a component and not a recipe.** Three
  builder pages composed those same five variants three different ways — a
  60% pane, so the gauge resized with the window; a stated 200px box, so the
  bottom half sat at content height and left the page empty; an inline
  min-height floor — and drew three different pictures of one board. The
  frame fixes the ORDER the variants nest in and nothing else, so every tab
  is identical by construction and a page cannot re-decide a size.
  **The rail is a token.** `rail` names the width the instrument is held to;
  `"gauge"` is `RateGauge`'s own derived natural width and the only token
  today. A pixel never crosses into a consumer. Factory `createBuilderBoard({
  rail })`; types `BuilderBoardProps`, `BuilderBoardOverrides`,
  `BuilderBoardDataProps`, `BuilderBoardRailWidth`.
  **The numbers are decided headless.** `BuilderBoard/geometry.ts` (private)
  derives the four rects for any viewport from the gap steps and the rail
  token — `builderBoardRects` — and prints them — `builderBoardTable`;
  `geometry.test.ts` pins them and reads `Layout.css` so the model cannot
  drift from the stylesheet. The `Builder Board` workshop bench draws the
  frame at a laptop, a desktop and a wide viewport beside the model's table
  and a `getBoundingClientRect` table of the rendered panels.
- **`StillCashflowScrubChart`, and `createCashflowScrubChart` to curry your
  own.** The chart that draws its final frame at once, on mount and on every
  data change: `yFitTransition: false`, `expandTransition: false`. The
  default `CashflowScrubChart` keeps its 240ms ease, which a reader who PANS
  wants — the domain moves every frame and a snapping axis would flicker. A
  reader who switches TABS does not want it: the chart mounts on one series,
  the page's fold lands a frame later, and the axis glides between the two
  while the line redraws under it, so whether anything changed is hidden in
  the motion. `StillCashflowScrubChart.test.tsx` pins the difference on the
  swap frame; the Builder Board bench's panel A swaps between two fixtures a
  decade apart in scale. Motion is the ONE presentational thing this chart
  has to freeze, which is why it had no factory before.
- **`AnchorBox`, `AnchorFillBox`, `TopRightOverlayBox`** — the containing
  block for an absolutely-positioned affordance (`position: relative`), its
  fill-height sibling (`height: 100%; min-height: 0`, so a
  `chartHeight="fill"` chart under a corner control takes its cell instead of
  measuring 0px — found live in the thorcasting builder tabs), and the
  affordance pinned to the anchor's top-right corner. Three Layout variants
  so a consumer's chart shell carries no inline layout style of its own.

### Changed

- `scripts/gate.mjs` now acquires a machine-wide lock (`scripts/gate-lock.mjs`, `os.tmpdir()`, keyed to the repo's main `.git` so worktrees share it) before running, so concurrent `npm run gate` invocations on one machine serialize instead of contending for CPU and timing out `test` suites; opt out with `--no-lock`.

### Fixed

- `npm run gate`'s isolated `build`/`bundle-budget` steps now fall back to the MAIN checkout's `node_modules/` (found via `git rev-parse --git-common-dir`) when the running checkout has none of its own (or an empty one) to symlink from — fixes `ERR_MODULE_NOT_FOUND: Cannot find package 'vite'` when running `gate` from an agent worktree, which is exactly who it's for. `scripts/`-only; does not touch the published package.

## 0.178.0 — 2026-09-22

### Added

- **`ScrubChart` gains a THIRD corner control, and the bar it leaves.**
  `topAction` is the master switch. `topAction` alone draws the default button
  in the frame's top-RIGHT corner — a `minus` glyph named "Minimize chart" —
  and a click replaces the whole chart, frame and ribbon alike, with ONE line:
  the core information on the left, a `plus` restore button on the right.
  `CashflowScrubChart` forwards the prop unchanged, so every page that draws
  its chart through the wrapper gets the control with no button of its own.
  **Why the corner names it and not the function.** The y-fit button picks a y
  extent and the expand chevron picks a height; each does ONE thing, so each is
  named for it. This one is the caller's to re-aim through
  `{ icon, label, onClick }`, and an `onClick` of the caller's own REPLACES the
  minimize step — the button calls it and the chart never leaves the frame. A
  name like `__minimize` would then lie, so the prop is `topAction` and the CSS
  hooks are `.sui-scrub-chart__top-action` / `__top-action-btn`.
  **What the bar says.** `ScrubChart` never reads a value, because
  `renderChart` is a slot, so with no `renderMinimized` the bar prints the cell
  range's date span — `"Sep 22 – Dec 31"`, or `"Sep 22 '26 – Mar 22 '27"` when
  the two ends fall in different years. `CashflowScrubChart` supplies that
  default itself, because it DOES read the balances: its bar shows the CLOSING
  balance beside the span. The closing one and not the selected day's — the
  chart is a forecast, the number a reader wants from a folded forecast is
  where it ends up, and a selected day would move the bar under a scrub the
  reader can no longer see. `renderMinimized` replaces the line either way, and
  `ctx.summary` still hands back the span.
  **Minimized is its OWN axis, not a third step under `expanded`.** The height
  signals are untouched, so a chart minimized while expanded comes back
  expanded. `minimized` / `onMinimizedChange` make the control controlled;
  `minimized` with no `topAction` is IGNORED, because nothing could raise the
  bar and so nothing may strand a reader in one.
  **Nothing changes for an existing consumer**: with no `topAction` the corner
  stays empty and no chart gains a button.

### Fixed

- **`ScrubChart` re-measures the frame and the ribbon on every mount.** The
  minimized bar UNMOUNTS both, and two measurements rode on a one-time
  `onMount`. The width observer watched the FIRST frame element, so a restored
  chart kept whatever width it had when the reader minimized it and a resize in
  between never reached it. The ribbon's scroll container started fresh at 0, so
  a restore parked the reader at the first cell with the window band and the
  selection out of step. The frame measurement now attaches per mount, and
  `restoreAxisScroll` puts the remembered offset back — waiting out the fresh
  container's layout across `AXIS_LAYOUT_FRAMES`, which is now the one number
  the `centerOn` recenter takes as well. No existing caller can reach either
  path, since only `minimized` unmounts them.

## 0.177.0 — 2026-09-21

### Added

- **`StackedTimelineChart` forwards `curve` to its stack, and curries it.**
  `StackedAreaSeries` has taken `curve: "smoothStep" | "linear"` since the
  stack shipped, but the composite never passed it, so every consumer drew the
  smoothed crossing whether or not it suited the data. `curve` now sits on
  `StackedTimelineChartProps` and in `StackedTimelineChartOverrides`, beside
  `margin` and the tick formats.
  **Why it belongs at curry time.** Whether an x-axis carries a continuum or a
  row of buckets is one fact about a screen's data, not a per-render choice —
  the same class of decision as the tick text's unit.
  **Why a consumer wants `"linear"`.** `smoothStep` spends x on a change: the
  band rises before it and falls after it, which is the correct picture of a
  quantity that varies continuously. On an axis of buckets — a month's cash, a
  week's hours — a bucket has no interior, so those shoulders draw a figure the
  model never produced, and a one-bucket spike reads as a rise and a fall
  rather than as one payment. The License Board's mix stack is the case that
  found it.
  **Nothing changes for an existing consumer**: the default is still
  `"smoothStep"`.

- **`StackedTimelineChart` draws COLUMNS when you give it `columns`.** Pass the
  bucket starts and the stack renders through `BarSeries` instead of
  `StackedAreaSeries`: one column per bucket per band, holding what each series
  carries at that bucket's start. `columnWidth` (default `0.84`, curried) is
  the column's share of its bucket, so the remainder is the gutter that makes
  the buckets read as separate.
  **Why it beats `curve: "linear"`.** The square crossing stops the mark from
  stating a figure the model never produced, but the stack is still one
  unbroken shape. A gutter at every boundary says the x-axis carries buckets,
  which is the thing a monthly cash chart most needs to say.
  **The caller owns the edges.** A bucket is a fact of its calendar and this
  chart knows no calendar — the same reason `onPick` reports a raw date.
  Deriving buckets from the series' own points would give uneven columns,
  because a point marks a change and not a period.
  **The pure half is `stackBuckets(series, edges)`**, beside `stackSegments` in
  `stackedArea.ts`. It reads the same `valueAt` the band mark reads, so a
  column and a band can never disagree about what a series holds. It sorts the
  edges, so a caller cannot make a backwards bucket.
  **Nothing changes for an existing consumer**: without `columns` the chart
  draws bands exactly as before.

- **A chart no longer selects its own axis text.** `.sui-chart__svg` takes
  `user-select: none`. A chart is a graphic, and `onPick` makes it a click
  target, so a click or a drag inside it left the tick labels highlighted. The
  overlay is a sibling of the `<svg>`, so portal-rendered tooltip text stays
  selectable.

- **`StackedTimelineChart` highlights the SELECTED event.** `selectedEvent`
  takes the event's index in `events`; that rule goes solid, 2px, accented and
  full-strength, and its number takes the accent too. Every other rule stays
  dashed and recessive. Out of range, or omitted, selects nothing — so a
  caller's `findIndex` miss (`-1`) reads correctly with no special case.
  **Solid-versus-dashed carries the state on its own**, so the accent is a
  second cue and never the only one.
  **The index IS the identity**, for the same reason the rules render through
  `Index` and not `For`: callers rebuild the event list wholesale on every
  edit, so an id would have to survive a rebuild this component never sees.
  `ReferenceLine` gains `labelColor` for the caption, applied as an inline
  STYLE: a `fill` attribute is the lowest-priority CSS there is, and
  `.sui-chart__ref-label` already sets `fill`, so an attribute is ignored.
  `crisp()` also learned the stroke width — an odd width centres on a half
  pixel, an even one on a whole pixel — so the 2px selected rule stays as
  sharp as the 1px ones beside it.

- **A column chart GHOSTS the rule a click would leave, under the pointer.**
  `StackedTimelineChart` draws a faint vertical rule on the hovered bucket's
  start whenever it has both `onPick` (something to act on the click) and
  `columns` (a grid that says where the click lands). It reads the same
  `hoverX` mapping `Chart.onPick` reports from, so the ghost and the click
  cannot drift apart, and it reuses `ReferenceLine`, so the ghost IS the rule
  it will become — same half-pixel snap, same dash.
  **It needs the grid, and that is the point.** `Chart.onPick` is deliberately
  unsnapped: the root does not know whose calendar it is on. A ghost on the
  raw x would promise a spot the caller's own snapping then moves, which is
  worse than no ghost. Given `columns` the chart can keep the promise, so that
  is the only case it draws one. `GhostPin` is the same idea for a glyph and
  anchors to `hoverX` too.
  `ReferenceLine` gains `opacity` (default `0.6`) to make it possible.

- **Every `BarSeries` edge lands on a WHOLE pixel, and `separator` is now
  `segmentGap`.** A bar left at 349.87 left pixel 349 holding 13% fill and 87%
  ground. That geometry is identical for every segment of a stack, but what
  the partial column LOOKS like is not: a blue fill blended 13% over a
  blue-grey plot ground is invisible, while amber or red at 13% tints it warm
  and shows. The warm segments read as reaching a pixel further left than the
  blue one under them — a stack that measured identical to three decimal
  places looked misaligned.
  **Rounding the two BOUNDARIES, not the centre.** Neighbouring bars share a
  boundary, so both round to the same integer, and one inset taken from the
  mean slot keeps every gutter exactly `2 * inset` wide whatever each bucket's
  own width. On the License Board that took the gutters from a 0.29px spread
  to a single value: every one is 6px.
  **`separator` (a 1px stroke) becomes `segmentGap` (pixels of ground).** A
  stroke straddles the rect's edge by half a pixel, which would have undone
  the snapping and brought back the very softness it was added to remove. The
  gap does the same job — a luminance step at a near-equiluminant boundary —
  without touching an edge. `StackedTimelineChart` exposes it as `segmentGap`,
  curried, default 1.

- **`BarSeries` takes a per-datum `step`, and a `separator` between stacked
  segments.** Two fixes a real stacked column chart asked for.
  **`step` as a function.** One number spends the same slot on every datum
  while each bar still centres on its own, so every bit of the difference
  lands in the GAPS: months of 28 to 31 days gave gaps of 4.7 to 6.5 px around
  a constant 30.6 px bar, and a rule drawn on a real month boundary then
  missed the gap's centre by up to 0.9 px. Per-datum slots take the gap spread
  to 0.29 px and the rule offset to 0.05 px. A number still works.
  **A gap between stacked segments.** A validated categorical palette is held
  inside a narrow lightness band, so two adjacent segments come out near
  EQUILUMINANT — this stack's blue and amber sit at luminance .210 and .206,
  4.32:1 and 4.25:1 against the ground. The eye finds edges by luminance, so a
  boundary carrying only hue reads as soft and the segments stop looking like
  they share a width. See `segmentGap` above.

- **The VERTICAL reference rule is snapped to a half pixel.** A 1px stroke
  centred on a fraction spreads across two device pixels at partial coverage
  and paints grey, while its neighbour nearer a half lands on one and paints
  sharp — so a row of event rules read as two different colours. Centred on
  `round(x) + 0.5` the stroke covers whole pixels instead. This is geometry,
  not the `shape-rendering="crispEdges"` hint it replaces: it holds at any
  device pixel ratio and leaves nothing to the renderer's discretion.
  **The horizontal rule is deliberately left alone.** A vertical rule takes its
  x from the x-scale at a datum and a chart draws a ROW of them, so a reader
  sees neighbours side by side. A horizontal rule is the threshold, usually one
  per chart; it has no neighbour to be compared against, and snapping would
  move it off its own value — the value the reader measures the data against.
  Tests pin the split, that the snap keeps the rules in order, and that it
  never spaces evenly placed rules more than a pixel apart.

- **`BarSeries` reads the scales REACTIVELY — a resizing chart re-lays its
  bars.** The geometry moved into a `createMemo` over `ctx.xScale()` /
  `ctx.yScale()`. It used to be computed inside the `For` row callback, which
  Solid runs once per datum identity, so the scales were read once and never
  again.
  **What it looked like.** A chart that measures its own box draws its first
  frame at a fallback size. `StackedTimelineChart`'s fallback is 640 wide, so
  in a 936-wide card the bars stayed laid out for 640 and filled two thirds of
  the plot while the axes sat on the real width. Nothing errored.
  `StackedAreaSeries` never had it, because its geometry has always been a memo
  over the scale. Every shipped `BarSeries` consumer is a fixed-size chart, so
  nothing in the catalog was wrong; the first self-measuring consumer exposed
  it. A test doubles a chart's width and asserts the bars follow, and it fails
  against a read-once scale.

- **`BarSeries` takes `step` — one slot in data units, default `1`.** A
  **time** x-domain requires it. `BarSeries` sizes a slot as
  `xs(center + step) - xs(center)`, so on a date domain the default of one
  unit is one MILLISECOND and the slot comes out around 1e-8 px. That is near
  zero but not zero, so the `|| plotWidth / data.length` fallback never fires
  and every bar renders invisible, with no error and nothing in the console.
  `CompletionTimeline` escaped it by passing an index `x`. A regression test
  now pins a real width on a date domain.
- **`FillPaneRailGrid` — a curried `Grid` that states a width instead of a share.** A fluid pane track (`minmax(0, 1fr)`) beside a rail track held at `RateGauge`'s own `NATURAL_GAUGE_WIDTH` (292px, a data import like `FixedHeightBox`'s `DEFAULT_CHART_HEIGHT`), filling its parent column's remaining height. Replaces the `FillWrapRow` / `MajorPaneBox` / `GrowFillBox` proportional row on the License Board bench, where the gauge measured 438px at a 1439px viewport and 262px at a 1000px one. It also ends an overflow that looked like a broken 50/50 but was not one: the halves measured exactly equal at both viewports while the bottom band's CONTENT measured 468px inside its own 393px half, because a flex item's cross-size stretch is floored by its content — a `minmax(0, …)` track has a min sizing function of zero and suppresses that minimum on both axes.

## 0.176.0 — 2026-09-19

### Added

- **`GroupedMutationSliders` — promoted from the workshop bench.** A row of named entities, each with **N differently-united range-banded prior-vs-future dials under one name, in captioned groups** — the N-measure sibling of `PairedMutationSliders`, which is the N=2 case. Consecutive axes sharing a `group` name draw under one caption; the pin fans out across the SAME measure index and no other; the row pages by whole entities. Ships the **factory only** (`createGroupedMutationSliders({ axes, labels })`) and no curried variant, deliberately: `axes.length` is each entity's measure count, so a curried name would fix every consumer's data shape rather than its presentation. Nothing in `MutationSliders` or `PairedMutationSliders` is deprecated by it.

### Removed

- **The Scenario Board workshop bench is retired** —
  `dev/showcases/workshop/scenario-board.tsx` and its three modules
  (`-people.ts`, `-rate.ts`, `-money.ts`) with their three test files, 3,453
  lines in all. **Nothing in the published package changes**: a bench is a dev
  surface and none of this was ever exported. Peter, 2026-09-19: "you can
  delete scenario board. It's already been promoted and implemented" — its
  components reached SUI and thorcasting-ui built its payroll simulator from
  them, so the bench had served its purpose.
  **This was not an `rm`.** Three of its modules were load-bearing for the
  other two benches and for the board-kit's genericity proof, so the shared
  code was rehomed into `dev/showcases/workshop/board-kit/` FIRST, in its own
  commit, with the bench still rendering and the suite green. `board-kit`
  already carried byte-identical copies of `abbreviateDollars`/`MINUS` and of
  the whole mutation calendar, so the Hourly Board, the License Board and the
  kit's own test were repointed at the kit rather than given new duplicates.
  The kit's `segmentLabelsOf` was **reconciled** where the two versions had
  quietly disagreed under month grain (the kit read a bare `2025-08`, the
  Scenario Board `2025-Q3 · Aug` with twelve lines arguing the always-on
  suffix) — resolved in favour of the argued rule, which is what the only
  month-grain consumer was already reading, so no rendered label moved. The
  genericity proof lives on as `board-kit/scenario-shape.fixture.ts`: the
  calibration table is still COMPUTED from the Scenario Board's constants
  rather than retyped, so bending the kit still bends the table
  (mutation-checked both ways).

## 0.175.0 — 2026-09-19

### Added

- **`SegmentedControl` — `onRemove`.** Optional, and additive: omit it and the control renders exactly the markup it always did. With it, every segment grows a × that fires `onRemove(value)`. The × is a **sibling** of the `role="radio"` button inside a `sui-segmented__cell` wrapper, never a child — a button inside a button is invalid HTML and stops the inner control answering clicks. Hover reveals it, `:focus-within` reveals it, `@media (hover: none)` shows it permanently because a touch screen has no hover, and it is never a tab stop: the keyboard path is **Delete or Backspace on the focused segment**. `removable: false` on one option pins it out of an otherwise removable set.
- **`MutationToolbar` — `onRemove`.** The chips' × reaches the toolbar: pass `onRemove(id)` and each change is removed from its own chip. Peter, 2026-09-18: a Delete button in the corner names no victim.

### Changed

- **`MutationToolbar` — Reset is a glyph.** The Reset button is now the `undo` icon in an `IconOnlyButton` wrapped in a `Tooltip` rather than a word-width `GhostButton`. **Props are unchanged**: `labels.reset` now supplies both the tooltip and the accessible name, so a curried vocabulary still owns the word. Anything asserting on Reset's visible TEXT must move to its accessible name.

### Deprecated

- **`MutationToolbar` — `onDelete`.** Superseded by `onRemove`, which puts the removal on the chip it removes. Still honoured and still renders only while a change is selected; prefer `onRemove` in new code.

### Removed

- **`TreeDiffChart`'s layout and frame GEOMETRY is no longer exported — the 14
  deprecated names are gone from the barrel. BREAKING for the published
  surface; wants a MINOR bump when released.** `computeTreeDiffLayout`,
  `TreeDiffLayoutInput`, `TreeDiffLayout`, `LayoutNode`, `LayoutEdge`,
  `LayoutBand`, `LayoutGuide`, `LayoutCaption`, `computeFrame`, `Frame`,
  `TreeDiffLayoutMode`, `NARROW_AT`, `SPINE_AT` and `WIDE_AT`. Published in
  0.171.0, deprecated in 0.172.0, and removed here after 0.173.0 and 0.174.0
  shipped — phase 3 of add/deprecate/delete, the follow-up
  `docs/adherence/variant-audit-2026-09-16.md` booked for "once a minor version
  has passed with nothing reading them".
  **Migration: none, because there is no reader and no successor is owed.**
  Re-verified on 2026-09-18 rather than taken from the audit:
  `scripts/export-usage-report.mjs` lists all 14 as unused across the 18
  consumer repos on this machine with no namespace (`import * as`) imports,
  `docs/usage-manifest.json` (the 447 exports consumers actually import)
  contains none of the names, and a workspace-wide grep hits only
  `TreeDiffChart`'s own files. `package.json` `exports` publishes the root, the
  themes and the CSS entries only — no component subpath — so a package
  consumer never had a route to these modules at all; the four repos not on
  this machine are covered by that same fact. The modules themselves are
  untouched: an in-repo dev surface still imports `./layout`, `./layout-types`
  or `./frame` relatively, exactly as the scenario board reaches
  `LevelsTimeline/geometry`. Removing `Frame` also retires the
  ambiguous-re-export hazard it carried at the root, where
  `LevelsTimeline/geometry.ts` and `ScrubChart` define the same name.

## 0.174.0 — 2026-09-18

### Added

- **`MutationToolbar`** — Composite (Depth 2). The title, as-of chips and Add / Reset / Save / Delete row of a "changes" panel, extracted from the Hourly Board bench (the Scenario Board bench and Thorcasting's payroll simulator hand-build the same row). Actions render only when their callback is passed; words curry through `createMutationToolbar({ labels })`.
- **`StackedTimelineChart`** — Composite (Depth 2). Stacked bands over time that fill their box, with a captioned rule, numbered event rules, a hover readout and an unsnapped date pick. The Hourly Board's Work Mix, extracted; curry tick text with `createStackedTimelineChart`.
- **`createHighWaterMark`** — hook. An axis ceiling that rises with the data, holds when it falls, and eases down on `reset()`. The Hourly Board's Cash Flow ceiling, extracted.
- **`Icon` `shrink`** — two arrows pointing in from opposite corners, for "fit this back down to its contents".

## 0.173.0 — 2026-09-17

### Added

- **Chart: `onPick`.** The chart root now reports a click inside its plot area as a data-space x — `onPick?: (x: number | Date, meta: { clientX; clientY; event }) => void` — using the same pointer-to-x mapping the crosshair and `hoverX` use, and reporting a `Date` when `xDomain` is date-based. Additive and opt-in: without `onPick` there is no click listener and no cursor change. The value is NOT snapped; snapping is the consumer's, which is what lets the Hourly workshop bench snap a pick to an ISO week while `LevelsTimeline` keeps snapping its own picks to a month.

## 0.172.0 — 2026-09-17

### Added
- **`PairedMutationSliders` — a new Composite (Depth 3), a SIBLING of
  `MutationSliders` rather than a generalisation of it.** A row of named
  entities, each with TWO differently-united dials under one name — hours a
  week and dollars an hour, quantity and unit price. `MutationSliders` cannot
  express it: its `domain` is documented as the shared scale that makes two
  dials comparable, and two measures in different units share no domain, no
  formatter and no snap grid, so widening it to N measures would re-shape
  `onChange`, `format`, `snap`, `selected` and the pinning maths for its two
  live consumers — a breaking change where a sibling is additive. Nothing in
  `MutationSliders` is deprecated by this. Both measures are described ONCE at
  the component through `axes: [PairedMeasureAxis, PairedMeasureAxis]` (name,
  unit, grid and scale per measure), `onChange` is
  `(id, measureIndex, value)`, and an optional `summary(entity)` prints the
  consumer's own one-line reading under the pair — this component runs no
  arithmetic across the two measures and could not. Pinning is MEASURE-LOCAL by
  construction: the row projects its paired entities down to single-measure
  `Entity` views, one per index, and reuses the pin arithmetic `rows.ts`
  already owns, so measure 0 and measure 1 are disjoint projections. Removal is
  BOTH measures at `null` — no flag. Zero CSS, zero intrinsic elements,
  composing only `MarkedSlider`, the Button, Text and Layout variants and
  `Icon`. Ships the FACTORY `createPairedMutationSliders({ axes, labels })` and
  **no curried variant**, deliberately: every pair of axes anybody has asked
  for so far is a consumer's own domain, and SUI does not guess which units.
  Ships with a showcase, a `COMPONENTS.md` entry, a pinned barrel contract test
  and mounting tests.
- **`Chart` gains `StackedAreaSeries` — a stack of step-valued bands.** A new
  Structural Primitive slot child, built as ADR 0010 says a mark is built: a
  pure core (`Chart/stackedArea.ts`, which prints its stack as a table in its
  own test) plus ONE thin adapter that reads `useChart()`. Each series is a
  list of `{ at, value }` step points, where `at` takes `number | Date` at the
  call site and the ADAPTER converts it — the same seam the chart's
  reference-rule slot uses — so the core stays numeric as ADR 0010 asks; the
  public point types are `StackedAreaSeriesData` and `StackedAreaPoint`. The
  `series` prop states its two contracts: points ASCENDING by `at`, and values
  not negative, because the mark holds a value forward and an out-of-order
  point would silently draw a different stack. Band *k* is closed between the
  cumulative top of the bands below it and its own value, so the top of the
  stack is the total, two bands can never overlap, and a series at zero
  collapses onto the shared edge without disturbing the bands above it — all
  by construction, because the cumulative levels are built once and band *k*'s
  top edge IS band *k+1*'s floor. Changes are crossed with the Sankey blend
  (`hCurve`), over a transition of 5% of the plot clamped to [10, 28]px and
  shortened where two changes crowd each other; `curve="linear"` lands each
  change square instead. Three props — `series`, `curve`, `class` — and no
  paint props at all: band *k* takes series-palette slot *k+1* (ADR 0003),
  translucent fill plus a hairline edge, fixed in `Chart.css`. No factory and
  no curried variant: nothing a consumer would lock down. Ships with a
  showcase card (stacked over a dashed cap line, on a pinned y-domain), a
  `COMPONENTS.md` entry and mounting tests.
- **`hCurve` moved to `src/internal/geometry/hCurve.ts`.** The Sankey cubic
  now has two call sites — `LevelsTimeline`'s geometry and `Chart`'s
  stacked-area core — and the Primitive rule forbids cross-Primitive component
  imports. `LevelsTimeline/geometry.ts` re-exports it, so nothing that read it
  there has moved.
- **`MarkedSlider` — a new Atomic Primitive (Depth 1), extracted from
  `MutationSliders`.** ONE vertical slider, marked: the track line, the shaded
  allowed-range box, the muted prior arrowhead and the accent value arrowhead
  pointing at the track from opposite sides, the tone-coloured change line
  between them, and the caller's `deltaLabel` level with its midpoint. It owns
  `MarkedSlider.css` and the Kobalte slider root, which is what a Primitive is
  allowed to own; it is named by SHAPE, not by domain (`domain`, `range`,
  `value`, `prior`, `deltaLabel` — no entity, no scenario), and it formats
  nothing, because a unit is not a Primitive's business. Factory:
  `createMarkedSlider({ snap })`; curried variant `ContinuousMarkedSlider`.
  Ships with a showcase, a `COMPONENTS.md` entry and mounting tests.
- **Layout variant `FillStretchRow`** — a `StretchRow` that claims the height
  its parent gives it (`height:100%; min-height:0`), the top of a fill chain
  that `FillColumn`'s `flex:1` cannot supply inside a block parent.
- **Layout variant `FixedHeightBox`** — a `Box` whose height is STATED (baked
  to `ScrubChart`'s `DEFAULT_CHART_HEIGHT`, 200px) rather than left to a parent
  fill/flex context, with `min-height:0` and `overflow:hidden` so a fill child
  absorbs it. Motivated by the thorcasting Payroll Simulator, whose chart cards
  are bounded to the app chart's height inside a content-sized page.
- **Text variants `SteadyMonoValue`, `SteadyMonoMeta` and `ReservedMonoMeta`**
  — mono readouts with an EXPLICIT line box, so two columns of them stay level
  whatever glyphs they hold, plus the reserved twin that holds its space and
  says nothing.
- **Button variants `PressableLabelButton`, `GlyphSlotGhostButton` and
  `ReservedGlyphSlotButton`**, and a new `plain-label` Button variant behind
  the first: a name that is also the select control — the button stripped back
  to its own text, taking the accent when `active` and struck through when it
  carries `data-struck`. The other two pin a glyph slot's box at 24px so its
  several states cannot change a column's height, hidden in the state that has
  no action to offer. **`plain-label` is a new variant VALUE and therefore a
  #2-Rule expansion — flagged for Peter's confirmation.**
- **`npm run adherence` — a per-component design-philosophy worklist**
  (`scripts/adherence.mjs`), refreshed after every commit into
  `docs/adherence/`. `health` ratchets fourteen repo-wide counters and says
  `inlineStyleSrc 65` without saying WHICH component owes what; this answers
  the other question, per component, as a worklist an agent takes one item off.
  Nine Tier-1 (mechanical, deterministic) rules, each citing the document it
  comes from: a Composite owning CSS, rendering intrinsic HTML, importing a
  third-party UI primitive or carrying an inline style; a depth header
  shallower than its own imports imply; a header with no canonical `(Depth N)`
  declaration or one whose kind and number contradict each other; helpers
  reaching the root barrel; a published component with no curried path; and
  exports no production consumer imports. Deliberately **not** a ratchet and
  with no baseline — Peter decides — so `--quiet` always exits 0 and nothing
  was bolted onto the script that gates merges in order to print something
  advisory.
- **The composition axiom and the push-back protocol are stated in the
  governing docs.** No component above Depth 1 contains CSS or intrinsic
  elements; it composes existing SUI components only. This release's
  `MutationSliders`, `RateGauge` and `TreeDiffChart` refactors below are that
  axiom applied, and the adherence worklist is how it is measured.
- **The 2026-09-16 variant expansion is audited against real consumers**
  (`docs/adherence/variant-audit-2026-09-16.md`): all 79 names that entered the
  published surface that day, each classified KEEP / KEEP-PENDING / DEPRECATE /
  MERGE against actual call sites in consumer repos rather than against a
  grep. The 14 DEPRECATE findings are marked below; one MERGE
  (fold `min-height:0` into `GrowBox`, retire `GrowFillBox`) is proposed only
  and deliberately not done, because 9 `GrowBox` call sites across consumers
  would change their automatic minimum size.

### Changed
- **`windowLabel` (`MutationSliders/rows.ts`) takes the window's own NOUN as a
  trailing, optional argument** (default `"dial"`, so every existing caller is
  unchanged). A row whose unit is a PAIR of dials announces `pairs 1–3 of 9`:
  its count is entities and the dials on screen number twice it, so the old
  noun would have been both wrong and a contradiction of the row's own
  "Next entity" control.
- **`rowLayout` (`MutationSliders/rows.ts`) takes the entity SLOT WIDTH as a
  trailing, optional argument** (`rowLayout(width, count, offset, adding, slot
  = DIAL_SLOT)`). Additive: every existing caller and every one of the module's
  existing assertions uses the four-argument form and keeps one dial's slot
  unchanged. `PairedMutationSliders` passes `2 * DIAL_SLOT`, so a two-dial-wide
  entity pages by whole pairs instead of by half of one.
- **`MutationSliders` now holds to the composition axiom: no CSS and no
  intrinsic elements above Depth 1** (Peter's ruling, 2026-09-17). Its private
  dial no longer renders two raw `<button>`s, an SVG overlay and the Kobalte
  root directly, and `MutationSliders.css` is gone — the drawing moved into the
  new `MarkedSlider` Primitive, the row's fill chain into `FillStretchRow`, the
  name toggle into `PressableLabelButton`, the readouts into the steady Text
  variants and the footer slot into the glyph-slot Button variants. The dial's
  geometry moved to `MarkedSlider/geometry.ts` beside the Primitive that paints
  it; the row's paging and pinning math is now `MutationSliders/rows.ts`.
  **The public API is unchanged** — `MutationSlidersProps`, `Entity`, `Domain`,
  `ChangeTone`, `MutationSliderLabels`, `createMutationSliders`,
  `NumberMutationSliders`, every callback and every behaviour, all pinned by
  the 219 existing tests, which pass unchanged apart from the CSS selectors
  they reach through.
- **`MutationSliders` is declared Depth 3**, which is what it always was by
  the rule now that its column is a real component boundary: the Composite
  holds a Depth-2 column holding a Depth-1 slider.
- **`RateGauge` and `TreeDiffChart` are honestly Depth 2 — internal
  refactor, no public API change.** Both were labelled Composite (Depth 2)
  while rendering raw `svg` / `path` / `text` / `foreignObject` / `div` and
  owning a CSS file as a "deliberate exception". Peter's 2026-09-17 ruling is
  that no component above Depth 1 contains anything but existing SUI
  components, so each chart's canvas moved into a **Structural Primitive
  (Depth 1)** beside it: `RateGauge/RateGaugeCanvas.tsx` +
  `RateGaugeCanvas.css` (was `RateGauge.css`) and
  `TreeDiffChart/TreeDiffCanvas.tsx` + `TreeDiffCanvas.css` (was
  `TreeDiffChart.css`). Each Composite now owns **zero CSS and zero intrinsic
  elements** and composes only SUI components — the canvas, plus `Tooltip` +
  the ellipsizing `Text` variant, plus `Legend` + `TightStack` for the tree
  diff. The ellipsize-and-tooltip label device is supplied INTO the canvas's
  `<foreignObject>` through a `renderLabel` slot, because a Primitive may not
  import the sibling `Tooltip` Primitive; that is ADR 0010's core/adapter
  split made structural, and the same seam as `ScrubChart`'s render
  callbacks. What stayed in each Composite is the orchestration a Composite
  is for: layout/highlight/legend derivation for the tree diff, and the whole
  of the WORDING (`formatAgainst`, `formatDelta`, the `aria-valuetext`
  announcement, and which callout lines are unbounded) for the gauge.
  **Nothing a consumer can see changed**: every prop, export, class name and
  rendered element is what 0.171.0 shipped, and RateGauge's 110 and
  TreeDiffChart's 65 existing tests pass unmodified. The two canvases are
  deliberately **not exported** — one consumer is a hypothetical seam, two is
  a real one (ADR 0010) — so they carry no barrel entry and no showcase of
  their own; the existing `rate-gauge` and `tree-diff-chart` showcases render
  them. The one DOM difference is internal: the tree diff's inert
  `div.sui-tree-diff__host` wrapper, which carried no CSS rule at all, is
  gone — the measured element is now the `TightStack` it used to wrap.

### Fixed
- **`RateGauge`'s collapsed callout fits its column — the ring shrinks first.**
  `metricsFor` (`RateGauge/geometry.ts`) sized the ring's width RESERVATION
  from `labelColumnWidth(labels)`, which is capped at `MAX_LABEL_WIDTH` (124),
  while the final label column took the UNCAPPED `wantedColumnWidth(labels)`.
  Where width was the binding constraint the ring therefore grew against a
  reservation smaller than the words needed, leaving the column short: the
  collapsed name `Scenario = Baseline` (~139 units) and a consumer's line-two
  sentence (~175 units) both wanted more than 124, and the callout truncated to
  `SCENARIO = BASE…` in a 420×580 card that had room to show it whole. When a
  `box` is given, the ring's budget is now reserved against the labels' own
  uncapped demand, so the ring cedes width to the column; the cap is scoped to
  the `box === undefined` default canvas, which has no box to bound it. **No
  public API change** — no prop, export or signature moved — and RateGauge's
  114 tests pass, including a geometry test pinning that exact box and label
  set and a mounting test asserting the callout's `foreignObject` is never
  narrower than its own measured text.
- **The adherence scanner counts only REAL JSX intrinsics, and only in
  component files.** The "intrinsic" rule matched `<lowercaseword` with a
  regex, which also fires on a generic type argument in TYPE position
  (`createSignal<readonly string[]>`, `Set<string>`) and on plain `.ts` helpers
  with no JSX at all, giving six components phantom findings (MutationSliders,
  TreeDiffChart, ExtractionBoard, OverflowNav, QuickFilter,
  ManagedListSection). It is now a real AST walk (the TypeScript compiler API,
  parsed as TSX) over `JsxOpeningElement`/`JsxSelfClosingElement`, restricted
  to `.tsx` component modules via a new `isJsxModulePath`. 392 open items /
  62 high → 385 / 55, and 245 modules still scan in well under a second.
- **The adherence scanner keys its file map by `<folder>/<basename>`, not by
  basename alone.** Three names are carried by a unit in more than one folder
  (`Grid`, `Tooltip`, `EllipsisText`), so a basename-keyed `Map` silently
  dropped one unit of each pair (last write winning) AND attached a non-unit
  file across folders — `Chart/Grid.css` landed on `Layout/Grid.tsx`, blaming a
  Depth-1 Primitive for another component's stylesheet. A test now asserts both
  units of each pair survive and that a stylesheet stays with its own folder.

### Deprecated
- **`TreeDiffChart`'s layout and frame GEOMETRY is deprecated at the root
  barrel — 14 names, marked and kept.** `computeTreeDiffLayout`,
  `TreeDiffLayoutInput`, `TreeDiffLayout`, `LayoutNode`, `LayoutEdge`,
  `LayoutBand`, `LayoutGuide`, `LayoutCaption`, `computeFrame`, `NARROW_AT`,
  `SPINE_AT`, `WIDE_AT`, `TreeDiffLayoutMode` and `Frame`. The 2026-09-17
  audit found no caller anywhere — not a consumer repo, not the
  `tree-diff-chart` showcase, not the Scenario Board bench, not
  `barrel.test.ts` — and they contradict the policy the release that published
  them settled twice: `RateGauge`'s geometry stayed private,
  `MutationSliders`' geometry became private, and `LevelsTimeline/index.ts`
  documents that a dev surface reaches `./geometry` directly. `Frame` is the
  sharpest case: `LevelsTimeline/geometry.ts` and `ScrubChart` define the same
  name internally, so publishing it here is one `export *` away from an
  ambiguous re-export that resolves to nothing, silently. There is **no public
  successor** and none is owed: `package.json` `exports` publishes the root,
  the themes and the CSS entries only, so a package consumer never had a route
  to these modules — an in-repo bench or showcase imports `./layout`,
  `./layout-types` or `./frame` relatively. This is phase 2 of
  add/deprecate/delete because they shipped in 0.171.0; **they are removed
  after 0.172.x.**

## 0.171.0 — 2026-09-16

### Added
- **`TreeDiffChart` promoted from the workshop bench to the catalog.** The
  two-sided diff of content-addressed scenario trees — baseline spine on the
  left, comparison on the right, a band per root entry between them, pruned
  `[SAME]` nodes, three width-driven layouts, paired highlight on
  `selectedId`, ellipsized `foreignObject` labels with a `Tooltip`, and the
  change-kind `Legend` — now exports from the barrel with a `COMPONENTS.md`
  entry and the curried variant `ScenarioTreeDiff`. **No prop signature
  changed**: `baseline`, `compare`, `bands`, `mode`, `selectedId`,
  `onNodeClick` and `legend` are exactly what they were on the bench, because
  thorcasting-ui is writing adapters against them. Factory:
  `createTreeDiffChart({ legend })` — `legend` is the only presentational
  prop the chart has, everything else being data or a callback, and
  `ScenarioTreeDiff` leaves it at the chart's data-derived default rather
  than pinning it (a pinned `true` would key an empty legend for entries
  without a `kind`). The root barrel now carries `TreeDiffChart`,
  `TreeDiffChartProps`, `TreeDiffRoot`, `TreeDiffBand`, `TreeDiffChild`,
  `TreeDiffEntry`, `TreeDiffMode` (plus `TreeDiffSide`, `TreeDiffKind`, the
  `kind` helpers and the synthetic spine ids), and
  `TreeDiffChart/barrel.test.ts` pins that contract at the PACKAGE ROOT so an
  ambiguous `export *` — which resolves to nothing, silently — fails a test
  rather than a consumer's build. The bench `workshop:tree-diff-chart` is
  removed now that the component ships.
- **`TreeDiffChart` takes an optional per-entry `kind`.**
  `TreeDiffEntry.kind` is `"unchanged"` | `"changed"` | `"added"` |
  `"removed"`, supplied by the consumer and never inferred by the chart. It
  paints the node outline, every edge pointing *at* that node, and that
  edge's arrowhead, from `--sui-*` tone tokens (muted / accent / success /
  danger), and emits `data-kind` alongside `sui-tree-diff__node--kind-*` and
  `sui-tree-diff__edge--kind-*`. A `Legend` keyed to the same tokens renders
  the kinds actually present — on by default whenever any entry carries a
  `kind`, off otherwise, and suppressible with `legend={false}`. Entries
  without `kind` render exactly as before. New exported type `TreeDiffKind`
  and pure helpers `KINDS`, `kindColor`, `kindLabel`, `kindLegendItems`,
  `presentKinds`.
- **`EllipsizedNodeLabel` Text variant.** Single-line truncating label for a
  fixed-width slot whose width comes from the parent rather than the text —
  the diagram-node case. Unlike `EllipsizedTitle` it needs no flex parent,
  and unlike `EllipsizedChipLabel` it is a block, so `text-overflow`
  actually applies.
- **`DagSvgEdge` takes an optional `dataKind`** (internal `dag-svg`), emitted
  verbatim as `data-kind` so a chart painting edges by a caller-supplied
  category can read it from the DOM instead of parsing the class string.
- **`LevelsTimeline` promoted from the workshop bench to the catalog.** A time
  chart of numeric LEVELS: a rail per `value` on a real value axis, as thick as
  the count holding it, with Sankey flow ribbons wherever a count moves between
  two of them — and one-ended flows (arrival, departure) so no rail ever thins
  silently. Numbered flags above the plot for the consumer's mutations, a muted
  dropline at every other change, a hover crosshair and readout, and an
  optional `onPick` that reports the month under the pointer. Now with a
  VISIBLE value axis in a left gutter (nice 1/2/5 ticks from `Chart/scales`,
  labelled with the consumer's `formatValue`, the gutter sized from the longest
  label), bands CENTRED on their value and capped at ten px, and
  `valueDomain?` to pin the y range so rails hold still while one value moves.
  The model is generic — the component holds no domain nouns, units or
  currency. Exports from the barrel with a dedicated showcase, a
  `COMPONENTS.md` entry and the curried variant `LevelsRailChart` (plain
  numbers). Factory: `createLevelsTimeline({ formatValue })`; everything else
  stays data at the call site. Exported types: `LevelsTimelineProps`,
  `LevelsTimelineOverrides`, `LevelsTimelineDataProps`, the data types `Level`,
  `CountPoint`, `Transfer`, `Mutation`, `TimeDomain`, `TimeValue`, and
  `timeOf`.
- **`MutationSliders` promoted from the workshop bench to the catalog.** A row
  of vertical prior-vs-future dials, one per named entity: the shaded allowed
  range on a shared track, a muted prior arrowhead and an accent future one
  meeting nose to nose, a toned change line between them and the signed delta
  as a figure. Three presences — present, removed (`value: null`) and new
  (`old: null`) — each with its own shape rather than one nullable flag. The
  range is the clamp: nothing is drawn, announced or emitted outside it. It
  measures itself in both directions, paging by one dial and never below one
  when the row is too narrow, and lengthening the track to fill a sized card.
  Clicking two names pins them: they level up to the highest among them and
  then drag together, each stopping at its own ceiling. Now exports from the
  barrel with a dedicated showcase, a `COMPONENTS.md` entry and the curried
  variant `NumberMutationSliders` (plain locale-grouped numbers, neutral
  verbs, no grid). Factory: `createMutationSliders({ format, labels, snap })` —
  the unit, the vocabulary and the grid are properties of the consumer's
  world; `entities`, `domain`, the selection and every callback stay data at
  the call site. Exported types: `MutationSlidersProps`,
  `MutationSlidersOverrides`, `MutationSlidersDataProps`,
  `MutationSliderLabels`, `Entity`, `Domain`, `ChangeTone`, plus the qualified
  aliases `MutationEntity` and `MutationSlidersDomain`.
- **`MutationSliders` takes the consumer's own vocabulary through `labels`.**
  `labels.remove`, `labels.restore` and `labels.new` default to `"Remove"` /
  `"Restore"` / `"New"`, and a partial object fills only the gaps it leaves —
  so a consumer whose entities are people passes
  `{ remove: "Terminate", new: "new hire" }` and the component itself stays
  free of any domain's words. Additive: the defaults are what the component
  said before in substance, and no existing prop changed shape.
- **`RateGauge` promoted from the workshop bench to the catalog.** The
  right-facing half-ring dial — zoned ring, dashed reference needle, capped
  value needle, delta brace and sector, and elbow-leader HUD callouts — now
  exports from the barrel with a dedicated showcase, a `COMPONENTS.md` entry
  and the curried variant `RateDial` (plain numbers against zero). Zero is
  always the horizontal and the tone follows the band the needle stands in.
  Factory: `createRateGauge({ baselineLabel, formatAgainst, formatDelta })` —
  the wording is presentational and curries once at the consumer's layer;
  `domain`, `baseline`, `value`, `label` and `caution` stay data at the call
  site.

### Changed
- **`EllipsizedHudCaption` and `EllipsizedNodeLabel` are two roles, not one
  duplicate.** With PR #138 merged the two ellipsizing SVG-label Text variants
  could finally be compared: the HUD caption is an uppercase, 0.5px-tracked
  11px `<span>` taking `color: inherit` so it wears the tone of the callout it
  hangs off (`RateGauge`), and the node label is a plain-case 12px `<div>` at
  `width: 100%`, centred inside a node box and painting in the `label` colour
  (`TreeDiffChart`). Uppercase plus tracking is a visible typographic role and
  the colour inheritance is load-bearing, so unifying them would have changed
  `RateGauge`'s render. Both keep their names, neither becomes an alias, the
  merge TODO in `Text/variants.ts` is gone, and each variant's doc now says
  what distinguishes it from the other so the question is not re-derived.
- **`MutationSliders` says nothing domain-specific of its own, and is split at
  the seam.** Every "pay", "salary", "hire", "terminate" and currency is gone
  from the component, its geometry and its CSS: the model is entities with a
  prior amount, a future amount, an allowed range and a presence, and the
  three words that carry a consumer's meaning moved to the `labels` prop. One
  entity's column is now a private `MutationDial` (`dial.tsx`) reporting where
  its thumb went in three phases (`drag` / `commit` / `step`), so the row owns
  paging, selection and the pin fan-out and the dial owns one column's DOM and
  its own measurement. Behaviour and the public prop names are unchanged; the
  folder's ~30 `geometry.ts` FUNCTIONS are now private; its three types stay
  public under their plain names (`Entity`, `Domain`, `ChangeTone`), with
  `MutationEntity` and `MutationSlidersDomain` alongside as aliases. Verified
  that none of the three collides with another barrel, because an ambiguous
  `export *` resolves to nothing at all.
- **`RateGauge` says nothing domain-specific of its own.** The component
  shipped with "breakeven", "payroll" and a currency baked into the sentences
  it built around the consumer's numbers. `format` (which nothing read) and
  `formatMagnitude` are replaced by `formatAgainst(value)` and
  `formatDelta(delta)`, which return the WHOLE second line of a callout and
  the WHOLE brace line respectively — so a consumer's "$60k/yr over breakeven"
  and "$20k/yr to payroll" are theirs, and the generic defaults print a plain
  grouped number ("at zero" for zero). `comfortable` is renamed `caution`
  ("positive values below this read as caution"), `baselineLabel` now defaults
  to `"Reference"`, and the announcement's band phrases name the bands rather
  than a comfort level. The folder's ~20 `geometry.ts` exports stay private;
  the barrel publishes `RateGauge`, `createRateGauge`, `RateDial`, the
  props/Overrides/DataProps types and `RateGaugeDomain`.

### Fixed
- **A popover no longer paints UNDER a modal.** `Select`'s listbox, and the
  same bug in `Combobox` and `Tooltip` before it bit a consumer: the portalled
  overlay sat below a dialog it was opened from. All three now stack above it.
- **`ScrubChart` measures itself honestly.** The fill height is measured on
  mount rather than only when the resize observer next fires, a zero-sized box
  is no longer treated as a measurement, and the test sizer tears down through
  `restore()`.
- **`TreeDiffChart` node labels no longer overflow the node box.** A label is
  consumer data of unknown length, so a long one (`Bookkeeping retainer`)
  spilled past the box edges as raw SVG `<text>`. Consumer-supplied labels
  now render as HTML in a `<foreignObject>` clamped to the box, ellipsizing
  at its edge with the full value in a `Tooltip`; boxes did not grow and all
  three layout modes are unchanged. Labels the chart mints (`commit`,
  `root tree`, `[SAME]`) and the fixed-width hash line stay SVG text. Every
  CSS rule that tinted a label now sets `color` as well as `fill`, since
  HTML text does not take `fill`.

## 0.170.1

### Fixed
- **`ScrubChart` gridlines and highlight bands paint UNDER the data again.**
  The component renders both chrome layers before `renderChart` to put them
  below the plot, but document order never carried it: both layers are
  `position: absolute` and every consumer's chart `<svg>` is `position:
  static`, and CSS paints a positioned element above static in-flow content
  whatever the document order. So every gridline cut every series line, on
  every ScrubChart. Both layers now state `z-index: -1`. The frame already
  isolates, so they paint above the frame's own background and below its
  in-flow children, and a consumer needs no `position` rule of its own. A
  gridline still reads THROUGH a translucent band fill, which is wanted; it
  stops cutting the opaque lines (dside #49207).

## 0.170.0

### Fixed
- **`ScrubChart` paints its first frame at the real frame width.** The width
  signal seeds at 1200 and the `ResizeObserver` defers even its first reading
  to the next animation frame. The SVGs state a `viewBox` in chart units with
  `preserveAspectRatio="none"`, so the first paint stretched 1200 units over
  the real width: the y-axis column and the right label gutter drew scaled for
  one frame, then snapped. The chart now reads the frame width once in
  `onMount`, before the first paint, and the observer takes over from there. A
  host that remounts the chart per route no longer sees the flicker and needs
  no width cache (dside #45152).
- **`ScrubChart` derives its default `yTickCount` from the plot height.** The
  fitted domain snaps with `nice(tickCount)`, and the count was a constant
  5, so the expand chevron took the chart from 200px to 480px and the axis
  kept the same snap: on a $0 to $161.5k extent, 35% of the plot held no
  data at both heights. The default is now one tick per 40px of plot height
  at the TARGET chart height (5 on the default 200px chart, 12 at 480px), so
  the expanded chart snaps to a finer step and the empty share drops to 19%.
  An explicit `yTickCount` holds at every height. `CashflowScrubChart` now
  forwards `yTickCount`, which its wrapper had dropped, so a consumer can
  override the derived count (dside #49171).

### Added
- **`TreeDiffChart` (workshop bench + showcase, not yet exported from the
  barrel).** A new Primitive that draws a pre-computed diff of two scenario
  trees: the baseline root on the left, the comparison root on the right, one
  band per root entry between them, and a pruned `[SAME]` node for every
  identical entry. The consumer computes the diff and passes bands; the chart
  owns layout, routing and paint. Ported from the thorcasting Scenario Tree
  Explorer prototype. Three layouts follow the container width: narrow (two
  columns, one row per line), compact (one chip per root, a trunk per side),
  and wide (a spine of head, commit and root tree per side). `selectedId`
  lights a pair: the clicked node, its counterpart on the other side, the
  chain to the spine, and what a selected group holds; the rest dims. Lives
  on bench `workshop:tree-diff-chart` and showcase `tree-diff-chart` until
  promotion (dside #49153).

## 0.169.0

### Added
- **`ScrubChart` gains a mark vocabulary: `ScrubChartReferenceLine`,
  `ScrubChartBand`, `ScrubChartLabels`, `ScrubChartCrosshair`,
  `ScrubChartTooltip` and `createScrubChartEmphasis`.** ADR 0010 decides that
  a mark is two modules: a pure core that takes explicit geometry and returns
  data, and one thin adapter per chart context. Each `ScrubChart` adapter takes
  the render context as a `ctx` prop, reads `cellToX`, `yToPlot` and the plot
  edges from it, and calls the same core `Chart` uses. A consumer that drew a
  rule, a band, a label ladder or a crosshair by hand inside `renderChart` can
  compose these instead. `CashflowScrubChart` now does, with byte-identical
  props.

  ```tsx
  renderChart={(ctx) => (
    <svg>
      <ScrubChartReferenceLine ctx={ctx} value={0} class="my-chart__zero" />
    </svg>
  )}
  ```

- **`Chart` gains `DeviationBand` and `ChartLabels`.** `DeviationBand` fills
  between a series and a reference, split by sign; the classes for each sign
  are the caller's. `ChartLabels` runs the label ladder against the plot and
  draws the survivors. `ReferenceLine`, `Crosshair` and `ChartTooltip` now call
  the shared cores. Their output does not change.

- **`ScrubChart` owns the plot clip.** The render context carries
  `clip.plotPathUrl`, a ready `url(#id)` for a `<clipPath>` ScrubChart renders
  itself. Put it on `clip-path` and the group clips to the plot rect, with no
  vertical inflation.

- **`ScrubChartMarker` is ScrubChart's first marker type: `index`, `value`,
  `label`, `class`.** `value` is in y-domain units, the same domain `yToPlot`
  consumes. `CashflowChartMarker` extends it and keeps `valueCents` as its own
  spelling. When a caller sets both, `valueCents` wins, because it names its
  unit.

- **`ScrubChartContext.liveHoverIndex` is the hover signal's own accessor,
  present in all three render slots.** `hoverIndex` stays `null` outside
  `renderHoverOverlay`, so `renderChart` still does not re-run on pointer move.
  A slot that wants the live value calls `liveHoverIndex()` inside its own JSX
  or memo, and subscribes only there.

- **A vertical `ReferenceLine` draws its label.** The caption sits at the top
  of the plot, centred on the rule, clamped 18px inside each plot edge. The
  rule top drops 15px only when a caption draws. A horizontal rule does not
  change.

- **`ReferenceLine` and `PointSeries` take a `class` prop.** Each appends the
  caller class to its BEM root group, the same as the other plottable children.

- **A `CashflowScrubChart` `"rule"` marker draws a dot when it carries a
  `valueCents`, so one marker can mark where a vertical rule crosses a
  value.** The rule gives the dot its x and `valueCents` gives it its y, so a
  rule and a `horizontalMarkers` line at the same value meet on the dot. One
  marker describes one event, so the rule and its dot stay one marker instead
  of two objects a consumer must keep in step. A rule with no `valueCents`
  renders exactly as before.

  The dot is decoration and stays decoration. It gets no `role`, no
  `tabIndex`, no hit rect and no `onMarkerClick` path, and it carries
  `pointer-events: none`, so it never becomes a tab stop, never takes a click
  and never blocks the scrub gesture under it. The `"flag"` variant does not
  change. The dot takes the panel colour as its fill and the accent colour as
  a 2px stroke, through `--sui-cashflow-rule-dot-fill` and
  `--sui-cashflow-rule-dot-stroke`.

  The `"rule"` renderer moved to `ruleMarker.tsx`, because
  `CashflowScrubChart.tsx` is already past the 500-line guidance.

### Changed
- **The `CashflowScrubChart` hover tooltip flips on its measured width, not
  on a midpoint test.** It no longer clips at a plot edge. The rows do not
  change.

- **The label ladder, its box geometry, the gutter packer and
  `buildDeviationBand` moved from `CashflowScrubChart/` to `Chart/`.** They
  are the cores the new adapters call. `CashflowLabelZone` is now an alias of
  `LabelZone`. No public prop changes.

### Fixed
- **`AreaSeries` closes its fill at the drawn line's ends.** A trailing or
  leading datum with a NaN `y` no longer extends the fill past the line. The
  closing loop uses the same missing-point test as the top edge, with the same
  `skipMissing`.

- **The right label gutter packs against the rows it draws.** The packer tests
  each candidate box against the boxes already drawn, so a label with a free
  row under it is no longer dropped. The gutter, the row pitch and the row cap
  keep their numbers.

## 0.168.0

### Added
- **`DropdownItem` takes a `reason`, and `Dropdown` takes an
  `onDisabledSelect`, so a refused row can explain itself and a refused pick
  reaches the consumer.** `reason` says why the row reads as it does. The row
  carries it as the native `title`, so a mouse user reads it on hover, and it
  also points `aria-describedby` at a `sui-sr-only` element holding the same
  text, so a keyboard user and a touch user get it as well — a `title` alone
  reaches neither. That element sits in a holder beside the listbox, not inside
  the row, because a child of the button joins the row's accessible name, and a
  `listbox` owns `option` elements only. A row without a `reason` emits neither
  attribute. `reason` is independent of `disabled`, so
  an available row may carry one.

  `onDisabledSelect` fires when the user activates a disabled row, by click or
  by Enter/Space, and receives the item. The refusal itself does not change:
  no `onChange` fires and the menu stays open. Without the prop the pick is
  swallowed, exactly as before. A consumer that set the `title` itself with a
  delegated `mouseover` listener can drop that workaround.

## 0.167.0

### Added
- **`DropdownItem` takes a `disabled` flag, so a row can read as unavailable.**
  Set `disabled: true` and the whole row dims — the label and the indicator
  together, through `--sui-text-muted` plus a lower opacity. The opacity is
  what keeps a disabled row distinct from a row whose own accent is that same
  muted token. The row reports `aria-disabled="true"` and carries the class
  `sui-dropdown__item--disabled`. A click or an Enter/Space on it fires no
  `onChange` and leaves the menu open. ArrowUp, ArrowDown, Home and End step
  over it, so a disabled row never takes the roving tab stop; Home and End land
  on the first and the last row the user can choose. The search stops at each
  end of the list, so an all-disabled list keeps the focus where it is instead
  of looping. A consumer that faked this with a sentinel colour and a `:has()`
  rule can drop that workaround.

## 0.166.0

### Added
- **`Dropdown` takes a `trigger` render prop, so a consumer draws its own
  trigger.** The default trigger is a hard-coded `<button>`, and a `<button>`
  cannot hold an `<input>`: that markup is invalid, and the button's own click
  handler receives every click meant to place the caret. Pass a
  `trigger={(state) => …}` function and `Dropdown` renders a
  `<div role="combobox">` in its place. The div keeps the ARIA wiring and the
  arrow keys, and binds no click of its own, so every click reaches the
  element the consumer drew. The state object carries `open`, `selected`,
  `toggle`, `openMenu` and `close`, so the consumer decides what opens the
  menu — a caret, a pencil, or nothing. The new `DropdownTriggerState` type
  exports beside `DropdownProps` and `DropdownItem`.

  Three behaviours change only when a `trigger` is present. `toggle` and
  `openMenu` open the menu with no option focused, so the menu no longer blurs
  an input mid-typing; ArrowUp and ArrowDown still open the menu and focus a
  row. `Dropdown` records the focused element when the menu opens and restores
  it on every close path, so a consumer must not refocus in its own
  `onChange`. Escape closes the menu while the menu is open, and reaches the
  consumer once the menu is closed, where it can mean "revert the edit". Enter
  stays unclaimed, and an `<input>` inside an ancestor `<form>` still submits
  that form.

  With `trigger` absent, `Dropdown` renders the same button as before.

## 0.165.0

### Removed
- **`Icon` drops the `reset` glyph.** 0.164.0 added `undo` and `reset`
  together. `reset` leaves the set again: its name told a reader what the
  control does, not what the mark draws, and its near-closed ring sat too close
  to `refresh` at 16px. The name leaves the `IconName` union, `ICON_PATHS` and
  the `actions` group, so `name="reset"` is now a type error. `undo` and
  `refresh` both remain, and neither one is redrawn. Reach for `refresh` when a
  control fetches the data again, and for `undo` when a control steps back
  through a history.

## 0.164.0

### Added
- **`PopoverMenu` marks the current item, and `OverflowNav` keeps that mark on
  a collapsed tab.** `PopoverMenuItem` takes an optional `active` field.

  ```tsx
  <PopoverMenu items={[
    { id: "cashflow", label: "Cashflow", active: true },
    { id: "runway", label: "Runway" },
  ]} onSelect={go} />
  ```

  The marked row renders `sui-popover-menu__item--active` and carries
  `aria-current="true"`, so a reader on a screen reader hears which row the
  page is on. The row reuses the `Dropdown` row treatment — a tinted accent
  background, `rgba(var(--sui-accent-rgb), 0.15)`, and `var(--sui-accent)`
  text — so both menus mark the current item the same way.

  `OverflowNav` carries `active` through its spill map. A nav tab draws its
  selected state on the bar, but once the bar ran out of room the tab collapsed
  into the kebab menu and the state DISAPPEARED, so a reader on a narrow window
  could not tell which page they were on. The collapsed tab now keeps its mark
  inside the menu. Leave `active` unset and the row is what it was.

- **`Icon` draws two new glyphs, `undo` and `reset`.** Both join the `actions`
  group, so the gallery shows them. The set now holds three round-ish marks,
  and each one carries its own silhouette at 16px: `refresh` keeps two arcs and
  two arrowheads and reads as a repeating cycle; `reset` draws a near-closed
  ring with ONE arrowhead and reads as a return to the start; `undo` draws no
  ring at all, but an open hook whose shaft runs left along the top with the
  arrowhead at the left end. Reach for `reset` when a control restores a
  starting value, and for `undo` when a control steps back through a history.
  `refresh` is unchanged, and a test now locks its path.

### Fixed
- **`Slider` mounts under jsdom 30, and SUI ships the shim that mounts it.**
  Kobalte writes `left: calc(NaN%)` on a thumb's FIRST render: the thumbs
  register in a `createEffect` that runs AFTER the style getter, so `index()`
  is still `-1`, `values()[-1]` is `undefined`, and `undefined - min` is `NaN`.
  A browser drops that declaration and draws the slider correctly. jsdom 30
  (css-tree 3.2.1) throws `SyntaxError: ")" is expected` instead, so every
  test that mounts a Slider fails.

  **Add the shim to your Vitest `setupFiles`, then delete your Slider stubs.**

  ```ts
  // vitest.config.ts
  test: {
    setupFiles: ["@primestageprime/solid-ui-components/testing/jsdom-nan-shim"],
  }
  ```

  The `./testing/jsdom-nan-shim` subpath ships as TypeScript SOURCE, not as a
  build entry, so your own test pipeline compiles it beside the rest of your
  setup. The shim wraps `CSSStyleDeclaration.prototype.setProperty` and drops
  ONLY a declaration whose value carries `NaN`. Every other value reaches jsdom
  unchanged and keeps whatever verdict jsdom gives it, so a test that writes
  real garbage CSS still fails. The import installs the shim for its side
  effect; `installNaNDeclarationShim()` is exported as well and returns a
  function that restores the original `setProperty`.

  SUI's Slider is not the cause. It forwards `min`, `max`, `value` and `step`
  to Kobalte unchanged and does no arithmetic of its own. SUI's browser build
  also leaves Kobalte external on purpose, so no patch of the dependency can
  reach a consumer — a test-setup shim is the only place the fix fits. Delete
  the `setupFiles` entry when Kobalte reads the thumb index before the style
  getter, or when jsdom drops an invalid declaration again.

### Changed
- **SUI runs its own tests on jsdom 30.** The devDependency moves from the 26.x
  line to `^30.0.1`. It is a devDependency, so no consumer sees it. `Table`'s
  test now accepts jsdom 30's normalised `min-height`, and
  `SliderPointer.test.tsx` covers the pointer drag, the snap to `step` and the
  clamp at `min` and `max` — the paths that need a real thumb mount, and that
  the jsdom failure had kept untested.

## 0.163.0

### Changed
- **`ScrubChart`'s frame is now the component's stacking root.**
  `.sui-scrub-chart__frame` takes `isolation: isolate`, so every level the
  component states stays inside the frame. The corner buttons state
  `z-index: 2`, and that number used to LEAK: neither the root
  (`overflow: hidden` alone makes no stacking context) nor the frame
  (`position: relative` at the auto level makes none either) contained it, so
  the buttons competed in whatever stacking context an ancestor in the host
  page happened to make. A consumer that drew its own control beside the chart
  at level 2 found DOM order deciding between the two. It cannot now.

  Nothing inside the frame changes rank. The corners still paint over the
  highlight bands, the gridlines, the `renderChart` series, the axis tick
  labels, the window band and the pan overlay, and
  `.sui-cashflow-scrub-chart__hover-tooltip` still keeps the top over both.
  `isolation` and not `z-index: 0`, so the frame makes the context without
  entering the parent's own level ordering.

- **`ScrubChart`'s corner buttons float above the chart and carry a resting
  scrim.** Both controls — the y-fit toggle on the left, the expand chevron on
  the right — now paint at `z-index: 2` on the shared
  `.sui-scrub-chart__corner` rule, above every layer of the frame: the
  highlight bands, the gridlines, the `renderChart` series, the axis tick
  labels, the window band and the pan overlay. Each of those layers paints at
  the auto level, so DOM order alone decided the winner and a consumer's own
  positioned layer could cover a button.

  The button also draws a scrim at REST, not on hover alone. Below roughly a
  160px frame width a corner button lands on the last x tick label. That
  overlap is ACCEPTED — neither control reserves space, moves or hides — so the
  button has to win it and stay readable. The same `::after` that carries the
  hover border now paints `var(--sui-bg-base, var(--sui-bg-elevated))` beneath
  the glyph, which matches the chart surface around it. Hover keeps the accent
  border as the stronger state, and `:focus-visible` keeps its ring.

  One shared rule serves both buttons, so the chevron and the toggle still read
  as one pair. `.sui-scrub-chart__y-fit-btn` and `.sui-scrub-chart__expand-btn`
  stay in the markup as the hook a consumer overrides one button with, and
  still style nothing themselves.

### Added
- **`Slider` takes `valueLabel`, so a caller can draw the readout itself.** The
  node replaces the value node — the value label, or the `editable` field. The
  caption, the label line and the track stay SUI's.

  ```tsx
  <Slider label="Annual discount" value={percent()} onChange={setPercent}
          min={0} max={20} format={(n) => `${n}% a year`}
          valueLabel={<DiscountFigures percent={percent()} onPercent={setPercent} />} />
  ```

  One value can have more than one honest reading, and SUI printed exactly one
  figure. An annual discount reads as `9%`, as `$136/mo` and as `$1,627.08/yr`:
  the percent moves the track, the monthly figure compares against the monthly
  plan, and the yearly figure is what the customer is charged. A coach who knows
  they want `$1,627.08` types that figure rather than hunting for the percent
  that produces it, so all three have to stay typeable. A `format` that returns
  the whole composite string cannot do that — on focus the field swaps to the
  raw number and commits one float, so two of the three readings go read-only.
  The caller now draws each field inside the node and owns each parse.

  **`editable` beside `valueLabel` is a COMPILE error**, not a runtime warning.
  `SliderProps` is a union of the two readout shapes, the way `ComboboxProps`
  narrows on `multiple`. SUI cannot draw a field in a place it gave away, and a
  warning would hide the mistake until the page ran. `SliderDataProps` omits
  through each member, so a curried variant keeps the same rule.

  `format` still governs the thumb. A node changes what a reader SEES, not what
  the thumb is worth, so `aria-valuetext` still announces `format(value)`.

  The label line stays ONE flex row. It takes `min-width: 0`, so the caller's
  node can shrink inside the column; the node lays out and wraps its own
  figures. No existing slider changes shape.

- **`ScrubChart` owns the expand chevron, and `CashflowScrubChart` forwards
  it.** `chartHeightExpanded` is the master switch: set it and the chart draws
  a chevron in the bottom-RIGHT corner of the frame, and a click moves the
  frame between `chartHeight` and that height.

  ```tsx
  <CashflowScrubChart cells={cells} selected={idx()} onScrub={setIdx}
                      chartHeight={200}
                      chartHeightExpanded={480} />
  ```

  A host used to build this control itself, on top of the plain `chartHeight`
  number: its own button, its own boolean and its own height arithmetic on
  every page that drew a chart. Two props replace all of it. Leave
  `chartHeightExpanded` unset and nothing changes for an existing caller — no
  chevron, and the height it asked for.

  `expanded` and `onExpandedChange` make the control controlled. Omit
  `expanded` and ScrubChart owns the signal, starting COLLAPSED, the way
  `yScaleMode` works; `onExpandedChange` reports every click either way.

  `expandTransition` states the time the frame takes to reach the other
  height, 240 ms by default and `false` to jump. ONE height accessor drives
  the plot span, the axis rows, the window band and the `viewBox` together, so
  the whole chart eases with the frame instead of jumping inside it. A reader
  who sets `prefers-reduced-motion: reduce` gets the new height at once.

  The chevron mirrors the y-fit button across the frame: same size, same
  inset, same bare glyph, same line on the x-axis row. Only the edge differs,
  so a chart that draws both keeps the two apart. Both buttons now take the
  shared classes `.sui-scrub-chart__corner` and `.sui-scrub-chart__corner-btn`,
  and each keeps a name of its own — `.sui-scrub-chart__y-fit-btn` and
  `.sui-scrub-chart__expand-btn` — as the hook a consumer overrides one button
  with.

- **`ScrubChart` takes a `yFitBounds` prop, and `CashflowScrubChart` forwards
  it.** The prop names the edges the fitted y-domain always includes, one entry
  per y-scale mode.

  ```tsx
  <ScrubChart cells={cells} renderChart={draw}
              yFitDomain={positionExtent}
              yFitBounds={{ visible: { min: 0 }, series: { min: 0 } }} />
  ```

  The rule is INCLUDE AT LEAST, never override: the low end takes the lesser of
  the fitted min and `min`, and the high end takes the greater of the fitted max
  and `max`. A series of 300..900 bounded at `{ min: 0 }` draws 0..900, and the
  same bound on a series of -50..900 draws -50..900 — the day in the red keeps
  its place on the plot.

  That is the whole difference from `yFitPin`, which stays the prop for an edge
  that must hold at an exact value. A pin OVERRIDES the edge, so a pinned floor
  of 0 clips a deficit away; a bound gives ground to the data instead. Use the
  pin for an axis that may not move, and the bound for a zero line that must
  stay in view.

  The bound applies LAST, after `yFitMargin` and after the `nice()` snap, so a
  bound of 0 puts the floor on exactly zero while the opposite end keeps its
  round ticks. A mode with no entry keeps the domain it fitted.

- **`CashflowScrubChart` forwards the `ScrubChart` y-fit props.** The wrapper
  declares its own props and renders `ScrubChart` with an explicit list, so a
  host that draws every chart through it could not reach the y-axis fit
  toggle at all.

  ```tsx
  <CashflowScrubChart cells={cells} selected={idx()} onScrub={setIdx}
                      yMin={0}
                      yFitDomain={(from, to) => balanceExtent(from, to)} />
  ```

  `yFitDomain`, `yFitMargin`, `yFitTransition`, `yScaleMode`,
  `onYScaleModeChange` and `yAxisWidth` now reach the inner chart unchanged.
  Each takes its type from `ScrubChartProps` through an indexed access, so the
  wrapper cannot drift from the chart it wraps. The callback states the
  balance extent of an INCLUSIVE cell range, in cents, because the chart draws
  the line itself and never reports what it drew.

  The fitted domain OUTRANKS `yMin`, `yMax` and `yPadFraction`. Those three
  still compute a domain, and that domain stays the FALLBACK: it applies
  whenever the callback is absent, or returns `null` for the range it is asked
  about. A caller that sets none of the six props keeps the chart it had.

  `yAxisWidth` is in the set for one reason. ScrubChart measures the y-axis
  column from the formatted labels and, with `yFitDomain` set, widens that
  default until the toggle button fits — so a host that cannot state the width
  cannot correct a clipped button. `yFitBounds` forwards too, per the entry
  above. `yFitPin` is not forwarded yet.

- **`SliderField` — the editable readout, exported, with the unit split away
  from the number.** `Slider`'s `editable` path drew a field that held the whole
  formatted string. A caller drawing a `valueLabel` node needs one field per
  figure and had to hand-roll the focus swap, the width and the commit. The
  field now ships.

  ```tsx
  import { SliderField } from "@primestageprime/solid-ui-components";

  // Only "132.61" is typeable. The "$" and the "/mo" stand beside it.
  <SliderField label="Price per month" prefix="$" suffix="/mo"
               value={amount(monthly())} onCommit={(text) => setPercent(fromMonthly(text))} />
  ```

  **It owns the interaction, never the meaning.** The focus swap, the width, the
  commit on Enter and on blur, and the revert on Escape are the field's. The
  parse, the clamp and the map back to the value are the caller's. The field
  never reads the slider's own `min`, `max` or `step`: a `$132.61/mo` figure and
  the `11%` the track moves have different domains, so one parse would be right
  for one figure and wrong for the other.

  **The input holds only the number.** `prefix` and `suffix` render as static
  text either side of it, and the three parts read as ONE unbroken string — one
  font, one size, one baseline, no gap. The border, the padding, the hover and
  the focus sit on the GROUP, because the input's own horizontal padding would
  open a hole between the number and its suffix. The group is a `<label>`, so a
  press on the `$` or the `/mo` focuses the number.

  With no prefix and no suffix the field is what it always was, and `Slider
  editable` passes neither. A test renders the built-in path beside a bare
  `SliderField` and compares the markup of the two.

  **Two edges the types do not catch, now documented.** The first is the
  DOUBLED AFFIX: `value` carries the number part once `prefix` or `suffix` is
  set, and nothing type-checks that split. A caller whose own formatter already
  prints the sign passes `"$1,627.08"`, sets `prefix="$"`, and the field draws
  `$$1,627.08`. A test that asserts each readout string carries no `"$"` and no
  `"/"` at all catches whichever affix doubles.

  The second is that **the caller owns parse, clamp, snap and the empty case.**
  The field clamps nothing and snaps nothing on purpose, because a `$/mo`
  figure has a different domain from the `%` the track moves. The consequence
  is the caller's: on a `$50–$250 step $5` slider, a coach who types `137` gets
  `137` — a value the control could never produce, and one that looks entirely
  plausible on screen and in a forecast. The empty field is worse, because it
  fails SILENTLY: `Number("")` is `0`, so an emptied field commits a real zero
  rather than doing nothing. `Slider`'s own `editable` path commits only a
  finite parse; a caller that wires its own `onCommit` inherits none of that
  guard. The `valueLabel` showcase now numbers all four steps in one handler,
  because a reader copies the handler rather than the prose.

### Fixed
- **The editable readout no longer clips its last character.** `$132.61/mo`
  rendered with the `o` cut in half and `$1,591.32/yr` lost the `r`. The field
  sized itself with the `size` attribute, which counts CHARACTERS: the UA
  multiplies `size` by the AVERAGE character width, so any string whose glyphs
  run wider than that average overflowed the box.

  Width now comes from a MIRROR. The group holds a hidden span carrying the same
  text in the same font, and the input lies over it in the same `inline-grid`
  cell, so the cell measures the real glyphs. It is exact in a proportional font
  as well as a monospace one, because nothing counts characters. `size="1"`
  stays as a floor, otherwise a text input's intrinsic default of 20 characters
  would win the cell. The mirror carries the text the input SHOWS, so the field
  grows and shrinks on every keystroke and does not jump on focus.

## 0.162.0

### Added
- **`Slider` takes an `editable` prop and turns the value readout into a text
  field.** Off by default, so an existing slider renders exactly the markup it
  rendered before.

  ```tsx
  <Slider label="Months to sample" value={months()} onChange={setMonths}
          min={3} max={24} step={1} editable />
  ```

  The field shows `format(value)` at rest and the RAW number while focused, so
  a reader sees the unit and a typist sees only what they must retype. Enter or
  blur commits: the text is clamped to `[min, max]` and snapped to the nearest
  `step` counted from `min`, so a typed value lands on the same grid the drag
  handle lands on. Text that is not a number is dropped and the field returns
  to the current value. The input is `type="text"`, not `type="number"`, so the
  browser draws no spinner arrows beside a control that already has a track.

- **`ScrubChart` takes a y-axis scale control.** `yFitDomain(from, to)` states
  the extent for a cell range — both ends INCLUSIVE cell indices — and setting
  it renders a small icon button in the chart's origin corner that switches
  between fitting the visible window and fitting the whole series.

  ```tsx
  <ScrubChart cells={cells} renderChart={draw}
              yFitDomain={(from, to) => extentOf(cells.slice(from, to + 1))}
              yFitPin={{ min: 0 }} />
  ```

  The callback exists because `renderChart` is a slot: the chart never sees the
  values, so the caller states the extent and ScrubChart pads it, snaps it and
  pins it. `yFitPin` holds one or both ends at a fixed value — a pinned end
  takes NO margin and NO `nice()` snap and renders exactly as given, because a
  caller who returns 0 as the min would otherwise watch the margin push that 0
  below zero. `yFitMargin` sets the fraction added above and below a FREE end,
  default `0.08`. `yScaleMode` and `onYScaleModeChange` make the toggle
  controlled; omit both and ScrubChart owns the signal, starting at `"visible"`.

  `yFitTransition` sets the milliseconds the fitted domain takes to reach a new
  target, default 240, `false` to snap. The tween RETARGETS rather than
  restarts: a domain arriving mid-flight is followed from wherever the axis has
  reached, which is what a pan needs, because the domain changes on every
  frame. Tick VALUES come from the target domain, not the tweened one, so the
  labels hold still and only their positions move. A reader who sets
  `prefers-reduced-motion: reduce` gets the target at once. Only the fitted
  domain animates — a static `yDomain` never gains motion it did not ask for.

- **`Icon` draws `zoom-in` and `zoom-out`**, both in the `actions` group.

### Changed
- **`SegmentedControl` rounds its selected highlight to match the container.**
  The highlight took one radius on all four corners, so it did not sit inside
  the container's own rounding at either end. It now takes the container's
  radius on the outer corners of an end segment and a smaller radius on the
  inner corners, both derived from `--sui-radius-md`.

### Fixed
- **`ScrubChart` y tick labels no longer clip at the frame edge.** A label
  centred on its tick lost its outer half when the tick sat on `plotTop` or
  `plotBottom` — the ends of a fitted domain. Each label's BASELINE now clamps
  inside the frame; the tick mark and the gridline keep their exact `y`, so
  only the text moves and nothing lies about where the tick is.

## 0.161.0

### Added
- **`Slider` takes a `ticks` prop and draws notches on the track.** `true`
  marks every `step` from `min` to `max` inclusive; an array marks exactly
  those values and ignores `step`; omitted or `false` renders exactly the
  markup the component rendered before.

  ```tsx
  <Slider label="Months to sample" value={months()} onChange={setMonths}
          min={3} max={24} ticks={[3, 6, 12, 18, 24]} />
  ```

  A notch the fill has passed flips to the page colour, so it reads as a cut
  in the fill rather than a mark beside it. A value outside `[min, max]` is
  dropped rather than pulled to the edge, because a notch at an unreachable
  value lies about the domain. A notch at either end sits half its own width
  inside the track, so the rounded cap does not clip it. Every notch is
  `aria-hidden` and takes no pointer events — a notch is decoration, and the
  track under it stays the drag surface.

  `ticks` joins `format` in `SliderOverrides`, so `createSlider({ format,
  ticks })` curries a scale as well as a unit. Kobalte has no tick primitive:
  each notch is an absolutely positioned span inside `KobalteSlider.Track`,
  sized by the new `--sui-slider-tick-width` and `--sui-slider-tick-height`
  variables.

## 0.160.0

### Fixed
- **Every per-mark `class` prop now wins on a plain single class.** 0.159.0
  fixed the balance lines and 0.158.0 the hover dot; this finishes the family.
  `CashflowChartMarker.class`, `CashflowHorizontalMarker.class` and
  `CashflowSeriesFill.positiveClass` / `negativeClass` all landed BESIDE SUI's
  own class at equal specificity, so the prop did not guarantee a win — the
  stylesheet that loaded last did. A prop that exists reads as a prop that
  wins, and this one did not. The defaults for `__band--positive`,
  `__band--negative`, `__marker-line`, `__marker-dot`, `__rule-line` and
  `__hrule-line` now ride on each element as presentation attributes:

  ```css
  /* was: .sui-cashflow-scrub-chart__marker-line.my-marker { … } */
  .my-marker { stroke: rebeccapurple; }
  ```

  One `CashflowChartMarker.class` also now reaches BOTH the marker's line and
  its dot, the way a series class reaches its line and its hover dot.

  Marks with no consumer class prop keep their rules — `__marker-flag`,
  `__marker-ring`, `__zero-line`, the selected rule and dot. So do the emphasis
  rules, whose double-class and descendant selectors exist precisely to BEAT a
  consumer's class: a highlighted marker still takes its 2px weight. A test
  now asserts no consumer-targetable mark ships a lone paint rule, and it was
  verified by planting one and watching it fail.

- **The `"rule"` marker variant reads a colour token that exists.** Its stroke
  was `var(--sui-text, #fff)`, and `--sui-text` is defined by no theme, so it
  had only ever rendered through the literal. It now reads `--sui-text-primary`
  with the literal kept underneath. The same dead token made the hover dot
  invisible mid-development in 0.158.0.

  `--sui-cashflow-marker` and the two band colours are likewise defined by no
  theme — they are consumer override hooks whose literal fallbacks are what
  actually paints. They are kept verbatim rather than "tidied" to bare tokens.

## 0.159.0

### Fixed
- **A consumer's class on a balance line wins on a plain single class.**
  `.sui-cashflow-scrub-chart__line` and `__line--series` set stroke, fill and
  stroke-width as RULES. A rule and a consumer's own class on the same line are
  both single-class selectors, so the winner was decided by which stylesheet
  loaded last — and SUI's can load last, which this repo had already measured
  once (`CashflowScrubChart.css:186` records six chart labels drawn in the
  default grey for exactly that reason). Consumers were compounding
  `.sui-cashflow-scrub-chart__line.their-class` for no reason but to break the
  tie. Both defaults now ride on the polyline as PRESENTATION ATTRIBUTES, which
  lose to any author rule, so a plain single class is enough:

  ```css
  /* was: .sui-cashflow-scrub-chart__line.my-forecast { … } */
  .my-forecast { stroke: rebeccapurple; }
  ```

  Measured in a browser on a clean element with the consumer sheet inserted
  FIRST — the order that used to lose. The emphasis rules keep their rules AND
  their double-class selectors on purpose: those must BEAT a consumer's class,
  which is the opposite requirement, so a highlighted line still takes its
  3px weight while keeping the consumer's colour. Themes move the defaults
  through `--sui-cashflow-line-stroke` and `--sui-cashflow-series-stroke`.
  Third instance of one defect, after the hover dot and the highlight band in
  0.158.0; a class SUI hands a consumer is now a class they can actually use.

- **The y-domain props state one precedence, and it is the one the code
  follows.** `yMin`'s doc said tight-domain mode beat `yMax`; `yPadFraction`'s
  said the reverse, and the code agrees with the second — the padded branch is
  gated on `!hasManualMax`. A consumer read the wrong one and blocked real work
  on a constraint that does not exist. The rule, now stated once on `yMax`:

  | Set | Mode | `yMin` |
  |---|---|---|
  | `yMax` | fixed-range, `yPadFraction` ignored | applies |
  | `yPadFraction`, no `yMax` | tight-domain | **ignored** |
  | neither | auto, floored at 0 | applies |

  Only `yMax` escapes tight-domain mode, so a caller who wants BOTH bounds
  pinned must set both — a `yMax` alone leaves the floor at 0, which is the
  framing tight mode exists to escape. That was true before and no doc said it.
  The rule moved out of a `createMemo` branch into `chartYDomain` /
  `chartYDomainMode` in `helpers.ts`, with one test per row: it drifted from
  its docs precisely because no test could reach it without rendering a chart.
  Behaviour is unchanged — this half of the release is docs and structure only.

## 0.158.0

### Added
- **`ScrubChart.highlights`** — shaded bands over a range of cells, for
  "this stretch of the x-axis means something": a funding gap, a forecast
  horizon, a quarter. Each band is a `ScrubChartHighlight`,
  `{ from, to, class? }`, stated in CELL INDICES with both ends inclusive and
  covering the whole cell, so a one-cell band is `{ from: i, to: i }`.
  ScrubChart clamps both ends to the cell range and swaps them when
  `from > to`, so a band computed from live data cannot draw outside the plot.
  Bands paint in the BOTTOM layer of the frame — beneath the gridlines and
  beneath the `renderChart` series — because a band BACKS the data. The
  window band is the opposite case and still paints above the series, since it
  dims the slice it covers. `CashflowScrubChart` forwards the prop and the
  same type unchanged: a band carries no cashflow vocabulary, so a caller
  writes one object for either chart. OPT-IN; no chart draws a band until a
  caller asks. `ScrubChartHighlight` is exported from the barrel.

  ```tsx
  <ScrubChart
    cells={cells}
    highlights={[{ from: 20, to: 34, class: "funding-gap" }]}
    ...
  />
  ```

### Fixed
- **A series class now reaches every mark that series draws.** The hover
  crosshair drew one circle per line and gave every circle a single fixed
  class, so a consumer could style a line and could not touch its dot. A
  series hidden through its own class (`stroke: none; fill: none`) kept an
  unexplained circle on the crosshair that matched nothing in the tooltip. Each
  dot now carries the class of the line it sits on —
  `CashflowBalanceSeries.class` for an overlay series, `lineClass` for the
  primary line, which reaches the same set of marks its doc already claimed.
  A deviation band is the deliberate exception: it keeps the polarity classes
  of `fill`, because its two halves mean different things.

- **A consumer class can no longer lose to SUI's own stylesheet on the hover
  dot or a highlight band.** A base rule and a caller's class are both
  single-class selectors, so the winner was decided by stylesheet ORDER — and
  this repo has already measured that order going the wrong way, when a
  consumer loaded a second copy of SUI's CSS after its own and six chart
  labels drew in the default grey. The default fill, stroke and opacity of
  both marks now ride on the element as PRESENTATION ATTRIBUTES, which lose to
  any author rule, so the caller's class always wins. Themes move the defaults
  through `--sui-cashflow-hover-dot-fill`,
  `--sui-cashflow-hover-dot-stroke`, `--sui-scrub-chart-highlight-fill` and
  `--sui-scrub-chart-highlight-opacity`.

## 0.157.0

### Added
- **`CashflowScrubChart` names the line it draws itself** — new `lineLabel`
  and `lineLabelPlacement` props. `CashflowBalanceSeries.label` named every
  overlay line, but the primary running-balance line answered to no label id,
  so it muted on every hover and never highlighted. A caller bought the label
  by adding an invisible `balanceSeries` entry that traced the same values — a
  carrier line drawn only to hang a caption on. `lineLabel` replaces that
  workaround. The same placement ladder places it, so the caption sits beside
  the line's last point and walks body → right → below.

- **Each chart label now takes the colour of the line it names.** A series
  takes its colour from the consumer's own CSS class, and every consumer
  states that colour as a `stroke`. An SVG `<text>` reads `fill`, not
  `stroke`, so no CSS rule and no new prop could carry the colour across. The
  chart tags each drawn line with its label id, reads the resolved stroke back
  after each render, and writes the answer as an inline `fill` style.

- **A pointer on a label emphasises the line that label names.** The named
  line comes forward and every other line and label mutes, so a reader learns
  which caption belongs to which line.

- **`CashflowScrubChart.horizontalMarkers`** — fixed-value reference lines
  that span the full plot width, e.g. "you need $X in the bank". The existing
  `markers` pin to a cell index and mark a threshold DATE; a
  `CashflowHorizontalMarker` marks a threshold AMOUNT. Each line takes a
  `valueCents`, an optional `label` drawn at its right end, and an optional
  `class`. The lines are never interactive and never move with the data. They
  draw beneath the vertical markers in the same overlay `<svg>`.
  `CashflowHorizontalMarker` is exported from the barrel.

- **`CashflowScrubChart.yMin`** — an optional fixed lower y-bound in cents,
  mirroring `yMax`. The lower bound was always derived from the data
  (`min(0, …balance values)`), so the zero-line stayed visible but its PIXEL
  position drifted between renders: two scenarios with different depths of
  "how bankrupt" drew the zero-line at different heights, which makes them
  uncomparable at a glance. Set `yMin` to pin it. `yPadFraction` still wins,
  the same as it does over `yMax`.

- **A `gear` glyph in the `Icon` set.** `settings` draws eight rays from a
  hub, which reads as a sun. A reader finds a gear by the teeth, so the new
  glyph puts six teeth on the rim. `settings` is unchanged and its drawing is
  now locked by a test, so existing call sites do not move.

- **`SpacedStack`** — a plain vertical column at the `md` (12px) gap step, the
  sibling of `TightStack` (xs) and `NarrowStack` (sm) one rung up the scale.
  `COMPONENTS.md` documented it, but `variants.ts` never implemented it.

- **`DateCell`, `DateTimeCell` and `MinuteDateTimeCell` are exported.** They
  are the project's own sanctioned date renderers, and they lived in
  `Table/dateCells.tsx` without reaching any barrel.

### Fixed
- **A highlighted line keeps full strength.** The highlighted rule set only
  `stroke-width`. A consumer's series class dims its own line with
  `stroke-opacity`, so the highlighted line stayed faded. The rule now sets
  `opacity` and `stroke-opacity` on the line.

- **A highlighted band no longer floods the plot.** The highlighted-band rule
  set `fill-opacity: 1` and `opacity: 1`, which painted a consumer's range
  cone (`fill-opacity: 0.12`) as a solid slab. A band is context around the
  highlighted line, not the subject of the highlight, so it only has to escape
  the muting rule. A highlighted band now looks exactly as it does at rest.
  The modifier class stays on the element as a consumer hook.

- **A label on an invisible line mutes nothing.** A consumer hangs a label on
  a carrier series its CSS draws with `stroke: none`. Hovering that label
  highlighted an element that paints nothing, and muted every visible line.
  The chart now reads the label's line from the colour map; a missing key says
  the line paints no stroke, and no element mutes.

- **The label colour survives a duplicate stylesheet.** The layer wrote the
  colour as a `fill` presentation attribute, which sits below every CSS
  declaration in the cascade, so any plain `.sui-cashflow-scrub-chart__label
  { fill: … }` rule painted over it. `package.json` maps `index.css` to
  `dist/index.css` even while the `source` condition is active, so a stale
  second copy of this stylesheet can reach the page beside the fresh one. The
  colour is now an inline style, which beats every class rule that carries no
  `!important`.

- **`ScrubChart` keeps the hover readout off the label gutter.** Two columns
  of the frame hold no cell: the y-axis label column, and the caller-reserved
  right gutter where `CashflowScrubChart` parks its right-zone labels. The
  hover path used the clamping `cellAtClientX`, so a pointer in the gutter
  drew a full-height crosshair and a tooltip for the last day. The hover path
  now calls the new `cellUnderClientX`, which answers `null` outside the
  plot. `CashflowScrubChart` also draws no hover readout while a label is
  hovered, which covers the `"below"` zone labels that sit under the x-axis
  and inside the plot's span. The pan gesture and the click-to-scrub gesture
  keep the clamping reader, because both mean the edge cell when they end past
  an edge.

## 0.156.1

### Fixed
- **`ThemedNumberInput` no longer crashes the form that holds it**
  (sui#36961). 0.156.0 gave kobalte a `value` prop that called the caller's
  `value` accessor, and fed the mirror signal behind it from kobalte's own
  `onChange`. Kobalte reads that prop from `createControllableSignal`'s
  `isControlled` and `value` memos, and its hidden input reads those memos
  again inside a render effect, so kobalte re-entered the caller's accessor
  while it rendered. A caller that builds its form fields in lazy JSX getters —
  the curried form-field shape — rebuilt the field on that re-entry. Each
  rebuild emitted again, and the form died with `RangeError: Maximum call
  stack size exceeded`. The component now reads the caller's accessor in an
  effect it owns, and hands kobalte a plain signal. Kobalte can read `value`
  as often as it likes and never reaches the caller.

  The clear that 0.156.0 bought stays closed (sui#36924): an uncontrolled
  number-to-blank still empties the visible input, and a value that comes back
  still shows. The component still emits one `onChange` at mount, so a
  consumer's mount-time guard is unchanged.

## 0.156.0

### Added
- **`BandRail` labels the region, not just the crossing** (sui#36955). A
  `Threshold` is a point, but its label describes a *region*, and nothing in
  the type said which one — a reader seeing "insolvent in 6 mo" at a tick could
  not tell which side of it was the insolvent side. The new `bands` prop takes
  spans with both ends stated, drawn as labelled bars that **dim when the value
  leaves them**, so dragging teaches the direction. `start` and `end` are both
  optional and default to the domain ends, so a band may be bounded ("safe
  between $200 and $3.8k") or half-open ("insolvent above $9.3k"); an omitted
  end is a default, not arithmetic on the consumer's values. A capped end draws
  a tick to the rail because that is a crossing; an open end runs to the rail's
  edge with neither cap nor tick, because there is none there to mark.
  **Bands never share a lane** — two bars at one height read as a single bar
  spanning both, a span that neither band claims, so the box grows instead. The
  thumb's nesting ring becomes one arc per holding band, and "you are on this
  crossing" moves onto the crossing itself, since the bands take the colour the
  ring used to borrow. `aria-valuetext` now names every holding band, so a
  screen reader gets the answer the dimming gives a sighted reader.
  `thresholds` is unchanged and `bands` defaults to `[]`, so existing call
  sites render exactly as before.

- **`CashflowBalanceSeries.label` now renders.** The field has been on the
  public API for a long time and nothing drew it. A series that carries a
  `label` draws it beside its own line. A `CashflowChartMarker` label joins the
  same layer once the marker names a zone; without one, a `"rule"` marker keeps
  the top-of-rule caption it always had, so no current chart moves.
- **New `labelPlacement?: CashflowLabelZone` on both.** `CashflowLabelZone` is
  `"auto" | "body" | "right" | "below"` and defaults to `"auto"`. The zone is a
  PREFERENCE, not a lock: the chart walks body → right → below and takes the
  first zone the measured text fits. A label that fits nowhere is dropped in
  silence — nothing is written to the console.
- **The zone rides on the DATA, not on a curried variant.** `AGENT_GUIDE.md` §1
  says visual and layout props are locked at variant-definition time, and a
  zone looks like a layout prop. It is not one here. The chart family already
  draws this line twice: `ScrubChartOverrides` holds the frame SIZING knobs
  only, while `PinMarkers.lane` — a vertical stacking slot, the closest
  structural analog to a zone — stays a render-time prop. `Table` takes `align`
  per column, `BucketQueue` takes `fill` per bucket, `Dropdown` takes `shape`
  per item. Currying the zone would force every label on one chart into one
  zone, which defeats the feature.
- **A chart with no labels does not move by one pixel.** Only an EXPLICIT zone
  buys frame space: `"right"` widens a gutter past the plot, `"below"` adds a
  row under the x-axis ticks. An `"auto"` label uses whatever another label
  bought and never creates space itself. The space is reserved BEFORE the
  scales are built, because the gutter feeds the x scale and the rows feed the
  y scale — a gutter can never be sized from where a label landed.
- **`ScrubChart` and `CashflowScrubChart` draw horizontal gridlines**
  (sui#36952). `showGridlines` puts one rule across the plot at every y-axis
  tick — the same shape `Chart`'s `Grid` slot already draws for the low-level
  chart kit. The rules read the same tick memo the axis labels read, so a line
  can never sit where no label is. They are solid `--sui-border`, 1px,
  `crispEdges`, and never dashed: on a cashflow chart every short dash pattern
  already means another line type (the zero line, the runway floor, a
  comparison scenario, a ghost preview, a marker rule, the selected day, the
  Today rule, the current-balance rule), so a dashed rule would read as one of
  them.

  The prop is OPT-IN and defaults to `false`, so no existing chart gains
  chrome its consumer did not ask for. It has no effect without `yDomain`.

  `Chart/Grid` itself is not reused. It reads the whole `ChartContextValue`
  through `useChart()` and emits plot-local coordinates that assume the Chart
  root's margin translate; `ScrubChart` supplies no such context and works in
  frame coordinates. `ScrubChartGrid` sits beside `ScrubChartAxes` instead,
  sharing its tick type. It is a separate fragment in a separate layer because
  the paint order differs: the axes SVG draws AFTER the series so the labels
  stay legible, while a gridline must draw BEFORE it so the data paints over
  the chrome.

### Changed
- **`ThresholdRail` is renamed `BandRail`** (sui#36955). It named one of two
  marks, and after the change above the bands carry the answer while the
  thresholds carry only where it changes. `ThresholdRail`,
  `createThresholdRail` and the three prop types stay as deprecated aliases for
  one minor version. The `sui-threshold-rail__*` CSS prefix does **not** — it
  is now `sui-band-rail__*`, and duplicating every rule costs more than the one
  consumer edit. `Threshold`, `ThresholdSide` and `PlacedThreshold` keep their
  names, because a threshold is still what they describe.
- **`BandRail`'s drag target reads as one.** The gesture was never the weak
  part — the host takes the pointer and a click anywhere moves the thumb — but
  against `Slider` the rail had no hover state, no active state, no track fill,
  a `pointer` cursor and a thumb 10 viewBox units wide. It gains a neutral
  value fill, `grab`/`grabbing` cursors, hover and active states, and a thumb
  scaled by 1.5. The thumb stays sized in viewBox units rather than a CSS pixel
  token: `valueFromClientX` needs the viewBox to keep its aspect ratio. The box
  grows 12 units for a bare rail and 11 once a side carries a lane.

## 0.155.2

### Fixed
- **`ThresholdRail` keeps a threshold label out of the thumb** (sui#36929). A
  threshold in the first lane above the rail put its name baseline 14 units
  above the rail, and its value line 25. The draggable thumb's arrow spans 15
  units to 6 above the rail, so the name ran straight through the arrow. The
  label band now starts at the larger of the tick reach and the thumb reach, so
  the first lane's text begins 19 above the rail and clears the arrow. The tick
  stroke does not move and keeps its length of 10.

  One helper supplies the floored reach to both the lane geometry and the
  height of the viewBox. Sizing the box from the same number keeps the top
  value line inside it — lifting the labels alone would have clipped that line.
  The floor sets the base of the lane stack, so every lane above the rail
  rises by the same 5 and consecutive lanes stay one lane pitch apart. A floor
  applied to each lane on its own would have lifted the first lane alone and
  run the second lane's name through the first lane's value line. The side
  below the rail is unchanged: the thumb reaches only 9 there, less than a
  first-lane tick.

## 0.155.1

### Fixed
- **`ThemedNumberInput` clears the visible input** (sui#36924). A caller that
  set its value accessor to `undefined` emptied only the hidden form input.
  Kobalte's `rawValue` effect returns early on `NaN`, so the box the user reads
  kept the old number while the form carried nothing. The display string is now
  controlled: an accessor that returns `undefined` hands kobalte an empty
  string, which reaches the DOM through a signal that has no such guard.
  Kobalte still owns the formatting — this component keeps a mirror of the text
  kobalte last emitted and never re-implements `Intl`. An absent `value` prop
  leaves kobalte uncontrolled, so the first paint and any default value are
  unchanged.

- **`End` and `Home` only move the caret** (sui#36926). On a field with no
  `max`, `End` set the value to `9007199254740991`; `Home` set the
  `MIN_SAFE_INTEGER` twin. Kobalte merges a default `maxValue` of
  `Number.MAX_SAFE_INTEGER` into every number field and its spin-button sends
  `End` straight to that bound, and passing `maxValue={undefined}` does not
  remove the merged default. A capture listener on the input now stops each key
  before Solid delegates it to kobalte, and only when the matching bound is
  absent — so a field that declares `min` or `max` keeps kobalte's documented
  jump. The listener never calls `preventDefault`, so the caret still moves to
  the end or the start of the text.

  An `onKeyDown` prop cannot do this. Kobalte reads that prop *instead of* its
  own spin-button handler, so the guard would take the jump away from bounded
  fields too.

## 0.155.0

### Added
- **`Slider`** — a labelled range control that prints its own live value. The
  label line carries the caption on the left and `format(value)` right-aligned
  on the right, so a control reads `Safety buffer` / `6 months` on one line and
  needs no separate readout beside it. Built for the thorcasting trades
  module's draw dial (dside `sui` #36920), which pairs a slider with a typed
  field on five inputs.

  ```tsx
  <Slider label="Safety buffer" value={months()} onChange={setMonths} min={3} max={18}
          format={(n) => `${n} months`} />
  ```

  **The value stays in the caller's own units.** The component runs no
  arithmetic beyond kobalte's step snapping and formats nothing itself, so a
  dial that keeps integer cents passes cents and supplies a `format` that
  renders dollars. Assuming dollars would put a unit in the widget that only
  the consumer knows.

  **It does not emit `onChange` at mount, and that is why it exists.**
  `ThemedNumberInput` fires one `onChange(undefined)` at mount; a form that
  persists on every change writes that mount value over the stored one. This
  control emits only on a drag or a key that moves the thumb.

  Wraps `@kobalte/core/slider`, so it is Atomic (Depth 1) and owns its CSS.
  `createSlider({ format })` curries the formatter when the unit is static.
  It ships no `variants.ts`: `format` is the only override and a real caller's
  formatter carries its own units, the same reason `ThresholdRail` ships its
  base alongside its factory.

  Two things it had to correct in kobalte's defaults. Its `aria-valuetext`
  comes from an internal number formatter, **not** from `getValueLabel` — that
  only feeds `ValueLabel` — so a screen reader read `6` where the sighted user
  saw `6 months`; the thumb now carries `aria-valuetext={format(value)}`. And
  kobalte places the thumb at `left: calc(pct%)` of the track, so a flush track
  let the thumb hang 8px outside a 290px column at max; the track now insets by
  half a thumb on each side, the way a native range input does, while the label
  line stays flush so a slider still lines up with the number input beside it.

### Changed
- **`ThresholdRail`** — the docs no longer call it "the library's first true
  slider". `Slider` now also carries `role="slider"`, and ThresholdRail remains
  the choice when the axis carries named threshold ticks.

## 0.154.0

### Added
- **`Tooltip`** — `triggerAs` chooses what the trigger renders as. The trigger
  was always a `<button>`, which put every already-interactive child out of
  reach: a link or a button nested inside a button is invalid HTML, and the
  inner control stops answering clicks and stops being its own tab stop. Such
  content had to keep a native `title` instead, whose delay belongs to the
  browser and which no page can shorten.

  ```tsx
  // Content that is already a control: the trigger steps aside.
  <Tooltip content="Open the vessel call" triggerAs="span">
    <A href={`/detail/${id}`}>…</A>
  </Tooltip>
  ```

  Kobalte's trigger was already `Polymorphic` with `as: "button"` as a default
  merged *before* the caller's props, so this forwards a knob that existed and
  was not reachable. Omitting `triggerAs` renders the same `<button>` as
  before, so no existing call site changes.

  A span trigger is **not focusable**, so the tooltip is unreachable by
  keyboard through the trigger itself — give such content its own `aria-label`,
  since the inner control is what a keyboard reaches. A dense table is the
  other reason to reach for `"span"`: a button trigger per row turns a hundred
  readouts into a hundred tab stops.

## 0.153.0

### Added
- **`ThresholdRail`** — a one-dimensional value axis whose thumb rides its own
  consequences. One horizontal rail, a draggable thumb, and named ticks standing
  off the rail at the values where the answer changes. Built for the thorcasting
  trades module's draw dial (dside `sui` #36899).

  The ticks are model *outputs* plotted on the axis of the model *input*, so the
  control and the readout are one object. That is what separates it from a
  slider with a caption beside it, and it is why the rail absorbs three jobs a
  consumer would otherwise do by hand: **lanes** (colliding labels stack outward
  from the rail, capped at four, each side stacking independently), **anchor
  fitting** (a label near either end anchors `start`/`end` rather than spilling
  out of the box), and **self-sizing** (the viewBox grows only for the lanes
  actually used). The rail does no arithmetic on the thresholds it is given.

  **It never snaps.** The thumb *nests* — landing on a threshold it becomes a
  ring holding a dot, and the ring takes that threshold's tone — but the value
  passed to `onChange` is never rounded to a threshold. A dial that quietly
  edits its own output cannot be trusted to report what the user chose.
  `aria-valuetext` names the threshold too, so the nesting is not colour-only.

  Named for the shape, not the domain: thorcasting's glossary calls this a
  *crossing rail*, and maps `crossing` → `threshold` at the call site.

  Props: `domain`, `value`, `onChange`, `thresholds`, `label` (required
  accessible name), `format?`, `disabled?`. A `Threshold` is
  `{ value, label, tone?, side? }`, where `label` is **required** so meaning is
  never carried by colour alone. `tone` is the existing seven-value `Tone`
  union, so the theme owns every colour and the rail adds no colour vocabulary.
  Factory: `createThresholdRail({ format })`.

  **This is the library's first true slider** — no other component carried
  `role="slider"` or `aria-valuenow`. It therefore brings the keyboard contract
  with it: arrows move 1/100 of the domain, Shift multiplies by ten, Home and
  End reach the domain ends, and PageUp/PageDown jump between thresholds. The
  role sits on a host element rather than the `<svg>`, which is `aria-hidden`:
  an `<svg>` may not take an interactive role, and the tick labels are real text
  nodes that would otherwise compete with `aria-valuetext`.

  No `variants.ts` — one caller, and nothing static to curry beyond the
  formatter the factory already takes.

## 0.152.0

### Added
- **`Tone` gains `"highlight"`**, and `Text`/`InlineText` both gain a `tone?: Tone`
  prop. Previously the only way to apply a semantic tone (success/warning/danger/
  accent/muted) was inside a composite (`Table` fields, `ValueMatrix`) — a plain
  standalone value in a dense table cell had no way to flag itself as notable
  without a caller reaching for a literal `color`. goose's Census page needed
  exactly this: a nonzero "Gap" count/percent value that should draw the eye,
  in a plain-text table cell (`InlineText`'s documented shape).

  `tone` is data, not a curried/frozen prop — it's live on every existing `Text`
  variant for free, same as `GapCell`'s severity. `InlineText.tone` wins over the
  existing `color` escape hatch when both are given; `color` still works
  unchanged for existing callers.

  New CSS variable `--sui-highlight` (+ `--sui-highlight-rgb`), themed per theme
  (not a shared literal) — teal in `default`, off-accent hues in `hud`/`bronze`/
  `bronze-dark`/`stax`/`colorblind`, all ≥4.5:1 contrast on that theme's
  `--sui-bg-primary`, enforced by a new `contrast.test.ts` entry.

  New curried variants `HighlightBody` and `TextValueHighlightSm`, siblings of
  the existing Danger/Warning/Success `Text` variant families.

## 0.151.3

### Added
- **`FieldTable.onRowHover` reaches `BaseTable`**. `BaseTable` has fired
  `(row, index)` on row enter and `(null, -1)` on body leave since the prop
  shipped, but `FieldTable` forwards five named props to `DataTable` and
  spreads no rest — so the callback stopped one layer above the table and a
  consumer had no escape hatch. jtf-ui lists a vessel call's HELM timestamps in
  a `FieldTable` above a chart, and a row hover must highlight that timestamp's
  annotation line.

  The prop is optional and adds no wiring of its own: omit it and every existing
  table behaves exactly as before. `SelectableTable` still omits `onRowHover` on
  purpose — it has no hover wiring on its body.

## 0.151.2

### Added
- **`CashflowScrubChart.lineClass` restyles the PRIMARY balance line**
  (sui#32933). An overlay series has carried a consumer-owned `class` since it
  shipped, but the line the chart draws itself hardcoded
  `sui-cashflow-scrub-chart__line` — so a caller could dash a comparison line
  and never the baseline. thorcasting-ui needs exactly that: a dotted "draft"
  treatment on the baseline column's own projection.

  `lineClass` appends to the base class with the same concatenation the series
  lines use, so an absent prop leaves the class string byte-identical and no
  current caller changes appearance. Colour, dash and opacity stay the
  consumer's to define. The showcase adds a dotted draft section, styled from an
  inline `<style>` block beside it.

## 0.151.1

### Fixed
- **HeatStream's hover preview sizes itself to its key list** (sui#28687). The
  panel was a fixed `25vh` box whose rows are `flex: 1; min-height: 0`, so the
  height each row got was `(panel − chrome) / N` with no floor. jtf-ui's
  `/tools/explanations` passes every distinct explanation title as `keys` — 45
  today — which left **4.11px of row for an 11px label**: the glyph boxes
  overlapped and `overflow: hidden` sheared them, and the whole label column
  read as noise.

  The height is now driven by the content: one legible row per key (16px — a
  14px row plus the 2px gap), floored at the old 200px so a short list still
  renders large marks, and capped at the viewport less both margins so the panel
  can never grow off-screen. Past that cap the rows shrink together instead of
  the tail of the list clipping — the panel is `pointer-events: none`, so an
  overflow scrollbar would not be scrollable by anyone. Same 45 keys now get
  a 766px panel at 13.97px a row.

  The arithmetic lives in `internal/geometry/hoverPanelHeight` and is applied
  inline by `updatePosition()`; `.jtf-heatstream__preview` **declares no height
  at all** now. Splitting it between the stylesheet and the positioning code is
  what let the two drift, and the old rule's "keep the 0.25 factors in sync"
  comment was the warning rather than the fix.

### Changed
- **Compact HeatStream showcases actually render.** `.jtf-heatstream--compact`
  is `height: 100%` with `flex: 1` rows, so in the gallery's auto-height flow
  all three compact sections collapsed to zero and had been showing blank space.
  They now sit in a `.heatstream-compact-demo` frame (`dev/main.css`, per the
  showcase style rubric), and a new **Compact — 45 Keys** section carries the
  production shape the preview fix is about — the 8-key demos land on the 200px
  floor and could never have shown it.

## 0.151.0

### Added
- **`PivotGrid` — `isCellSelected`**, marking one cell as the current
  selection independent of `getCellHeat`'s magnitude coloring. Adds
  `sui-pivot-grid__cell--selected` (an inset accent-color ring) to the `<td>`
  and `aria-current="true"` to its interactive wrapper (`aria-selected` was
  tried first and rejected by the a11y lint — not a valid attribute on a
  plain `<button>`/`<a>`, no supporting role). Surfaced by jtf-rth's SR-05
  report: clicking a matrix cell opened a drill-down table below the grid
  with no visible trace of which cell it came from once that table scrolled
  out of view. Purely additive — optional prop, no existing behavior changes.

### Changed
- **The last two orphan showcases resolved** — differently, because they were
  different problems. `HeatStack` is now in the gallery at `#/heatstack` (362
  lines of working showcase that had never been registered in `dev/main.tsx`).
  `dev/showcases/toggle.tsx` is **deleted**: it exported a `ToggleShowcase` that
  `dev/main.tsx` already imports from `hud-toggle.tsx`, whose sections are a
  superset of it (Variants / Sizes / Colors / States / Label Position against
  Basic / With Label / Sizes / Disabled). Both files date to the initial commit;
  wiring the smaller one up would have put a second, worse Toggle page in the
  gallery.

  `dev/showcases/` now has **zero** files that nothing imports. Note the earlier
  count of four orphans (from the 2026-08-04 architecture review, and repeated
  by me) was wrong: `cashflow-day-cell.tsx` is a helper module imported by
  sibling showcases, not a page. The detection that produced "four" looked only
  for imports from `dev/main.tsx`, which sibling imports don't match.

## 0.150.2

### Fixed
- **Orthogonal edge router no longer draws through the obstacle it detoured
  around** (sui#16435). `orthogonalAvoidingObstacles` lifts to a corridor over
  an obstacle and comes back down the other side, but each vertical leg's x is
  bounded by its own node's outer edge — so when an obstacle's near edge
  reaches past that bound, the clamp yields to the node and the leg runs
  straight through the obstacle. The corridor passes *over* an obstacle, never
  *past* it.

  Both ends now check whether their own vertical leg actually intersects an
  obstacle, and if it does, anchor to the node's near **horizontal** edge and
  run up or down its centre line instead. This is the anchoring the
  x-overlap branch in the same function already used, for the same reason, and
  the arrowhead stays cardinal either way.

  Keyed on "does this leg hit something", **not** on the clamp giving up — the
  clamp also gives up when an obstacle merely comes close to a node while the
  leg stays clear, and those paths were already correct. A grid sweep over
  11,850 layouts (both directions, obstacles before/between/past the nodes)
  now reports zero crossings and zero diagonal segments; it reported 16
  crossings before.

  Affects rendered geometry in **SwimlaneChart** (`geometry/edge-views.ts`,
  two call sites, both passing explicit ports) and **AnimatedSwimlaneChart**
  (`SwimlaneAnimatedLane.tsx`, one site, no ports) — and only for edges that
  were being drawn through a node. Every path that was already correct is
  byte-identical, which the tests pin from both directions.

  **Not DagChart.** An earlier draft of this entry, PR #116 and the report on
  sui#16435 all listed it as a third consumer. It is not one: DagChart imports
  `DagSvgNode`/`DagSvgEdge`/`DagArrowMarker` from `internal/dag-svg`, but builds
  its edge geometry in its own `DagChart/edge-path.ts` and never calls this
  router. The 0.150.1 entry below is about the dag-svg DIRECTORY, where DagChart
  genuinely is a consumer — that one stands.

  A pre-assigned `fromPortY`/`toPortY` is dropped at whichever end reroutes: a
  port exists to stop several edges stacking on one side anchor, and a side
  anchor is precisely what is unreachable in that case.

### Changed
- `collectionMethodCalls` 31 → 30 (sui#12291). The three `obstacles.some(...)`
  calls in `orthogonal-routing.ts` are now `fn/some`; one of them predates this
  work.
- **`dev/showcases/router-demo.tsx` is now in the gallery**, at
  `#/router-demo` ("Edge routers (dag-svg)"). The file and its `.router-demo__*`
  styles in `dev/main.css` were written when the router was, and never
  registered in `dev/main.tsx` — so the one page built to answer "what does this
  router actually draw" rendered nowhere, and the question kept getting answered
  by reading path strings instead. Needed a `Component` wrapper (it exported
  only a grid taking a `style` prop), the registration, and three new cases that
  bracket the fix above: `CLR` (obstacle stops 6px short — ordinary side
  arrival), `ABT` (obstacle abuts the target — enters its top edge) and `ABS`
  (obstacle abuts the source — exits its top edge). Six pixels of obstacle is
  the entire difference between the first two.

### Notes
- **A correction to 0.150.1's note.** That entry said the defect was confined
  to the target side, on the reasoning that the lift runs before the corridor
  and so leaves the obstacle behind. That was wrong, and the fix here is
  symmetric. The lift starts at `fromPortY`, which is *inside* the source's
  y-band, so an obstacle merely **abutting** the source is crossed on the way
  up — no overlap with the source node required, which is what that note
  claimed would be necessary. All 16 crossings the first grid sweep found were
  this source-side case, not the target one the original report was written
  from.

## 0.150.1

### Added
- **First tests for `src/internal/dag-svg`'s edge routers** (sui#16434). 537
  lines of path routing — `orthogonalAvoidingObstacles`, `bezierAvoidingObstacles`,
  `bezierThroughChannelPath`, `orthogonalStepPath` — shipped through DagChart,
  SwimlaneChart and AnimatedSwimlaneChart with no test at all. 37 tests; 23
  mutations run against the two modules, all caught. Function coverage went
  0/8 and 0/10 to 8/8 and 10/10. No production code changed.
- **`src/test-utils/svgPath.ts`** — `parsePath`, `pathVertices`,
  `controlPoints`, `pathShape`, `samplePolyline`. A router returns a `d` string
  and nothing else, so a test either parses it or asserts on a string literal
  that pins six coordinates at once and says nothing about whether the path
  clears the obstacle. `pathVertices` deliberately excludes a cubic's control
  points — they are not on the stroke, so counting them would let a bezier
  "prove" it clears an obstacle it cuts straight through.

### Changed
- **Coverage now reports `src/internal/**`** (`vitest.config.ts`). It had been
  outside every walk: the coverage glob, `render-coverage.mjs` (which filters
  on `/src/components/`) and `execution-coverage.mjs` downstream of it. This
  makes the directory visible; it does **not** gate it, and
  `componentsNeverExecuted` is unmoved at 3 — that metric iterates the
  component entry list and looks each entry up in the report, so extra files in
  the report are invisible to it.

### Notes
- **Known defect found and left unfixed** (sui#16435). The orthogonal router's
  jammed-obstacle fallback is sound on the source side and wrong on the target
  side, where it inherits the same comment but not its reasoning: `dropX`
  clamps to `toOuterX - 2` and then descends from the corridor to the target
  port straight through the obstacle, because the corridor is only *above* the
  obstacle, never *past* it. Fires when an in-band obstacle's x-range covers
  `toOuterX - 2`. Pinned by a `KNOWN DEFECT` test rather than fixed: three
  shipped charts render this geometry, and the plausible fixes differ in what
  they do to every other edge, so it wants eyes on real charts.
- `orthogonal-routing.ts:25` declares `_EXIT_RUN` as a "legacy alias" with no
  remaining consumers. Left in place to keep this diff free of production
  changes.

## 0.150.0

### Changed
- **Test harness migration finished** (sui#12529). Sixteen test files carried a
  private `ResizeObserver` in four incompatible shapes, eight spied on
  `getBoundingClientRect`, five copied the same three DnD helpers and three
  wrote their own pointer driver. All of it now comes from `src/test-utils`.
  Eighteen files migrated, 487 lines of duplicated doubles deleted against 352
  added (net -135 under `src/`; much of what went back in is the reasoning
  below, written down where the next reader will hit it). No public API change
  and no behaviour change in any shipped component.

  Two files keep a private double **on purpose**, and both now say so in their
  own headers: `internal/dom/observeSize.test.ts` and
  `CashflowChart.test.tsx`. The rule is the same for each — their subject IS
  the rAF scheduling, and `installFakeSizer`'s `resize` awaits that frame
  before resolving, so migrating would make every "nothing has happened yet"
  assertion unfalsifiable.

### Added
- **`FakeSizer.observed()`** — the elements watched right now, across every
  live observer. Distinct from `observations`, which is an append-only log of
  how `observe()` was *called* and never shrinks; only a live set can answer
  "was the stale row unobserved, or is it still stacked up", and a leaked
  observation shows up there rather than as a wrong measurement.
  `BucketQueue/measurement` needed it; the log alone could not carry that file.

### Notes
- **Two of the four ResizeObserver "shapes" did not exist.** The fire-on-observe
  doubles in `Table/EllipsisText` and `Table/textCells` were decorative:
  `createTruncationObserver` measures synchronously inside its `createEffect`
  before it observes anything, and that first measure is what the assertions
  read. Replacing `observe()` with a no-op left all twelve tests green — the
  observer only has to *exist*, so the hook does not return a
  permanently-false accessor. Both now install a silent sizer.

  The same held inside `createTruncationObserver`'s own suite: four of six
  tests fired the observer and passed without it. Those calls are gone so each
  test claims only what it covers, which leaves the post-mount re-measure path
  resting on a single case. Recorded on the task rather than padded out.
- **A decorative drag fixture in `MutableList`** dropped in the bottom half of
  a row and asserted an order that jsdom's all-zero rects produce anyway (every
  midpoint is 0, so any positive `clientY` reads as "past everything"). Now
  drops in the top half, which zero rects cannot produce. The hit test itself
  was never at risk — `SortableList` covers both halves — but the fixture
  looked like more than it was.
- **`ScrubChart`'s rect stub documented a derivation it does not perform.** The
  comment read "31 cells across 1200 px → dayPitch ≈ 38.71" above a stub whose
  width is 1200, which reads as cause and effect. `cellAtClientX` touches only
  `rect.left`; the 1200 comes from `DEFAULT_CHART_WIDTH`. Halving the stub
  changes nothing, changing `left` fails three tests. Comment corrected.

## 0.149.0

### Added
- **Render coverage for the whole `Table/` cluster** — `DataTableContainer`,
  `FilterableTable`, `SectionTable` and `TableSectionHeader`, the last
  four-module cluster on the burn-down list. `componentsNeverRendered` tightens
  21 → 17 and `componentsNeverExecuted` 7 → 3: all four were dark as well as
  unmounted, so this moves both ratchets. 23 mutations, 22 caught (the 23rd is
  a redundant source clause, below).

  Three of the four own no DOM — they are `splitProps` wiring, where every
  decision is about WHERE a prop lands. Markup assertions would mostly have
  re-tested `BaseTable`, so these suites assert the plumbing instead.

  What is now pinned:
  - `TableSectionHeader`'s **count line**, whose three rules interact: the
    plural agrees with `total ?? count`, so a filtered view reads "1 of 5
    recordS" — plural on a count of one; `isFiltered` uses `>` not `!=`, so an
    unfiltered `total === count` reads "5 records" and not "5 of 5"; and `meta`
    REPLACES the count rather than joining it. Any fixture where count and
    total agree cannot tell the first rule from "plural agrees with count".
  - The `props.count != null` guard, so a table filtered to nothing says
    "0 records" instead of going silent.
  - `DataTableContainer`'s two **mutually exclusive scroll strategies** —
    capped mode gets `ScrollBox` + an inline `max-height` (default `500px`,
    which lives in the component and not in CSS); fill mode gets
    `ScrollFillBox` + `min-height:0` and **no** `max-height`. A cap leaking
    into fill mode would bound a container whose whole job is to grow, and
    `maxHeight` passed alongside `fill` is dropped rather than merged.
  - `FilterableTable`'s deliberate asymmetry: `filterPlaceholder` is split out
    and must not reach `BaseTable`, while `fill` is deliberately NOT split out
    and must reach BOTH the wrapper and the table. Wire only one and the table
    either never scrolls or has no bounded height to scroll within — neither is
    visible under jsdom.
  - That the table stays **mounted** across a filter change. `TableQuickFilter`
    calls its children once with an accessor; passing `filtered()` instead of
    `filtered` would remount on every keystroke, dropping scroll position and
    internal state without changing a single rendered byte.
  - `SectionTable` deriving its count from `data.length` while `total` comes
    from the prop, and that `title` does not leak onto the table — leaked onto
    a DOM element it becomes a native tooltip attribute, which renders fine and
    silently adds a hover tooltip nobody asked for.

### Notes
- One mutation **survived by design**: dropping `props.total != null &&` from
  `TableSectionHeader`'s `isFiltered` changes nothing. `undefined > n` is
  `false` (NaN comparison), so the guard is only reachable when `total` is
  `null` AND `count` is negative — `null` coerces to 0 in a relational
  comparison where `undefined` does not. Both are outside the declared types.
  The clause is redundant rather than untested; it is left in place as
  defensive intent, and no test was contrived to kill it.

## 0.148.0

### Added
- **`PivotTreemap` is exported again.** `src/index.ts` had it commented out
  since 2026-05-12 with the reason "local-link build workaround: dir not
  committed"; the directory landed eight days later and the export was never
  restored, so a fully built, tested, showcased and documented component was
  unreachable by every consumer for ~11 weeks. Adds `PivotTreemap`,
  `PivotPills`, `bucketByDims`, `EMPTY_INNER_KEY` and 6 types — export surface
  1274 → 1284.

  Every health gate was green throughout, because none of them measures the
  export surface. `scripts/doc-coverage.mjs`'s header, which named this
  component as unexported, is corrected in the same change.

## 0.147.0

### Added
- **Render coverage for the whole `Alarm` cluster** — `AlarmBands`,
  `AlarmHotZones`, `AlarmOverlay` and `AlarmStripeDefs`. Only the pure
  `alarm.ts` pipeline had tests; none of the four renderers was ever mounted.
  `componentsNeverRendered` tightens 25 → 21. 17 mutations, all caught.

  Mounted in a **real `<Chart>`**, matching the eleven existing slot tests in
  `src/components/Chart/`. `<Chart>` takes `width`/`height` as plain number
  props and measures nothing, so jsdom is not an obstacle; an explicit zero
  margin makes inner == outer, so a domain value and its pixel are the same
  number and the geometry assertions read directly.

  What is now pinned for the Alarm cluster:
  - The `Math.max(1, …)` **width floor** on both bands and zones — without it a
    range whose ends land on one pixel renders zero-width, i.e. an alarm that
    happened but is invisible. That is the exact case `AlarmHotZones` exists
    for.
  - **Lane math**: stair-stepping by `idx * laneH`, the `Math.max(1, laneCount)`
    guard (a zero lane count makes `laneH` Infinity), and the `clamp` that
    keeps an out-of-range `laneIndex` inside the plot instead of below it.
  - `AlarmStripeDefs` keeps **geometry numeric and paint tokenised** — SVG
    geometry attributes do not resolve `var()`, so a "consistency" refactor
    that tokenised `width`/`height` would collapse the tile to 0/NaN. Also that
    one `spacing` drives both the tile box and the line length, or the motif
    stops tiling seamlessly.
  - The `patternId` round-trip between `AlarmStripeDefs` and `AlarmHotZones`.
    `fill="url(#id)"` resolves document-wide, so a fixed id would silently make
    a second overlay adopt the first one's stripe.
  - `AlarmOverlay`'s **paint order** — bands before zones, per its own comment,
    invisible until a band and a zone overlap — and that hot-zone detection is
    per series rather than across the merged set.

## 0.146.0

### Added
- **Render coverage for the `DateRangePicker` sub-components** — `CalendarGrid`,
  `CalendarHeader`, `PresetButtons` and `TimeInputs` are private to the folder
  and had no test that mounted them; only the composed `DateRangePicker` and
  the pure `calendarUtils` did. `componentsNeverRendered` tightens 29 → 25.

  Mutation-tested like 0.145.0: 13 mutations, all caught. The fixture month is
  **March 2026 on purpose** — the 1st is a Sunday, the worst case for the
  Monday-first offset `(getDay() + 6) % 7`. A month starting on Monday lets an
  off-by-one through.

  What is now pinned:
  - `CalendarGrid` renders a fixed 42-cell six-week grid, Monday-first, with a
    Sunday-starting month pushed to the 7th slot and the first six filled from
    the previous month.
  - The **hover preview only applies while `rangeEnd` is unset** — once a range
    is committed, moving the mouse must not repaint it — and the previewed end
    is **clamped to `maxRangeDays`** rather than following the cursor.
  - `maxRangeDays` disables **symmetrically** around the pending start, and
    disables nothing when either the anchor or the cap is absent.
  - The today marker via fake timers, so it asserts rather than depending on
    the day the suite runs.
  - `PresetButtons` guards on `presets?.length`, so an **empty array renders no
    row at all** — not an empty one that still costs its gap and border.
  - `TimeInputs` keeps `type="time"` on both inputs (the whole design decision
    — a downgrade to `type="text"` is invisible in a DOM snapshot but drops the
    browser's hh:mm UI and validation), and reports a cleared input as `""`.
  - Every `<button>` in the folder carries `type="button"` so a picker mounted
    inside a form cannot submit it.

### Changed
- `componentsNeverExecuted` tightens 12 → 11, and the one that left is
  **`TimeInputs`** — the module `scripts/execution-coverage.mjs`'s own header
  cites as the motivating example of dark code: "no owning suite AND never
  executes, because it sits behind a condition inside a Popover that the tests
  open but never satisfy". It now executes.

## 0.145.0

### Added
- **Render coverage for the whole `DataDisplay` cluster** — `DateTimeRange`,
  `MetricCard`, `NumberWithUnits`, `ResultDisplay`, `ResultPanel` and
  `StatsTable` had no test that mounted them. `componentsNeverRendered`
  tightens 35 → 29.

  Per #12541's own rule these are not smoke tests: each asserts the
  component's actual decisions. Every branch claimed is **mutation-tested** —
  the guarded line was broken, the suite confirmed red, and the line restored.
  That caught one hollow test of my own (see below).

  What is now pinned, in rough order of how quietly it would break:
  - `NumberWithUnits` uses `v == null`, not a falsy check, so a reading of
    **zero renders "0" and not "—"**. `precision` is inert on a value that is
    already a string.
  - `MetricCard`'s `"default"` colour deliberately emits **no** modifier class;
    a refactor to `if (local.color)` would emit `sui-metric-card--default`,
    which no CSS rule matches.
  - `ResultPanel`'s `formulaProvider` default is `!== false`, not a truthiness
    check — flipping it would silently disable formula highlighting everywhere
    the prop is not passed.
  - `StatsTable`'s `?? ""` on `getRowClass`, without which a row whose callback
    returns `undefined` gets the literal class `"undefined"`. Also that
    `align` defaults to left on **both** header and cell, and `width` is
    header-only.
  - `DateTimeRange` delegates to `formatDateTimeRange` and passes `mode`
    through; asserted against the formatter's own output, so changing the
    formatting rule does not require editing these.

### Changed
- `componentsNeverExecuted` tightens 16 → 12. `MetricCard`, `NumberWithUnits`,
  `ResultPanel` and `StatsTable` were **dark** — not merely unmounted, but never
  executing a line under the whole suite. That is a separate ratchet from
  `health.mjs`, with its own baseline (`scripts/execution-baseline.json`),
  enforced by the `test` CI job.

### Fixed
- **`ResultDisplay.highlighted`'s doc comment overstated its coupling.** It
  read "when true (and `highlightable`)", but `.sui-result-display--highlighted`
  is a standalone CSS rule, so `highlighted` paints on its own. The comment is
  corrected; the **behaviour is unchanged deliberately**, since coupling them
  would silently stop painting for anyone already relying on it.

## 0.144.0

### Removed
- **`SidebarSelectorDemo` is no longer part of the public API.** It was a demo
  harness, not a library component: zero props, a fixed `<h3>Episode
  Selector</h3>`, and a hardcoded 79-line fixture of *Avatar: The Last
  Airbender* episode records. `src/components/Selector/index.ts` is
  `export * from "./SidebarSelector"`, so it reached the package root and was
  importable.

  It genuinely shipped — the fixture strings were in `dist/index113.js` and in
  the 7627-byte SSR chunk. That chunk is now 5150 bytes. Its dead CSS
  (`.episode-demo`, `.episode-demo__heading`) went with it.

  The showcase that rendered it had already written down the reason it should
  not exist: "a client that renders it inherits SUI's demo dataset, which is
  never what a client wants." That showcase section is removed too; the section
  above it already demonstrates the same three pieces against the showcase's
  own fixture.

  `EpisodeCard`, `EpisodeSelection` and their types are **kept**. Despite the
  domain-flavoured naming they are a tested, showcased renderer pair the
  showcase describes as packaged — a different question from this one.

### Changed
- `undocumentedExports` tightened 160 → 159 (the removed export was one of
  them).

## 0.143.0

### Added
- **`createStatusFlowChart` — the StatusFlowChart family is reachable from the
  package root for the first time.** `src/index.ts` re-exported exactly one
  thing from that folder: the `StatusFlowNode` **type**. The component, its
  factory and the three layout helpers `COMPONENTS.md` describes as "exposed
  for testing" were all unreachable, so the documented API could not be
  imported one value at a time.

  Same class of bug as the `DailyDateAxis` one fixed in 0.142.0 — a named
  re-export narrower than the family barrel — but type-only, so nothing of the
  value surface arrived at all. Nothing here is breaking; it is a surface that
  was documented but never shipped.

  Now exported: `createStatusFlowChart`, `pickVisibleCols`, `assignColumns`,
  `resolveParentStatuses`, and the types `StatusFlowChartDataProps`,
  `StatusFlowChartOverrides`, `StatusFlowRenderContext`, `StatusFlowColumn`,
  `StatusFlowBreakpoint`, `ColAssignment`.

  The **base component stays unexported**, per the curried-only policy. Its
  config parameter is `Pick<…>` rather than `createSwimlaneChart`'s
  `Partial<Pick<…>>`: seven of these props are required and have no sensible
  library-wide default, because there is no universal status taxonomy. Keeping
  them required makes a variant that cannot lay anything out a compile error
  instead of a blank box at runtime. For the same reason the family ships **no
  pre-baked curried variants** — SUI has nothing to bake.

### Fixed
- **`COMPONENTS.md` no longer advertises `variant`/`size` props on three
  components whose bases are deliberately unexported.** `StatusBadge` (`:138`),
  `AlertBox` (`:824`) and `EmptyState` each had an entry of the form "Key
  props: `variant` …, `size` …" with no mention of a factory or a curried
  variant, sitting in a section whose other entries *are* directly importable.
  A reader had no signal these were different — and #16394 is the evidence that
  consumers acted on it, importing `StatusBadge` and `AlertBox` straight out of
  the manifest.

  Each entry now names the base as unexported, splits data props from the
  overrides baked at definition time, and lists the factory and every curried
  variant. `EmptyState` was the subtlest: the *name* is exported, so no import
  breaks — but it is itself a curried variant, and passing the documented
  `variant` or `size` is a type error.

  Every claim in the rewritten entries is pinned against the compiler, positive
  and negative.

- **The `CashflowChart` bullet named a component that does not exist.** Only
  `WeeklyCashflowChart` is exported; the entry's own example already imported
  that name. Renamed the bullet to match.

### Changed
- `undocumentedExports` tightened 172 → 160. The twelve are the curried
  variants and factories named in the rewritten Badge/Feedback entries.

## 0.142.0

### Fixed
- **`DailyDateAxis`, `dayCellContent` and `dayCellContext` are importable from
  the package root.** They were exported from
  `src/components/DateAxis/index.ts`, shipped in the tarball, and documented in
  `COMPONENTS.md` with a copyable example — but no consumer could import them.

  `src/index.ts` re-exports the DateAxis family by an **explicit list** rather
  than `export *`, because the family's `Cell` type collides with the `Cell`
  table component at the root surface. The explicit list never grew when these
  three were added to the family barrel. Every existing `DailyDateAxis` test
  imported from `./DailyDateAxis`, so the suite was green throughout; the new
  test imports from the root instead.

  Also exported: the `DailyDateAxisProps` and `DayCellContext` types.

### Changed
- **`COMPONENTS.md`'s `ConnectionStatus` example no longer teaches a broken
  import.** It imported the base `Row` — unexported under the curried-only
  policy stated at the top of the same file — and passed `gap="xl"`, which is
  not in the `xs|sm|md|lg` scale. Now uses `LooseWrapRow`, a zero-prop curried
  variant whose documented purpose is exactly this (tile-to-tile spacing on a
  dashboard of widgets).

### Added
- **`brokenDocImports` health metric**, ratcheted at **0**. Counts import
  specifiers in `COMPONENTS.md`'s fenced examples that name something the
  library does not export. Unlike `undocumentedExports` it carries no judgment
  — an example a reader copies either compiles or it does not — so it is
  ratcheted at zero rather than burned down.

  It found the three bugs above on its first run, and it matches on the import
  statement alone: naming a base component in prose is what the manifest is
  *for*, while writing `import { Row }` is a different claim.

### Added
- **`scripts/export-surface.mjs`** — type-level extraction of the public API
  (dside `sui` 16389). Tooling only; nothing about the shipped library changes.

  `collectExportSurface` in `export-usage-report.mjs` resolves the barrel chain
  with regexes and answers *which names* are exported. This answers *what they
  are and what props they take*, via `ts.createProgram` + `getTypeChecker` —
  the semantic half nothing in `scripts/` had. It is an addition, not a
  replacement: the two were cross-checked and agree exactly on the name set
  (1260 names, zero symmetric difference), and that agreement is now pinned by
  test, so the cheap extractor stays trustworthy for name-level work.

  Of the 1260 exports: 533 types, 524 components, 95 factories, 95 functions,
  11 consts, 2 namespaces — nothing unclassified. 2405 component props are
  extracted with their real declared types, literal unions intact.

  Two decisions worth knowing about:

  - **Own props are separated from the inherited DOM surface** by declaration
    site. Unfiltered, `PrimaryButton` reports 474 properties, because Solid
    folds in every HTML button attribute; only 3 are the component's own. This
    also makes currying visible in the types — `variant` and `size` are absent
    from `PrimaryButton` because `createButton` bakes them, so the extracted
    table shows what a caller may actually pass. That is the curried-only
    policy COMPONENTS.md states in prose and cannot enforce.
  - **Components are identified by shape, not arity.** `getCellValue(row,
    column): JSX.Element` and `formatCompactDuration(ms)` both defeat the
    obvious heuristics and would be filed as components with zero props —
    indistinguishable downstream from a real component that has none.

  Downstream of this and landing separately: generated prop tables for
  COMPONENTS.md, and piece 2 of #12565's export-breakage gate. The honest
  doc-coverage metric is the entry below.

### Changed
- **`undocumentedExports` replaces the `undocumentedComponents` health metric**
  (dside `sui` 16389). Tooling only; nothing about the shipped library changes.

  The old metric read **0** for its entire life. It asked whether each of the
  145 `src/components/<Dir>` names appeared anywhere in `COMPONENTS.md`. Two
  problems, and the second is the one that mattered:

  - Directory names are short and generic, so they matched other components'
    prose. 145 of 145 passed while **32 had no section of their own** —
    `PivotGrid`, `FilterBar`, `DatePicker`, `CurrencyInput`, `EditableTitle`
    among them.
  - The granularity was wrong in a way no fix at the directory level reaches.
    619 exported components and factories live in those directories, and adding
    one to a directory already mentioned was **never checked at all** — the
    common case, since a new curried variant lands in an existing family.
    `Chart/` alone exports 40 names against one mention of "Chart".

  Same question, correct subject: does each exported *name* appear in the
  manifest? Measured at `049bb92`: **172 of 619 are named nowhere**, so that is
  the new ceiling (`scripts/health-baseline.json`) and it ratchets down from
  there. A mention anywhere still counts — see `docs/adr/0008` for why the bar
  is deliberately not "has its own section", which would read 384.

  The new metric also stops demanding documentation for components that are not
  public API (`PivotTreemap`, `StatusFlowChart` export nothing today), and
  starts demanding it for `create*` factories, which the manifest's own policy
  tells callers to reach for. `npm run doc-coverage -- --list` prints the
  backlog.

## 0.141.0

### Changed
- **`<Combobox disabled>` now disables the text input, not just the trigger**
  (dside `sui` 12528). Applies to both single and multi mode.

  The dropdown button was disabled while the text field stayed fully editable
  and focusable, carrying no `disabled`, `aria-disabled` or `data-disabled` at
  all — so a disabled combobox still accepted typing, and `onInputChange` still
  fired.

  The cause is a Kobalte contract that is easy to get backwards: `disabled` is a
  **root** prop (it is in Kobalte's `FORM_CONTROL_PROP_NAMES`), and the parts
  derive their rendered state from the FormControl context the root populates.
  Passing `disabled` to `Combobox.Input` or `Combobox.Trigger` directly feeds
  only that part's *interaction guard* — never its attributes. Both components
  were doing exactly that, and `disabled` was split into `local` so the root
  never saw it. It now goes to the root, and the redundant part-level props are
  gone so the next reader doesn't repeat the mistake.

  The input gets native `disabled` **and** `aria-disabled`. That is Kobalte's
  choice rather than ours — both come off the same `formControlContext
  .isDisabled()` in its `ComboboxInput` — which settles the accessibility
  question the ticket raised about `aria-disabled` + `readonly` as an
  alternative.

  A test asserting the old behaviour (`"leaves the text input editable when
  disabled (known gap)"`, added by #84 to pin the defect) is replaced by tests
  for the real contract. Multi mode, which had the identical bug, had no
  disabled coverage at all and now has some.

- **The `usage-manifest` pre-push check warns instead of blocking** (dside
  `sui` 12565). Tooling only; no library code changed.

  It had refused four consecutive unrelated pushes, every one of which went
  through with `--no-verify`. The last block was five **line numbers** moving in
  `thorcasting-ui` because someone added three lines above an import — no export
  was added or removed. A gate that trains you to bypass it is worse than no
  gate.

  It cannot be a gate in this shape for two reasons. It compares against
  consumer **working copies** on whoever's machine is pushing — unpinned,
  possibly mid-feature — so one developer's uncommitted work fails the other's
  unrelated push, and the printed remedy ("regenerate and commit") would commit
  a snapshot of that working tree into this repo.

  More seriously, **it is silent on the change it exists to catch.** `--check`
  compares the committed manifest against a fresh consumer scan; the manifest
  records consumers' imports and never SUI's exports, so deleting an export
  changes neither side. Remove something `thorcasting-ui` imports and the check
  passes. It blocked the noise and permitted the harm.

  `docs/usage-manifest.json` is now explicitly a **report**: regenerate it with
  `npm run usage-manifest` when you want the survey — above all before deleting
  or renaming an export, which is the moment a stale one misleads you. The gate
  worth having asks "does any repo tracking `main` unpinned import a name this
  push no longer exports?" Designed and filed on dside `sui` 12565.

  **Correction to the sentence that stood here:** this entry claimed the gate
  "needs SUI's own export surface — the tool does not compute it today". That
  was wrong. `scripts/export-usage-report.mjs` has computed it all along; see
  the fix below. What is still genuinely missing is each consumer's declared
  dependency **range**, which is what scopes the check to repos tracking `main`
  unpinned rather than pinned to an old version.

### Fixed
- **`export-usage-report` missed namespace re-exports, and half the consumers**
  (dside `sui` 12565). Tooling only; no library code changed.

  Two independent defects in `scripts/export-usage-report.mjs`.

  It matched `export * from "./x"` but not **`export * as ns from "./x"`**, so
  `fn` and `fields` (`src/index.ts:78` and `:81`) were absent from the computed
  surface. The visible consequence was a false alarm pointing at an innocent
  consumer: `jtf-ui`'s legitimate `import { fields }` was the report's only
  BROKEN import, and it was an artifact of the extractor. The namespace alias is
  now added without recursing into the module, because its members are reachable
  only as `ns.Member` — hoisting them would trade a false broken-import for a
  false clean one.

  Separately it discovered consumers itself, walking `resolve(repoRoot, "..",
  "..")` to depth 3. That reaches `<ws>/dside/dside-ui` but stops one level short
  of `<ws>/rhinotools/netsuite_extract_rs/ui`, so it reported **4 consumers where
  `usage-manifest` finds 7** — the same machine-layout assumption 12565 was filed
  about, surviving untouched in a second script. Discovery is now imported from
  `usage-manifest.mjs` (`discoverRepos`, `WORKSPACE_ROOT`) rather than
  reimplemented, so the two tools cannot disagree about who consumes SUI again.

  Finding the missing three surfaced **three real broken imports**, all in
  `migration-dashboard` (`netsuite_extract_rs/ui`), which tracks `main` unpinned
  via `github:primestageprime/solid-ui-components`: `StatusBadge` (3 sites),
  `HUDPanel` (2), `AlertBox` (1). None is an extractor artifact — `StatusBadge`
  and `AlertBox` are bases their own barrels mark "intentionally NOT exported"
  (use `createStatusBadge` / `createAlertBox`), and `HUDPanel` was removed from
  the package root in 0.54.0. Reported, not fixed: the repair belongs in that
  repo.

  `scripts/export-usage-report.test.ts` is new and covers both re-export forms,
  renames, the type/value split, and cycle termination.

## 0.140.0

### Added
- **`ThemedNumberInput` takes a `size` prop** (`"sm" | "md"`, default `"md"` —
  nothing existing moves). dside `sui`#12583.

  It was the one control in the family that rendered at exactly one size:
  `Button` has `--sm`, `Toggle` has `size="sm"`, `Dropdown` has `size="sm"`, but
  a number input was fixed at 43px by a hardcoded `padding: 12px`, so it became
  the tallest thing in any dense row and set that row's height. Thorcasting's
  chart pages hit this — the strip above the chart measures 29px on six pages
  and 43px on the two carrying a `YAxisControl`, dropping the chart 14px on
  exactly the pages with no reason to differ.

  `sm` is pinned to **29px** to match `Button --sm`: 1px border + 5px padding +
  a 17px line box + 5px padding + 1px border, with the line box stated rather
  than inherited from the UA's `normal` so a theme's font metrics cannot drift
  a toolbar row. The stepper triggers drop from a 28px to a 20px floor, since
  two stacked triggers sharing 27px of inner height would otherwise be wider
  than they are tall.

  The size modifier is now always emitted (`sui-number-input--md` as well as
  `--sm`), matching `Button` and `Dropdown`, so a theme can hook either size
  without keying off the absence of a class.

  This unblocks removing thorcasting-ui's `.yaxis-control
  .sui-number-input__input` override in `src/app.css`, which reaches into SUI's
  internal class names. It is also the prerequisite for #12296 (porting
  `YAxisControl` into SUI): a 43px number input is why the composed control
  could not sit in a toolbar either.

## 0.139.0

The first four entries had been sitting on `main` unpublished since 0.138.0:
`package.json` still named a version the registry already had, so each of their
publish runs correctly found nothing to do. All four are tooling-only, which is
why it went unnoticed. This release carries the version bump that ships them.

### Added
- **`componentsNeverExecuted` — a measured answer to "which components are
  dark?"** (dside `sui`#12541). Tooling only; no library code changed. New gate
  in the **`test`** CI job, baseline `scripts/execution-baseline.json` at **17**
  (19 when it landed; the Removed entry below took two more out).

  `componentsNeverRendered` is static, and a static rule cannot answer whether
  code runs. The obvious extension — count a module as covered when a mounted
  parent renders it — was measured against a real coverage run **before** being
  written, and it was wrong in both directions on the first list it produced:
  it would have cleared `TimeInputs` (0 of 7 functions ever called — it sits
  behind a condition inside a Popover the tests open but never satisfy) and kept
  `Section` (18 of 23) and `StaticSplitLayout` (21 of 25). Reachability in the
  JSX is not execution. So this metric is measured, not inferred.

  The two are **companions, not replacements**, and disagree on purpose: the
  static one asks *does a suite own this module*, the new one asks *is it dark*.
  `Chart/Crosshair` runs on every `ThroughputChart` test but owns no suite; only
  `TimeInputs` is dark. Of the 37 modules with no owning suite, **18 execute
  anyway and 19 do not** — and two of the 19 (`VirtualTable`, `GroupedTable`)
  are deleted in the Removed entry below, which is why the baseline lands at 17.

  It reads **function** coverage, never lines: v8 attributes module
  initialisation to the file, so `GroupedTable` — zero call sites in this repo
  or any consumer — still showed 1.8% of lines against 0 of 22 functions when
  it was measured on 2026-08-04, days before its deletion. The
  floor is exactly zero rather than a percentage, for the same reason the older
  metric's is: any other number re-opens a "how much is enough" argument the
  ratchet deliberately refuses.

  Cost, measured rather than estimated: the `test` job gains `--coverage`
  (+8% wall locally, +19% CPU; ~+20s on a 2-core runner) and does not become the
  critical path. It cannot live in `health` — that job is a fast static pass and
  must not spawn the suite.

### Fixed
- **`componentsNeverRendered` could not see the Curried Variant pattern**
  (dside `sui`#12541). Tooling only; no library code changed. Ceiling **44 → 37**.

  A Primitive that ships a Factory exports no component value at all — the name
  a test writes as JSX is born next door in `variants.ts`, where the Factory is
  called with Override Props locked in. The rule matched JSX against names the
  *module itself* exported, so `<ActionList>` never matched `createActionList`
  and `ActionList.tsx` read as never rendered. It has **555 lines of tests that
  mount it thirty-odd times**, and it was the top recommendation on the
  burn-down ranking — the second time in two days this metric was about to send
  someone to write tests that already existed (see 0.137.0's generic-JSX fix).
  Seven modules were cleared: `ActionList`, `AnimatedSwimlaneChart`,
  `ChartCanvas`, `AlertBox`, `FileDropZone`, `MessageBubble`, `ThreadGroup`.

  Two adjacent holes closed with it. A module exporting **only** Factories
  matched no PascalCase value and was `skipped` — dropped from the metric in
  both directions, which is exactly the escape hatch the header claims is shut;
  `FormulaDecomposition.tsx` had been sitting in it. And a Factory is as often
  curried **inside a test** (`const Result = createFormulaResult(cfg)`) as in
  `variants.ts`, so both now count.

  Attribution stayed narrow rather than folder-wide: the alias must come from a
  call to something imported through a relative specifier resolving to that
  module, the test must still *see* the module, and a variant one test curries
  for itself vouches for no other test. `Modal/variants.ts` curries two
  factories from two modules, and `ConfirmationModal.tsx` correctly stays on
  the list — nothing mounts any of its four variants. No module was newly
  accused; the change is strictly a false-positive removal.
- **The `usage-manifest` pre-push gate was inert on any machine but the one
  that wrote it** (dside `sui`#12565). Tooling only; no library code changed.

  `scripts/usage-manifest.config.json` held a map of name → **absolute path**,
  all of them under one developer's home directory. Everywhere else each path
  resolved `missing`, an all-missing branch fired, and `--check` returned
  having compared nothing — printing a line that reads like a routine skip.

  A local path override alone would not have fixed it: the emitted manifest
  recorded each repo's absolute `root`, so `--check`'s comparison against the
  committed file could never pass on a second machine even with correct paths.
  Both halves are gone.

  Consumers are now **discovered**: walk the parent of this checkout to depth 3
  and take every `package.json` declaring a SUI specifier in a dependency map.
  That survives both layouts in use (`<ws>/dside/dside-ui` and
  `<ws>/dside-workspace/dside-ui`) with nobody editing paths for anyone else.
  `SUI_WORKSPACE_ROOT` overrides where it looks.

  It also **found three consumers the hand-written list never had** —
  `taskmaster-v2-ui`, `rth-repair-portal-frontend`, and `migration-dashboard`
  (`netsuite_extract_rs/ui`), the last being the only `SelectableTable` caller
  in existence and the site of the silent-prop bug fixed in 0.137.0. The tool
  built to survey consumers could not see the consumer whose bug prompted the
  survey. Two of the three install via `github:`, tracking `main` with no
  version gate, which makes them the most important to watch, not the least.

  Repos are keyed by `package.json` `name` rather than directory, since three
  of them live in a directory called `ui` or `frontend`. Regeneration
  **merges**: a machine rewrites only the entries it can see and carries the
  rest forward, so neither developer's push deletes the other's repos.
  `--prune` is the deliberate way to drop a dead one. Discovery, merge and
  naming are covered by 27 new cases.

- **`componentsNeverRendered` counted two well-tested components as untested.**
  `mountsAny` required a delimiter after the tag name — `\s`, `/`, `>` or `.` —
  which is what stops `<WidgetPanel>` vouching for `Widget`. It omitted `<`, so
  a mount carrying an explicit type argument matched nothing at all. Solid
  components are generic functions and a test that pins a row shape writes the
  parameter out, so `<BucketQueue<Item> …>` and
  `<SplitQueueList<Row> …>` both read as *never rendered*.

  `BucketQueue` has **five** test files mounting it. Both components sat at the
  top of the risk ranking for the burn-down (dside `sui`#12541), so the metric
  was about to send someone to write tests that already existed — the precise
  failure mode `componentsNeverRendered` was introduced to end, since it
  replaced `foldersWithoutTests` for reading a permanent false `0`.

  The fix widens the delimiter class rather than loosening the match, so the
  `<WidgetPanel>` guard still holds; three cases pin the generic forms. The
  ceiling drops **46 → 44**, which is a measurement correction and not two
  components' worth of new coverage — no test was written for either.

### Removed
- **`VirtualTable` and `GroupedTable` are gone** (dside `sui`#12546), together
  with `VirtualTableProps`, `GroupedRow` and `RowspanColumn`. This is a
  **breaking change to the public export surface**, and the second half of the
  two-stage removal: 0.138.0 below is the warning release, which shipped the
  deprecation on its own before this break. See that entry for the survey
  behind it — zero JSX call sites and zero named imports across all seven
  SUI-dependent repos and an org-wide GitHub code search. Two later checks
  agreed: `docs/usage-manifest.json` names neither component anywhere, and the
  only call site left in this repo was a gallery section.

  Removed with them: the `@tanstack/solid-virtual` **dependency** (its only
  importer was `VirtualTable`), the `.sui-virtual-table__*` and
  `.hud-grouped-table__*` rules in `Table.css`, both gallery sections, both
  `COMPONENTS.md` entries, and the exemptions each carried in
  `scripts/style-rubric.json` and `prop-rubric.mjs` — a component's exemptions
  outliving the component is how a rubric quietly stops meaning anything. The
  `TableQuickFilter` gallery section now renders its filtered rows through
  `BaseTable`, which is what a caller should have been copying all along.

  Four ceilings drop as a consequence, not as separate work: `cssTypedProps`
  **12 → 10**, `inlineStyleSrc` **70 → 65**, `componentsNeverRendered`
  **37 → 35**, `componentsNeverExecuted` **19 → 17**. Deleting dead code is the
  only honest way a coverage ratchet ever falls without a test being written,
  and it is worth saying plainly that no test was written here. The dark-module
  backlog is **unchanged at 17** — these two were already discounted from it.

## 0.138.0

Published 2026-08-05 from commit `9ba00dd`. The version bump rode along with
the FilterBar fix below rather than a `chore: release` commit, so this section
was written after the fact — the package was already on the registry.

### Deprecated
- **`VirtualTable` and `GroupedTable` are scheduled for removal** (dside
  `sui`#12546). Both still work and still ship; using either now raises an
  editor/compiler deprecation warning. Removal lands in a later release, so
  there is a version in between that warns rather than breaks.

  **Neither has a single caller.** Surveyed 2026-08-04 across all seven repos
  depending on SUI (`jtf-ui`, `taskmaster-stdb-v2/ui`, `amygdala-ui`,
  `dside-ui`, `netsuite_extract_rs/ui`, `rth_repair_portal/frontend`,
  `thorcasting-ui`) and again via a GitHub code search over the whole
  `primestageprime` org: zero JSX call sites, zero named imports. For scale,
  the same survey counted 72 `FieldTable`/`SortableFieldTable` call sites and
  55 `BaseTable`. The only trace of `VirtualTable` outside this repo is a stale
  comment in `netsuite_extract_rs`'s dashboard sitting above code that now
  renders a `SelectableTable` — that migration already happened.

  **The two are deprecated for different reasons, and the distinction matters
  if either is ever revived.** `GroupedTable` is a clean component: it declares
  its own nine props rather than extending `BaseTableProps`, so it never made a
  promise it could not keep — it is the pattern `SelectableTable` was just
  fixed to follow. It is going solely because nobody uses it, and a single
  caller speaking up on #12546 is enough to un-deprecate it as-is.

  `VirtualTable` is not in that position. `VirtualTableProps<T> =
  BaseTableProps<T>` told the compiler its interface was `BaseTable`'s, and its
  docstring opened "Same API as BaseTable". Both were false: it renders its own
  `sui-virtual-table__*` class namespace with padding, font-size,
  text-transform, letter-spacing and colour set **inline per cell** instead of
  from the shared `Table.css`, so substituting one for the other visibly
  changes the table; and it ignores four of the props it declares (`spanRow`,
  `rowActions`, `fixedLayout`, `fit`), which land in `others` and get spread
  onto a `div` — the same silent-prop bug fixed in `SelectableTable` in 0.137.0,
  never fixed here. If virtualisation is wanted again, build it as an opt-in
  capability of `BaseTable` rather than reviving a second table implementation.

  This is also what settled the architecture review's proposal to fold
  selection, grouping and virtualisation into `BaseTable` as opt-in
  capabilities. Its headline benefit was making "grouped + selectable"
  expressible — and grouping has never had a caller, so the merge would have
  rewritten three renderers to enable a combination nobody has asked for.

### Fixed
- **`FilterBar`: a freshly-picked dimension could never be filled in from the
  UI.** The `(+)` menu synthesises a pending group for a dimension that has no
  term yet, and `renderGroups()` hardcoded `members: []` for it — so the
  popover always read "no matches", and a filter could only ever be started
  through a side channel such as a URL param.

  Additive: an `availableDimensions` entry may now carry an optional `members`
  list, used for the pending-group synthesis when present and falling back to
  the empty list otherwise. No existing caller changes behaviour.

  Found while porting `jtf-rth`s reports off `goose-ui`s `ReportFilterBar`,
  which inherited the same bug from goose — the gap was always in `FilterBar`,
  not in any one consumer.

## 0.137.0

### Added
- **`CashflowScrubChart` — `layer` on a `balanceSeries` entry, so a coincident
  overlay can paint ABOVE the primary balance line.**

  ```tsx
  balanceSeries={[
    { id: "range-hi", balanceCents: hi },                    // "under" (default)
    { id: "comparison", balanceCents: comp, layer: "over" }, // above the primary
  ]}
  ```

  SVG has no `z-index` — paint order is document order — and every overlay
  series was rendered before the primary polyline, unconditionally. A dashed
  scenario tracking the primary line exactly was therefore covered
  pixel-for-pixel: reproduced in thorcasting-ui with both polylines carrying
  BYTE-IDENTICAL 365-point strings, the chart reading as a single line. No
  consumer-side fix existed — CSS cannot reorder SVG painting, and the
  workaround (swap which line is "primary" via `balanceLineCells`) drags the
  selected/hover/marker dots onto the overlay and loses `buildLineSegments`
  null-gap breaking, since the primary line's `points` joins across holes.

  - **Ordering is per-series, not a chart-level flag**, because the motivating
    chart wants both at once: a range cone `"under"` and a comparison line
    `"over"` in the same plot. A single boolean cannot say that.
  - **Array order still decides z-order *within* each layer** — `layer` only
    picks which side of the primary line a series sorts onto. Both layers
    stay inside the same clip group, so nothing about clipping changes.
  - **Default is `"under"`**, so every existing chart paints exactly as before.
  - **Stroke width is now the thing to watch, not order.** SUI still defaults
    series to 1.4 against the primary's 1.6; `"over"` inverts who wins an
    overlap, so a series at or above the primary's width will cover it
    completely. The new showcase uses 1.2 on purpose — the solid line reads on
    both sides of the dashes, which is the point of putting it on top at all.

  Deviation bands are untouched: they stay at the very back regardless of
  their series' `layer`, since an area fill has no business over the lines.
- **A shared DOM test harness — `src/test-utils/`** (`fakeSizer`, `fakeRects`,
  `pointer`, `drag`, plus the existing `domStructure`, behind one barrel).
  Test-only; no production source changed and no public API moved.

  jsdom ships no `ResizeObserver`, no `matchMedia`, no `PointerEvent`, no
  pointer-capture methods, no `DataTransfer`, and performs no layout. Every
  test file worked around that privately: **16** carried a `ResizeObserver`
  fake in **four incompatible shapes** (silent no-op / fire-on-observe /
  recorder with a static registry / externally-triggerable), 8 spied on
  `getBoundingClientRect` with 5 independent layout models, 5 copied the same
  `makeDataTransfer` + `fireDrag` + `flush` trio verbatim, and 3 wrote their
  own `firePointer` with mutually incompatible `pointerId` / `clientY`
  conventions. A fix to any one never reached the others.

  - **`observeSize.ts:90` is the only `new ResizeObserver` in the library**, so
    one double at that global covers every measuring component.
  - **`resize()` is awaitable.** `observeSize` defers its callback out of the
    observer dispatch through rAF; the promise resolves once that frame and
    Solid's flush have run, so a caller awaits once and asserts without
    knowing the deferral exists. Its change-guard is real too — resizing twice
    to the same rounded size delivers once.
  - **`installRects` shares the installation, not the geometry.** The spy,
    the delegate-to-original fallback and the restore dedupe; the policy stays
    a parameter (`verticalRows` static and keyed by `data-dnd-id`, `liveFlow`
    reflow-aware and keyed by DOM order) because those two models are
    genuinely different and collapsing them would make the model the thing
    needing its own tests.
  - **`matchMedia` gets a `matches: false` default in `test-setup.ts`;
    `ResizeObserver` deliberately does not.** All three `matchMedia` call
    sites guard on `typeof`, so the default is behaviour-identical while
    making the reduced-motion branch reachable at all. A default
    `ResizeObserver` would not be: 25 test files render a measuring component
    without stubbing anything, and delivering `{width: 0, height: 0}` would
    flip `OverflowNav`, `FilterBar`, `ResponsiveMoney` and `SwimlaneChart`
    into their collapsed branches mid-suite.
  - `src/internal/dom/observeSize.test.ts` keeps its own lower-level double on
    purpose — its subject *is* the scheduling the shared sizer hides.

  Harness code is written function-first with hand-rolled save/restore rather
  than `vi.spyOn`, because `src/test-utils/` is **not** excluded from
  `scripts/health.mjs` (it skips only `.test.` files) and because keeping
  vitest out of the module keeps it out of the published
  `dist/test-utils/*.d.ts`. `dotChains` and `collectionMethodCalls` are
  unchanged at 7 / 31.

- **First test coverage for two previously-unreachable areas.** +54 tests.
  - `SwimlaneChart` responsive collapse (`helpers.test.ts` 19,
    `SwimlaneChart.responsive.test.tsx` 9). The entire container-width-driven
    collapse path had never executed under test — `SwimlaneChart.test.tsx`
    mounts every case with `responsiveCollapse={false}` and says so in its own
    header. Thresholds are derived from `widthForDepth` rather than guessed.
    Also documents a non-obvious transient: a node that re-enters while its
    outgoing copy is still animating renders twice until `NODE_LEAVE_MS`
    elapses, by design.
  - `Combobox` (`Combobox.render.test.tsx`, 21). The component had **zero**
    `render()` calls against 589 lines; the emphasis is the backspace wiring,
    where `computeBackspaceAction` was exhaustively unit-tested but its
    integration never was.

- **Render coverage for the untested Layout primitives** (`Grid.test.tsx` 13,
  `AutoStack.test.tsx` 14, `Sidebar.test.tsx` 23). `Sidebar` is the substantial
  one — 170 lines of width signal, localStorage round-trip and three resize
  paths, none of it previously executed. The mirrored direction for a
  left-edge handle is now pinned on both the pointer and keyboard paths (two
  independent sign flips that have to agree). `Grid` and `AutoStackRow` each
  pin a sharp edge worth knowing about: passing `style` as a **string** rather
  than an object replaces the computed base, silently discarding
  `grid-template-columns` / `--auto-stack-break` with no warning.

- **First test coverage for `SelectableTable`** (`SelectableTable.test.tsx`, 35
  tests). 295 lines, seven reactive primitives and six handlers, never mounted
  by any test — the highest-logic-density entry in the
  `componentsNeverRendered` backlog. Ratchet 47 → 46.

  Selection is driven through the checkbox **label's `mousedown`**, not the
  input's `change`: the component calls `preventDefault()` there so it can read
  `shiftKey` and own the toggle, leaving `onChange` an empty function. A test
  firing `change` would assert nothing and pass.

  Two narrow rules are pinned as-is rather than as they arguably "should" be,
  since changing either is a behaviour change to a public component: shift-click
  only **adds** a range (it never clears one), and select-all / indeterminate
  consider only the **currently rendered** rows, so a selection made before a
  filter narrowed `data` survives — which is why `toggleAll` deletes ids
  individually instead of assigning a fresh `Set`. `Clear` is deliberately the
  opposite and drops everything.

  Verified by mutation: five changes to the selection logic (empty-table
  select-all guard, the indeterminate bound, deselect-all wiping off-screen
  ids, the row-click checkbox guard, shift-range add→delete) each fail between
  one and four tests.

### Removed
- **Dead shift-tracking listeners in `SelectableTable`.** A document-level
  `keydown`/`keyup` pair, one per mounted table, maintained a `_shiftHeld` flag
  that nothing read — shift-select takes `shiftKey` off the mousedown event.
  No behaviour change; surfaced while writing the coverage above.

### Changed
- **`SelectableTableProps` no longer declares six props its renderer cannot
  honour** — `fill`, `fixedLayout`, `fit`, `spanRow`, `rowActions` and
  `onRowHover` are `Omit`ted from the inherited `BaseTableProps`. Passing one
  is now a type error rather than a silent no-op. **Potentially breaking**, but
  every break it produces is a call site that was already doing nothing; no
  consumer surveyed passes any of the six.

  These were split from the four that were merely *unwired* (see Fixed) on
  cost, not on convenience. `fixedLayout` and `fit` are one-line class toggles,
  but `fixedLayout` only truncates when the cells also clip, and this renderer
  sets no `overflow`/`text-overflow`/`white-space` from `column.width` or
  `column.ellipsis` the way `BaseTable`'s `cellStyle` does — the class alone
  would look implemented and do nothing visible. `fill` needs the frame *and*
  the action-bar column to become flex-fill contexts, which jsdom cannot verify
  at all. Add one back by implementing it and removing it from
  `SelectableTableOmitted`, never by widening the type.

- **The health ratchet now fails on a metric with no ceiling recorded.**
  `classify()` skipped any metric whose baseline was `undefined` — "it has no
  ceiling to compare against" — and `health.mjs` then printed *"✓ No
  regressions, and every ceiling is tight"*. Observed live while adding
  `componentsNeverRendered`: it computed 50, enforced nothing, and the run
  congratulated itself. It was only harmless because the same change ran
  `--update-baseline` immediately after.

  This is the failure the ratchet already refuses in the other direction — an
  unrecorded gain leaks back with CI green throughout; a metric with no ceiling
  never catches anything with CI green throughout. `classify()` returns them as
  `unbaselined`, the report marks them `✗ NO CEILING (enforcing nothing)`
  instead of `(no baseline)`, and they fail alongside unrecorded improvements
  under one message with one remedy. A recorded `0` is still the tightest
  ceiling there is and is unaffected. (dside `sui` #12542)

- **`foldersWithoutTests` is replaced by `componentsNeverRendered`**
  (`scripts/render-coverage.mjs`, surfaced by `npm run render-coverage`). The
  old metric read 0 across all 145 component folders and always had: a folder
  passed on the mere presence of a file containing `.test.`, whatever that file
  tested. `Combobox` satisfied it with 589 lines of component, zero `render()`
  calls and a real defect (#12528) behind the green.

  The replacement asks whether some test both **sees** a component module — a
  relative import resolving to it, or to a barrel that re-exports it — **and
  mounts** it, as the JSX tag of a PascalCase value it exports. Both halves are
  load-bearing and are pinned by mutation in `render-coverage.test.ts`: drop
  "must mount" and Combobox passes again (it imported a type); drop "must see"
  and `Layout/Grid`'s tests vouch for `Chart/Grid`, a different component that
  happens to share a name.

  Ratcheted at **47** (50 at introduction, less the three Layout primitives
  above). "Mounted once" is a floor, not coverage — depth is not mechanical and
  does not belong in a ratchet — but it is the question the old metric only
  pretended to answer. Backlog: dside `sui` #12541.

### Fixed
- **`SelectableTable` honours `emptyMessage`, `compact`, `hoverable` and
  `striped`, which it had silently discarded** (dside `sui` #12547). It gains
  the empty state it never had: with zero rows it now replaces the table with
  `.hud-table__empty` carrying the caller's message, falling back to
  `BaseTable`'s "No data available".

  `SelectableTableProps` extended `BaseTableProps` wholesale while `splitProps`
  listed only the eleven props the renderer read. The rest fell into `others`
  and Solid spread them onto the frame `div` — a clean typecheck, a stray DOM
  attribute, and no behaviour. This was live: `netsuite_extract_rs`'s dashboard
  passes `compact`, `hoverable` and
  `emptyMessage="No tables match the current filters."` over filtered data, so
  filtering to zero rows showed a bare header and the sentence explaining why
  never rendered.

  **Behaviour change — `stickyHeader` now defaults ON**, matching `BaseTable`
  and the doc comment the two share. It read `if (local.stickyHeader)` here
  against `!== false` there: one prop, one type, one doc, opposite defaults.
  Pass `stickyHeader={false}` to opt out. The only known consumer call site
  passes it explicitly and is unaffected.

- **`Combobox.test.tsx`'s header no longer claims jsdom is broken repo-wide.**
  It cited an `html-encoding-sniffer` / `ERR_REQUIRE_ESM` failure as the reason
  the component had no render coverage. That no longer reproduces (verified
  2026-08-04); the stale note was actively discouraging the tests the component
  needed. The file stays pinned to the node environment only because its own
  scope is genuinely DOM-free.

### Known
- **`<Combobox disabled>` still accepts typing** (dside `sui` #12528). The
  trigger is correctly disabled (`disabled`, `data-disabled`, listbox will not
  open); the text input is not, and carries no `disabled` / `aria-disabled` /
  `data-disabled`. `ComboboxSingle.tsx:130` passes `disabled` straight to
  Kobalte's `Input`, but Kobalte's root owns that prop and propagates through
  context — and `disabled` is split into `local` at `Combobox.tsx:100`, so the
  root never receives it. Left unfixed here: it is a behaviour change to a
  public component and wants a deliberate a11y call (Kobalte may keep a
  combobox input focusable on purpose, making `aria-disabled` + readonly the
  right target). Pinned by a clearly-labelled test that goes red when fixed.

## 0.136.0

### Added
- **`NestedList` / `NestedListItem` — the library's hierarchical-indent Layout
  Primitive** (`src/components/Layout/NestedList.tsx`, owns `NestedList.css`).
  Purely additive; nothing else changed shape.

  There was no component expressing "this row is one level deeper than that
  row", so consumers invented one. dside's Work Inspector reached for `GrowBox`
  per child row — but `GrowBox` is `flex: 1 1 0%`, and as a direct child of a
  COLUMN flex container that is *vertical* growth: every row stretched to
  190.6px around 52px of content and read as gaps between the cards.
  `.sui-nested-list__item` is `flex: 0 0 auto` precisely so that cannot recur.

  - **Recursive by construction.** Depth comes from a Solid context the item
    provides to its own `subtree` slot, so a recursive render function is just
    the component wrapping itself — no `level` integer threaded through call
    sites. An explicit 1-based `level` (the literal `aria-level` value)
    **re-seeds** the context, which is what a virtualised list rendering row
    4000 without its ancestors mounted needs. Level 1 = zero indent.
  - **`role="list"` / `role="listitem"` + `aria-level`, deliberately NOT
    `role="tree"`.** WAI-ARIA 1.2 lists `aria-level`/`aria-posinset`/
    `aria-setsize` among `listitem`'s supported properties (nested lists are
    their canonical use), so AT gets exact depth. `tree` carries the same
    attributes but owes the full keyboard contract — roving tabindex, arrow
    navigation, Home/End, typeahead, expand/collapse — and a Layout Primitive
    that indents arbitrary children owns neither focus nor selection, so
    claiming the role would promise navigation that does not exist.
    `aria-expanded` is **not** emitted: it is unsupported on `listitem` and
    belongs on the consumer's own twisty `<button>`. `setSize`/`posInSet` are
    emitted only when supplied — with a complete DOM the AT computes them.
  - **12px step** (`--sui-space-3`) plus a **1px `--sui-border` guide rail per
    ancestor**. Because AT reads depth off `aria-level`, the pixels only have
    to disambiguate depth for sighted users, and the rails — not the
    whitespace — carry that signal. 12px is the smallest 4px-grid step that is
    1.5x the `sm` (8px) sibling gap (so a level shift can never be misread as
    a gap) and it halves `ThreadGroup`'s 24px cost: depth 8 is 96px, not 192px,
    which is what matters in a ~380px side rail. Depth reads as geometry
    (offset + rail count), never colour alone, and both tokens are defined by
    every shipped theme.
  - **Degrades past 8 levels rather than breaking.** Visual indent caps at
    `NESTED_LIST_MAX_INDENT_STEPS` (8 = 96px) so a depth-30 node keeps its full
    content width; the row gains `data-capped="true"` and a **dashed** vertical
    rule at the content edge (a dash pattern, not a hue), and `aria-level`
    keeps counting exactly. Levels below 1 clamp to 1 rather than emitting a
    dead modifier class — `assertModifierClass` guards the indent classes, all
    nine of which exist in CSS by construction.
  - **No Override Props, so no factory and no curried variants** — every prop
    is per-instance data. These ship as no-config shells like `AutoStackRow`
    and `ProportionalStack`.

  **The three existing insets are deliberately NOT re-expressed on it**
  (noted in `ThreadGroup.tsx`, `GhostRow.tsx` and `COMPONENTS.md`):
  `ThreadGroup`'s `depth x 24px`, `IndentedGhostRow`'s one-step inset and
  `Section`'s `indent` are *visual* insets that convey nothing to assistive
  tech, whereas this is a *semantic hierarchy* primitive. Rebasing
  `ThreadGroup` would mean either widening `NestedList` with a configurable
  step to fit one legacy consumer (Rule Zero forbids widening an API to
  accommodate an existing call site) or adopting the 12px step, which silently
  changes every shipped `ConversationTree` render — neither is non-breaking.
  New hierarchies use `NestedList`; a fourth mechanism is not to be added.

  Showcase: `dev/showcases/nested-list.tsx` (gallery → NestedList), covering
  the recursive form, the flat/virtualised `level` override and a 14-level
  chain through the cap.

## 0.135.0

### Fixed
- **`HighlightSegments.onHover` now agrees with the band's own hover state.**
  The visual hover was moved onto `ctx.hoverX()` — deliberately, because
  sibling slots (PointSeries dots, the crosshair dot, PinMarkers chevrons)
  intermittently capture pointer events and fire a spurious `pointerleave` on
  the segment rect. `onHover` was left wired to that same unreliable
  `onPointerEnter`/`onPointerLeave` pair, so the two halves reported different
  things: the band stayed painted as hovered while the callback had already
  said `null`. A consumer rendering detail for the hovered segment lost it
  under a band that still looked hovered. Both now derive from the one memo.

  Caught by amygdala-ui's `DotChart`, whose merged hover tooltip went blank
  over an outlined alarm band.

### Changed
- **`HighlightSegments.onHover` no longer receives a `PointerEvent`.** Its
  signature is `(segment: T | null) => void`. There is no event to pass —
  the callback is derived from the chart's cursor position, not from a DOM
  pointer event. `onClick`, `PinMarkers.onHover` and `TimelineBar.onBarHover`
  are unchanged and still carry theirs. A caller using the second argument
  gets a compile error rather than a silent `undefined`; read viewport
  coordinates from your own listener on the chart container instead.

## 0.134.0

### Added
- **`ChartTooltip` can wrap, and now stays inside the chart.** Two new props,
  both opt-in, so every existing tooltip renders exactly as before:

  - `maxWidth` — caps the tooltip's width and lets its content wrap onto
    several lines. Without it the tooltip stays the single `nowrap` line
    `CompletionTimeline` and `ThroughputChart` are built around.
  - `fallback` — content for when `data` is empty and there is no point to
    describe, anchored to the hovered x itself. A chart can hold hoverable
    annotations (alarm bands, timeline bars) that outlive its series, and
    those still need to explain themselves when the series is empty.

  Horizontal placement is now clamped, mirroring the y-clamp that was already
  there: the tooltip prefers to sit right of its anchor, flips to the left of
  it rather than overflow the chart's right edge, and pins to the left edge
  when it is wider than the chart itself. This was a latent bug — `px()` had no
  clamp at all — that `nowrap` hid by keeping tooltips narrow, so it had to
  land with `maxWidth` rather than after it.

  The gap this closes: a consumer whose chart carries its own hover detail had
  no way to put that detail in our tooltip, so it rendered a second popup
  beside ours with its own coordinate system. The two drifted apart with page
  position and cursor-to-datum distance. dside #12494.

## 0.133.0

### Added
- **`Dropdown` items can carry a shape, not just a colour.** `DropdownItem`
  gains `shape?: Shape` — the same union the charts use. With `color`, the item
  renders that shape as its indicator instead of the plain dot, in the trigger
  and the menu alike. `color` on its own still renders today's dot, so nothing
  existing changes.

  The gap this closes: some identities are deliberately double-coded, colour
  *and* shape, so they stay distinguishable at 8px, under colour-blindness, and
  in a greyscale screenshot. A colour dot alone throws away the half of that
  encoding which survives those conditions.

  This also retires a consumer workaround: wanting the shape in the trigger
  previously meant drawing your own glyph beside the dropdown and hiding ours
  with CSS reaching into `.sui-dropdown__trigger .sui-dropdown__dot` — coupling
  to internal class names that only worked because trigger dots and item dots
  happen to sit under different parents.

  Reported by thorcasting-ui; dside #12483.

## 0.132.1

### Fixed
- **DateAxis stops mistaking its own smooth scroll for the user's.** Clicking
  the `ScrubChart` while the ribbon was still gliding moved the selection but
  left the window band frozen — intermittently, and most often on the click
  right after a big jump.

  `DateAxis` recentres on `selected`, guarded by a 250 ms window that yields to
  a user who is actively panning (`USER_SCROLL_GRACE_MS`). It flags its own
  programmatic scroll so those frames don't count as user input — but it ended
  that flag by *guessing* when the animation was over, and both guesses fired
  while frames were still arriving:

  | guess | why it was wrong |
  |---|---|
  | viewport reached the target (`\|scrollLeft − target\| <= 1`) | a smooth scroll keeps emitting sub-pixel settling frames after it arrives |
  | 800 ms elapsed (`MAX_PROGRAMMATIC_SCROLL_MS`) | a long jump (~4,900 px measured) animates for longer than that |

  Every frame landing after the flag cleared stamped `lastUserScrollAt`, so the
  axis armed the grace window against itself and silently refused the *next*
  recentre.

  A programmatic scroll now ends when its frames **stop arriving**: each one
  restarts a 150 ms inactivity countdown (`PROGRAMMATIC_SETTLE_MS`), which
  covers a glide of any length plus its settling tail.
  `MAX_PROGRAMMATIC_SCROLL_MS` survives only as a 2,500 ms backstop against a
  stuck flag. No public API change.

## 0.132.0

### Fixed
- **SSR consumers stop shipping the whole library.** The client build has been
  tree-shakeable since ADR 0005, but `dist/server.js` — what `exports["."].node`
  resolves to, and therefore what every SolidStart/SSR consumer imports — was
  left as a single 1,305,549-byte bundle. It reproduced the exact defect that
  ADR describes.

  | SSR consumer importing one `DefaultButton` | |
  |---|---|
  | before | 129,330 B |
  | after | **953 B** |

  It went unnoticed because Rollup *did* shake the bundle from 1.3 MB to 129 KB,
  which looks like tree-shaking working. What it could not remove was inlined
  Kobalte popper/tooltip machinery (plus `@floating-ui/dom`) in a bundle whose
  only component was a plain button, and bare `import "d3-dag"; import "katex";`
  statements surviving with no bound identifier.

  **Consumer-visible change:** the `"node"` export target moved from
  `./dist/server.js` to `./dist/server/index.js`. Consumers resolving through
  the `exports` map — which is all of them — need no change. The public export
  surface is unchanged at 726 names.

  Verified end-to-end rather than by bundle size: `npm pack`, install the
  tarball into a clean project, `renderToString` a real component in Node.

### Added
- **`npm run bundle-budget` — a tree-shaking gate that measures the real
  thing.** `scripts/build-config.test.ts` asserts the ADR 0005 settings are
  still *written down*; it cannot catch SUI's own source growing a new eager
  import that drags KaTeX into every consumer with both settings still in
  place. The new script builds six real consumer apps against the real `dist/`
  and checks what came out. It gates merges as its own CI job.

  Its contamination check is deliberately **not** ratcheted, unlike its size
  check. Validated by planting a `katex` import in `Button.tsx`: the client
  one-button bundle went 15,403 → 241,892 B, but the *SSR* one grew by **14
  bytes**, because katex is external there — an unremovable bare import costs
  nothing on disk while still loading the library at Node startup. Any
  size-based ceiling misses that.

  Sizes ratchet in whole KB (reusing `health-ratchet.mjs`, so the same four
  rules apply) so dependency patches that shift a bundle by tens of bytes do not
  fail CI in either direction.

### Changed
- **GitHub Issues is retired as the tracker; tasks live in dside.** Project tag
  `sui` in the `primestage` space, resolved from the new `.dside-config` at the
  repo root — note the tag deliberately does **not** match the directory name.
  This follows the same shape as the `TODO.md` retirement in 0.113.0: every open
  item was verified against the code before migrating, not filed blind.

  | Source | Outcome |
  |---|---|
  | Issue #64 (function-first burn-down) | still real → dside #12291; closed on GitHub pointing there |
  | PR #46 (DagChart cyclic layering) | **not superseded** — `main` still reads `p.y` directly in `layeringSourcesFirst` and still warns on zero-dim containers → dside #12292 |
  | PR #18 (RelativeTime + LineChart) | open since 2026-05-21; neither symbol is exported today → dside #12293 |
  | `open-work.md` cssTypedProps section | still real → dside #12294 |
  | `open-work.md` prop-scale-audit policy call | still open → dside #12295 |
  | `thorcasting-ui/docs/sui-gap-backlog.md` | 14 proposals, 3 shipped since (FileDropZone, ScenarioGlyph, ManagedListSection); remaining 11 verified absent from `src/index.ts` → dside #12296–#12301 |
  | 23 plan docs under `docs/superpowers/plans/` | no open work — their checkbox counts are unreliable (unticked but shipped); `layout-purity-migration.md`, the one true running inventory, is 101/101 done |
  | 56 `TODO`/`FIXME` markers in source | all false positives — `TODO` is a domain status value in the task-board components, not code debt |

  **Pull requests are unaffected** and still live on GitHub. `docs/agents/`
  `triage-labels.md` is deleted rather than ported: dside has no labels, no
  priority and no in-progress state.

- **`docs/handoffs/open-work.md` is retired**, and its durable content promoted
  rather than deleted — only about a quarter of it was ever a task list:
  - Ratchet mechanics, the showcase/test/depth-header requirements, the CI
    `--ignore-scripts` and no-subprocess-in-vitest rules, and the
    "no shipped caller cannot be established from inside this repo" trap →
    `AGENT_GUIDE.md` § *The health ratchet will fail you*.
  - The "explicitly out of scope — do not fix these" register → new
    **ADR 0008**, `docs/adr/0008-deliberately-unfixed.md`.
  - The BucketQueue `allKeys` / motion-seam hazards → **ADR 0004**, which had
    been sitting as a 0-byte stub since 2026-07-27 and is now partially filled.

  `CLAUDE.md` and `CONTEXT.md` updated so the deletion leaves no dangling
  pointers; the three references from shipped BucketQueue plan/spec docs were
  repointed at ADR 0004 and dside #12291.

## 0.131.0

### Added
- **`BucketQueue` — per-item checkability in select mode.** `selectable` was
  bucket-level only, so a consumer could not refuse an item that is
  incompatible with what is *already* checked; the invalid selection was made,
  and the failure only showed up (silently) on commit. Two new fail-open props
  close that:
  - **`isCheckable?: (item: T) => boolean`** — consulted only for rows in a
    `selectable` bucket while select mode is on. A refused row is inert: no
    toggle, and deliberately no fall-through to `onSelect`, which would swap
    the consumer's detail pane in response to a click meant as a check.
  - **`uncheckableReason?: (item: T) => string | undefined`** — the refused
    row's `title`. A prop rather than the consumer's job because `renderItem`'s
    output does not cover the check affordance, which is exactly what the user
    is aiming at when the refusal happens.

  A refused row **dims in place** and keeps its place in the roving-tabindex
  sequence with `aria-disabled="true"`. Filtering refused rows out instead
  would pull them from under the pointer mid-selection, leave the header count
  disagreeing with the bucket, and delete rows from the arrow sequence for
  keyboard users.

  A predicate rather than a `checkableKeys` set on purpose: a positive set must
  be exhaustive, so any item the consumer forgot would silently become
  *un*selectable — a fail-closed, which is the same class of silent failure
  this feature exists to remove.

  Purely additive: omit both props and behavior is unchanged.
  Design: `docs/superpowers/specs/2026-07-31-bucketqueue-item-checkability-design.md`.

## 0.130.0

### Changed
- **`Dot.size` and `ChartCanvas.height` are numbers of px, not CSS strings**
  (BREAKING for TS callers passing a string). Both were `number | string`,
  coercing a number to px and passing a string through verbatim. ADR 0003 and
  `scripts/prop-rubric.json` are explicit that geometry props must be semantic
  — *"geometry lengths (width/height/min/max/size) are NEVER whitelisted; they
  must become semantic (number/token) props"* — so the string arm is the
  violation, not an affordance. `cssTypedProps` 14 → 12.
  - **Nothing shipped used the string form.** The only string call sites in
    existence were two of this repo's own tests (`createChartCanvas({ height:
    "50vh" })` and `<Dot size="1.5rem" />`), and `STYLE_GUIDE.md`'s expansion
    gate is explicit that test-only usage is not demand. Every consumer call
    site passes a number already (`createChartCanvas({ height: 100 })`,
    `<Dot size={8} />`).
  - **If you need a viewport-relative chart height**, put a class on the
    container rather than a `"50vh"` height — the prop is a baked per-variant
    decision (`createChartCanvas({ height })`), not a call-site override.

### Note on the remaining 12
`Surface.minWidth`/`maxWidth` were listed in the prior handoff as part of this
"no cross-repo entanglement" slice. **They are not** — a consumer declares its
own `minWidth?: string; maxWidth?: string` wrapper and spreads it straight into
`createSurface`'s output, so narrowing them breaks its typecheck exactly the way
`DataTableContainer.maxHeight` does. Left for a coordinated bump.

## 0.129.0

### Fixed
- **`Stack`/`Row` regain the `md` and `lg` gap steps, and `Surface.gap` stops
  lying.** `SurfaceProps.gap` publicly accepted `"md"` and `"lg"`, then
  collapsed anything non-`none` to `"sm"` before forwarding to the inner
  `Stack`/`Row` — so `NoteCard`, `WideCard`, and every consumer variant built
  with `createSurface({ gap: "md" })` rendered at 8px no matter what they
  asked for. The `surface--gap-*` class Surface emits alongside it has no CSS
  rule anywhere and never had one; it stays as the inert back-compat hook it
  already was.
  - The fix is to make the scale real rather than to narrow the type.
    `.stack--gap-md`/`.row--gap-md` are **12px** and `.stack--gap-lg`/
    `.row--gap-lg` are **16px**, continuing this repo's own 4/8/12/16 ramp and
    matching `.grid--gap-md`/`.auto-stack-row--gap-md`, which have been 12px
    all along — "the gap scale is `xs|sm`" was only ever true of
    `Stack`/`Row`/`Sidebar`/`ProportionalStack`, never of `Grid`/`AutoStack`.
  - `Surface.gap` now forwards **verbatim** and additionally accepts `"xs"`,
    so its scale is exactly the `Stack`/`Row` scale plus `none`.
  - **Visual change**: anything that already asked for `gap="md"`/`"lg"` moves
    from 8px to its declared step. In this repo that is `NoteCard`, `WideCard`,
    and the `split-queue-list` showcase's `DetailCard`. Nothing that asked for
    `xs`/`sm`/`none` moves.
  - This reverses the `xs|sm` trim from `928651f` (2026-06-26) and `9158c75`
    (2026-07-17). Those landed on the finding that nothing depended on `md`/
    `lg`; that finding did not survive contact with consumers. `thorcasting-ui`
    carries a compatibility shim in `src/components/ui.tsx` re-implementing
    `gap`/`align`/`justify` as inline styles over a full
    `none|xs|sm|md|lg|xl|2xl` scale, headed *"SUI 0.80 regression"*, and
    `jtf-ui`'s `NoxWidgets.tsx` builds a `createSurface({ … gap: "md" })` that
    has been silently 8px. Consumers dropping that shim should note SUI's `lg`
    is 16px where the shim used 20px.
  - A `Layout.test.tsx` case now asserts each step against `Layout.css` itself,
    not just the emitted class name — the class name alone would pass for a
    step with no rule behind it, which is the exact failure
    `internal/dom/assertModifierClass.ts` exists to catch.

## 0.128.0

### Added
- **`BucketQueue`: collapsible buckets.** Two additive `Bucket` fields let a
  **populated** bucket render as a click-to-expand summary line, which the
  component previously only ever did for an **empty** one. `collapsible: true`
  opts a bucket in; `collapsedByDefault: true` starts it collapsed and is
  **ignored without `collapsible`**, since on its own it would strand the
  bucket's items behind no affordance. Built for a staging pile — a discard
  queue that must not dominate the bar but has to be openable to pull rows back
  out before committing.
  - The header becomes a `<button aria-expanded>` and takes a **tone-coloured
    chevron in place of its tone dot**, in the dot's own 8px slot: labels stay
    on one left edge and the bucket still carries exactly one role-coloured
    mark, so nothing about a non-collapsible queue's rail changes.
  - The state is the **component's own and sticky**. There is no
    `expandedKeys`/`onToggleExpand` pair — expand/collapse never needs to leave
    the component. `collapsedByDefault` applies only until the user first
    toggles the bucket, after which their choice holds for the component's
    life, **including across the bucket draining to empty and refilling**: if
    the user opened the pile, they wanted it open, and emptying it elsewhere in
    the consumer's UI does not silently re-close it.
  - A collapsed bucket **sizes exactly as an empty one** — pinned to its
    summary line, out of the weighted water-fill, and never `fill`ing, with
    `capRows` moot — so those flags compose with no special-casing. Its rows
    leave the keyboard sequence, and `selectedKey` is left untouched (`onSelect`
    still only ever emits `null` from the triage advance).
  - An **empty** `collapsible` bucket is indistinguishable from any other empty
    bucket: its `emptyLabel`, its dot, and no toggle, because there is nothing
    to expand into.
  - `naturalHeights` / `allocateHeights` gain an optional `collapsed?: boolean[]`.
    Both are exported public API; omitting it is byte-identical to before.

### Fixed
- **`BucketQueue`: a transfer into a bucket that renders no rows no longer
  suppresses the source bucket's animation.** `play()` narrowed a batch of
  transfers to those with a live destination row and then bailed on the
  **whole batch** when none survived — so the vacated slot's gap-closing FLIP
  went with it and every row beneath a departing one jumped. The FLIP pass is
  independent of arrivals; only the arrival animation needs a destination
  element. Reachable only via a collapsed bucket today (an item moving into an
  *empty* bucket makes it populated, so it renders), but the bug was in the
  choreographer, not the new feature. A row landing in a collapsed bucket now
  closes its source gap as usual and pulses the destination's count so it is
  seen being received. `MotionContext` gains `bucketEl` for this.

### Changed
- **`BucketQueue` internals split for the 500-line limit.** The header moved to
  `BucketHeader.tsx` and the live-measurement concern (the row/header/empty-strip
  `ResizeObserver` wiring) to `measurement.ts`. No public API change.

## 0.127.0

### Added
- **`DateCell` accepts `timeZone`**, matching `DateTimeCell`'s semantics
  exactly. Previously `DateCell`'s `format="iso"` path had no way to pin a
  zone and fell through to the viewer's local one, so a UTC instant near
  midnight could render as the wrong calendar day west of UTC. Unset behavior
  is unchanged (host-local, matching pre-existing output). Closes #68.
- **`ValueMatrix` / `PivotGrid`: `colLabel` / `rowLabel` widened to
  `=> string | JSX.Element`.** Both already fed straight into JSX
  (`TableColumn.header`, which already accepted `string | JSX.Element`; a bare
  `<span>`), so the narrower `=> string` type blocked passing e.g.
  `NumberWithUnits` in a column header for no runtime reason. Purely
  additive — unblocks jtf-ui's `ComplianceThresholdTable`. Closes #69.

### Fixed
- **`SurfaceDataProps` documented in `COMPONENTS.md`.** Passing
  `padding`/`radius`/`bg`/`borderColor`/etc. to a curried `Surface` variant
  (e.g. `WarningSurface`) fails with TS2322 by design (ADR 0001 — visual
  config is locked at curry time) — nothing previously told a caller why.
  Closes #66.

### Changed
- **Function-first burn-down (#64), continued** — `dotChains` 54 → 33,
  `collectionMethodCalls` 209 → 139, one component (folder) per commit:
  `_contrastMath.ts`, `CashflowScrubChart/`, `ConversationTree.tsx`,
  `AnimatedSwimlaneChart/`, `ThroughputChart.tsx`, `StatusFlowChart/`,
  `SwimlaneChart/`. Adds `fn.every` (mirrors `fn.some`), used here and at
  several other existing `.every(` call sites. Two native multi-key
  `.sort()` comparators with no prior direct test coverage — a 3-key lane
  reorder in `AnimatedSwimlaneChart` and a topological rank in
  `StatusFlowChart`/`SwimlaneChart` — became chained stable `sortBy` passes
  per `src/fn/README.md`'s two-key convention, extended to three; verified
  differentially against the pre-refactor comparators (thousands of
  randomized trials, 0 mismatches) rather than trusting the translation by
  inspection alone.
- **Two of the six issues staged for this burn-down had premises that
  didn't survive contact with the code.** #45 (`Stack`/`Row` `gap` typed
  `"xs"|"sm"`, claimed the runtime supports `md`/`lg`) — the `md`/`lg` CSS
  was deliberately removed twice (`928651f`, `9158c75`) after audits found
  nothing depended on it; widening the type without matching CSS would
  reintroduce the exact silent-zero-gap bug `assertModifierClass` exists to
  catch. #67 (`SpreadCenterRow`, see the corrected TODO.md row below) —
  `SpreadRow` already bakes in `align: "center"` + `justify: "between"`, so
  the requested variant would ship as a byte-identical duplicate. Neither
  was closed unilaterally; both were left commented with the evidence for a
  maintainer to close.

- **Raising a health ceiling now requires `--reason="…"`**, recorded in
  `scripts/health-baseline.json` under `_raises` so it outlives the commit
  message.

  `cssTypedProps` had **two** ways to grant an exemption: `scripts/prop-rubric.json`,
  which demands a justification string and prints it in `--report`, and the
  health baseline, which is just a number. The rubric's own header states the
  manifest is the only route ("Peter ruled: no escape hatches") — but `67b89c7`,
  message *"bless TableColumn.minWidth"*, raised the baseline 13 → 14 and never
  touched the manifest. That reason is gone.

  Fixed generally rather than per-metric, since the hole was in the baseline
  mechanism, not in one metric.

- **`TODO.md` is retired.** `CLAUDE.md` names GitHub Issues as the tracker, and
  the file had not been touched since 2026-05-15 (68 items done, 4 open). Each
  open item was verified before migrating rather than filed blind:

  | Item | Outcome |
  |---|---|
  | `SurfaceDataProps` strips overrides | still real → issue #66 |
  | `SpreadCenterRow` variant | **correction above** — re-investigation found `SpreadRow` already bakes in `align: "center"` (since the initial commit); `align` being in `RowOverrides` was true but beside the point → issue #67 |
  | `ComplianceThresholdTable.label` widening | **misattributed** — the blocker is SUI's `ValueMatrix.colLabel: => string` → issue #69 |
  | ISO-date locale shift in `routes/index.tsx` | **stale** — jtf-ui no longer uses `DateCell` there. Investigating it surfaced a real gap: `DateCell` has no `timeZone` prop while `DateTimeCell` does → issue #68 |

  References in `README.md`, `CONTEXT.md` and `COMPONENTS.md` updated so the
  deletion leaves no dangling pointers.

- **`health` is now a required status check on `main`**, alongside `test`,
  `typecheck` and `build`. It previously reported without gating, which is how
  the ratchet drift below went unnoticed — a loosened ceiling never blocked
  anything.

  Contributor-visible consequence: a PR that *improves* a metric is now blocked
  until the tightened baseline is committed (`npm run health --
  --update-baseline`). That is the point — an unrecorded gain is one a later
  change can undo. The failure message names the exact command.

  `lint` remains ungated. Branch protection lives in repo settings, not in this
  repo, so it is not visible from a checkout:
  `gh api repos/primestageprime/solid-ui-components/branches/main/protection`.
  Note `enforce_admins` is `false`, so an admin pushing directly to `main` still
  bypasses all of these; the gate binds PR merges.

### Fixed
- **The health ratchet was drifting upward, not holding.** `--update-baseline`
  rewrote *every* metric at once, and it was the only escape hatch — so
  accepting one deliberate increase silently blessed every unrelated drift in
  the same command. The git history shows the damage: `dotChains` was burned
  down 127 → 55 and `collectionMethodCalls` 362 → 225 by real work, then both
  crept back to **59 / 230** as side effects of commits about other things
  (`e72db8f` "bless baseline for Auth composites", `6cc7609` "fix(themes):
  button labels clear WCAG 4.5:1"). A ratchet whose most recent action was
  loosening isn't a ratchet.

  Three rules now hold it:

  | | Behaviour |
  |---|---|
  | `--update-baseline` | **Only lowers.** Locks in gains; cannot raise any ceiling. |
  | `--update-baseline=a,b` | Additionally permits `a` and `b` to rise — and nothing else. |
  | an unnamed metric that rose | Fails the run, and **refuses the whole write** rather than applying it partially. |
  | an improvement not locked in | Fails too, so a gain can't leak back later with CI green throughout. |

  Unknown metric names are rejected up front, since a typo would otherwise fail
  to bless silently and then report the "unexpected" regression.

  Guarded by `scripts/health-ratchet.test.ts` (7 tests), each negative-tested by
  reverting to the blanket write and confirming failure. `scripts/health.mjs`
  gains `--baseline-path=` so those tests run against throwaway files instead of
  mutating the committed baseline.

### Changed
- **CI no longer rebuilds SUI on every job.** `package.json`'s `prepare` runs
  `npm run build`, and npm fires `prepare` on every root `npm ci` — bolting a
  ~33s full client+server build onto the front of all five CI jobs, four of
  which never read `dist/`. Measured on run `30478430052`: the `lint` job took
  **55s, 33s of it building**, while Biome's actual work is 206ms. The `build`
  job built twice (once via `prepare`, once explicitly), and `publish.yml`
  built **three** times — `npm ci`, the Build step, and again when `npm publish`
  fired `prepare` while packing.

  All installs in both workflows now pass `--ignore-scripts`; the one job that
  genuinely needs `dist` builds it explicitly. This is a workflow-only change —
  no published artifact differs, and `prepare` still builds, because it is the
  only lifecycle hook npm runs for consumers pinning SUI as a git dependency.

  Verified in a clean clone with no `dist/` present: 2686 tests, `lint:ci`,
  `tsc --noEmit`, `typecheck:dev` and `health` all pass. A new guard step in
  `publish.yml` asserts `dist/{index.js,server.js,index.d.ts,index.css}` are
  non-empty before packing, so deleting the Build step fails the publish
  loudly instead of shipping an empty package.

## 0.126.0

### Fixed
- **`dist/index.css` was 78.1% base64-encoded KaTeX fonts**, downloaded by every
  user of every SUI-consuming app on first load, render-blocking — even though
  four of the five consumers render no formulas at all.

  | | Raw | gzip | brotli |
  |---|---|---|---|
  | Before | 1,843,596 | 1,044,358 | 885,277 |
  | **After** | **384,820** | **89,466** | **70,460** |

  A **92% reduction in transfer size**. The compression ratio was the tell: CSS
  normally compresses to ~10–15% of raw, but this only reached 43%, because
  base64 binary is already-compressed data gzip cannot squeeze.

  Cause: a plain `import "katex/dist/katex.min.css"` in `MathFormula.tsx`.
  **Vite's library mode inlines every referenced asset as a `data:` URI
  regardless of size — `assetsInlineLimit` does not apply there** (verified:
  setting it to 0 changed nothing). That embedded all 60 KaTeX font files, in
  three formats. Inlining also defeats what `@font-face` does for free: fonts
  stop downloading lazily, and format negotiation dies, so the woff + ttf
  copies — 1,089,952 bytes — were pure waste to every modern browser, which
  only ever uses woff2.

  KaTeX's stylesheet now ships as `dist/katex.css` beside real font files in
  `dist/fonts/`, wired in via an `@import` at the top of `dist/index.css`. Fonts
  are fetched lazily, only when a formula actually paints, and only in the
  format the browser picks — a consumer that renders no formulas now downloads
  **zero** font bytes.

  **Non-breaking**: consumers importing
  `@primestageprime/solid-ui-components/index.css` need no changes. Bundlers
  inline the `@import` at build time, so there is no extra round trip in
  production. `MathFormula.tsx` keeps its import so `vite serve` and
  source-linked consumers (`SUI_SOURCE_LINKED`) still style formulas — the
  stub applies to library builds only.

  See `docs/adr/0006-katex-css-fonts-not-inlined.md`; guarded by
  `scripts/build-config.test.ts`.

## 0.125.2

### Fixed

- **`lint`, `lint:ci` and `check` can no longer report success without having
  run.** `@biomejs/biome` was declared in devDependencies and present in the
  lockfile but **not installed**; verifying locally with `npx biome` resolved an
  unrelated registry package called `biome` (v0.3.3) that exits 0 having linted
  nothing. Every local "lint clean" was a different tool succeeding at nothing,
  three lint findings reached `main`, and one let a release publish from a
  commit whose CI then failed.

  The defect is not "the tool was missing" — it is that **"tool absent" and
  "tool ran, all clean" were indistinguishable at the call site.** That is
  strictly worse than having no linter: a repo with no linter is honest about
  it; a repo whose linter silently isn't there manufactures confidence.

  These scripts now go through `scripts/lint-ci.mjs`, which resolves the
  **scoped** package (so a stray `biome` on `PATH` or in the registry cannot
  satisfy it), verifies the resolved name, prefers the package's own bin, and
  **exits non-zero with instructions** if it cannot find the real thing.
  Demonstrated against all three cases, including the one that normally goes
  untested: passes clean (exit 0), fails on a real lint error (exit 1), and
  fails loudly when `@biomejs/biome` is made unresolvable (exit 1, actionable
  message) rather than passing vacuously.
- **`AGENT_GUIDE.md`** records the hazard directly: never verify with
  `npx <tool>`, run the repo's own scripts; when a check never fails, suspect
  the checker; and a new gate must demonstrate three cases — clean, real
  failure, and **tool unresolvable**.

## 0.125.1

### Changed

- **Documentation correction — the 0.124.1 `FilterBar` cause was misattributed.**
  That entry blamed SSR/hydration for the empty ref array. It was wrong: the
  affected consumer runs `ssr: false` and never hydrates the component.
  Object-identity churn through `For` was also tested and ruled out. The
  changelog entry and the code comment now say the trigger is **unknown**, so
  nobody hitting this later chases a hydration bug that cannot apply. The fix is
  unchanged and does not depend on the answer — refusing a zero-width reading is
  correct regardless of what produced it.
- **`AGENT_GUIDE.md`** records the sharpest form of the browser-verification
  trap: a DOM probe against rAF-scheduled geometry returns *identical* output
  for a healthy build and a broken one, because in a hidden tab the measurement
  never runs in either. Forcing a paint is what makes the numbers change; the
  fix is what makes them correct once a paint happens. Includes the corollary
  that any automated visual assertion from a headless or background context
  passes vacuously unless it forces a paint or guards on `visibilityState`.

## 0.125.0

### Added

- **Dev-time warning when a templated modifier class has no CSS rule behind
  it.** `Stack`, `Row` and `Grid` build their modifier classes by string
  template — `` `row--gap-${gap}` `` — so ANY value yields a class name, and a
  value with no matching rule renders as **nothing at all**: no crash, no
  fallback, just no spacing. A consumer passing `gap="md"` to `Row` (whose scale
  is `xs | sm`) got `.row--gap-md`, and three pages rendered at zero gap for two
  weeks before anyone noticed. The type system should catch this and normally
  does; it didn't there because that consumer had no `typecheck` script and its
  bundler strips types rather than checking them. Render is the last place left
  to catch it, so that is where this looks.

  The message names the component, the prop, the value and the dead class, so
  it's actionable without a hunt, and it points at the fix (a named curried
  variant rather than passing the prop at all). It fires **once per class**, and
  it asks the STYLESHEET rather than a hard-coded list of valid values — the CSS
  is the source of truth for which modifiers exist, so the check cannot drift
  from it the way a duplicated list would.

  Dev only: `import.meta.env.DEV` is statically replaced, so the whole thing
  dead-codes out of a production bundle (verified — the warning text is absent
  from `dist`). Also SSR-safe.

  **A miss re-collects the stylesheets before warning.** Caching the class set
  on the first call that sees any rule reported perfectly good classes as
  missing when it happened to run before `Layout.css` arrived — observed
  accusing `.stack--gap-sm` on a page where it plainly exists. A warning that
  cries wolf gets muted, and then it protects nothing.

## 0.124.1

### Fixed

- **`FilterBar` tier-three overflow did not fire in a real consumer — active
  filters were clipped instead of collapsing.** The width measurement collected
  per-group element refs into a positional array from inside the `For`
  (`ref={(el) => { groupEls[i()] = el; }}`) and read `offsetWidth` from it.
  In the affected consumer that array came back empty, so every width
  read `0`, and **zero widths are indistinguishable from "everything fits"**: the
  bar set `visibleGroups` to the total, rendered every group, and let the
  `overflow: hidden` row clip the surplus. Measured in a real consumer at
  1512px: eight groups, no chip, `scrollWidth` 1863 against `clientWidth` 1055,
  four groups rendered outside the box — invisible, unremovable, and still
  filtering. That is the exact failure the tier exists to prevent, and strictly
  worse than the reflow it replaces, because reflow is at least honest.

  It also could not recover: the widths were cached in a signal and re-measured
  only on a group-count change, which re-measured into the same zeros. So a
  resize, or removing a group, faithfully redid the arithmetic on stale numbers
  and reached the same wrong answer.

  The measurement now reads the **live DOM** —
  `groupsRef.querySelectorAll(".sui-filter-bar__group")` — with no ref array and
  therefore no ref-identity or ordering coupling to break. Two guards refuse to
  cache a bad reading: the rendered element count must match the group count
  (so nothing is measured while trimmed), and **any zero width aborts** rather
  than latching. The single measurement taken on trust is replaced by a bounded
  per-frame retry (20 frames), and `observeSize` re-measures when it has no
  usable widths instead of recomputing against stale ones.

  **The trigger is not understood, and is deliberately not claimed here.** An
  earlier version of this entry blamed SSR/hydration; that was wrong — the
  affected consumer runs `ssr: false` and never hydrates this component.
  Object-identity churn through `For` was also tested and ruled out. If you are
  reading this because you hit something similar, do not go looking for a
  hydration bug. What is known is only that the positional ref array read empty
  where the live DOM did not; the fix is shaped to be correct without knowing
  why, which is why it refuses a zero-width reading rather than trying to time
  the measurement better.

## 0.124.0

### Added

- **`FilterBar`** (Depth 1) — promoted from the matchmaking workshop bench into
  the catalog. A progressive-disclosure filter bar **height-locked to one line,
  with every expansion rendered as an overlay**, so filtering never pushes the
  content below it down — the reason it exists, and the fix for a chip bar that
  reflows the page while you use it. **OR within a dimension, AND across
  dimensions**, and an empty/absent group means *all*, matching
  `MultiSelectFilter`'s empty-means-all so a consumer's cross-filtering state
  layer needs no translation. Presentational and fully controlled: it never sees
  rows and holds no filter state. Exports `FilterBarProps`, `FilterGroup`,
  `FilterMember`.

  Three changes from the bench version, each driven by a real consumer
  requirement rather than the demo:
  - **`FilterMember.count` is now optional.** An honest facet count for a member
    of dimension *d* must be computed with *d*'s own filter excluded, or every
    unselected member of an active dimension reads 0 and the picker looks broken
    exactly when someone is switching selections. A required field that invites a
    wrong answer is worse than an absent one — omit it rather than guess.
  - **"Added but empty" is internal state, and `onAddFilter` is gone from the
    API.** Picking a dimension from `(+)` is a disclosure detail, not a filter;
    reporting it would force any consumer serialising filter state (e.g. to a
    URL) to encode a half-made filter that means nothing to a reader of that URL.
  - **Tier-three overflow is implemented.** The spec described three tiers; the
    bench had two, because it never had enough dimensions to reach the third.
    With eight active dimensions and a row that is `overflow: hidden`, trailing
    groups were not collapsing — they were being **clipped**: invisible,
    unremovable, and still filtering. That is worse than the reflow the bar
    replaces, so trailing groups now collapse into a `+N` chip whose overlay
    lists them, each reachable and removable. It is a width decision, measured
    through `internal/dom/observeSize` (same approach as `OverflowNav`).

### Fixed

- **The published package now ships `src`, so its `source` export condition
  resolves.** `exports` declared `"source": "./src/index.ts"` across 11 subpaths
  while `files` was `["dist"]`, so the condition dangled for anyone installing
  from the registry — invisible through a local symlink, where `src/` exists.
  The condition was added deliberately for local consumers reading SUI from
  source, so it is kept and honoured rather than dropped. Consumers that do not
  request the `source` condition still resolve `dist` exactly as before, so the
  per-module bundle win from 0.122.0 is untouched.

### Changed

- **`AGENT_GUIDE.md`** documents the browser-verification traps that nearly
  caused a phantom regression to be reported: a tab that never laid out reports
  a 0×0 viewport and coordinates in the hundreds of thousands, `rAF` is frozen
  while a tab is hidden (so anything landing via `observeSize` waits for a frame
  that never comes), and grid cards must be grouped by row before their heights
  are compared.

## 0.123.0

### Added

- **`WrapItemStack`, `LooseWrapRow`, `LooseCardGrid`** (Layout curried
  variants). Purely additive — no existing variant or behaviour changed, no new
  dependency, and the `--gap-xs` token is untouched (redefining 4px→8px would
  collapse two scale steps across every consumer).
  `WrapItemStack` holds ONE item in a `WrapRow` at its content's **natural**
  width (`min-width:0; max-width:100%`, gap:xs). Deliberately **not** `flex:1`,
  which is what separates it from every other `min-width:0` column
  (`GrowStack`, `GrowTightStack`, `GrowColumn`, `ScrollColumn`, `GrowBox`): in a
  WRAPPING row `flex:1` equalises the items, destroying the natural-width
  packing a wrap row exists to do. Measured in a 600px row against a
  567px-natural table — guards 567px, `GrowTightStack` 25px (crushed), bare
  `TightStack` 567px; and with content wider than the row (1415px table) —
  guards capped at 600 and scrolling internally, bare `TightStack` 1415px,
  blowing the row out. Both guards are load-bearing.
  `LooseWrapRow` and `LooseCardGrid` are the `sm` (8px) siblings of `WrapRow`
  and `CardGrid`, which sit at `xs`. `LooseWrapRow` leaves `align` **unset**,
  exactly as `WrapRow` does, so items take the flex default `stretch` and tiles
  sharing a line render at equal height — the whole reason it exists rather
  than reusing an `sm` wrap row that already ships (`WrappedClusterRow` centres
  a short tile in a tall neighbour's band; `BaselineWrapRow` aligns by first
  text line). `LooseCardGrid` keeps `CardGrid`'s auto-fit `minmax(280px, 1fr)`
  tracks; only the gutter differs.

### Fixed

- **`MetricCard` fills its slot on both axes instead of shrink-wrapping.** It
  was `display: inline-block`, so it filled its slot only when the slot happened
  to match its content width; dropped into a grid cell, or inside a stretching
  wrapper such as a `Tooltip` trigger, it rendered visibly narrower and ragged
  beside un-wrapped siblings (measured on a report KPI row: triggers at
  312/417px holding cards at 102–198px). `height: 100%` is the same defect on
  the other axis — the wrapper already stretches to the row height but the card
  stayed at its content height, so one taller sibling left the rest short
  (triggers 106px, cards 79px). Both axes are fixed on the CARD, not by making
  the trigger a flex container: that route was measured and rejected because it
  stretches the card vertically but makes it shrink-wrap horizontally again as a
  flex item, re-breaking the width (309px back to 213–217px), and it would stop
  the trigger hugging its content — which is what places a glossed table header
  inside a right-aligned `th`. Shrink-to-fit is unaffected where it applies: a
  flex child sizes from `flex-basis: auto`, so a card in a flex row keeps its
  content width (showcase: all 12 cards byte-identical on both axes). No API
  change; a card that was shrink-wrapping inside a plain BLOCK container now
  fills it — wrap it in a flex parent to restore the old sizing.
- **`.sui-tooltip__trigger` inherits the text properties `font` does not
  cover.** The trigger set `font: inherit`, but the shorthand covers only
  family/size/weight/style/variant/line-height — not `text-transform`,
  `letter-spacing`, `word-spacing` or `text-align` — and the trigger is a
  Kobalte `<button>`, whose UA stylesheet resets them, so any content wrapped in
  `<Tooltip>` lost an ancestor's casing and tracking. Most visible in table
  headers, where `Table.css` pairs `text-transform: uppercase` with a
  `letter-spacing` on every `th` rule. `text-align` is narrower than it looks:
  the trigger is an inline-block, so while it hugs its text the ancestor's
  alignment places the whole box; it surfaces once the content WRAPS — a
  multi-word header in a narrow column fills that column and centres its text
  inside what may be a right-aligned cell (measured: `Gross Profit Margin` in a
  116px right-aligned `th` filled 114px and centred). The `--cell` modifier
  still pins `left` for its own clip/ellipsis reasons. No API change.
- **`BucketQueue` no longer constructs its own `ResizeObserver`.** It landed
  after the 0.113.3 migration with a raw observer, putting `src` back to holding
  one outside the primitive; it now routes through `observeSize`, so `src`
  again contains exactly one `new ResizeObserver`, inside the primitive. Its
  per-bucket row measurement (0.120.0) is unchanged — the re-pointing is now a
  per-slot disposer map keyed by bucket rather than `unobserve`/`observe` on a
  shared observer.

### Changed

- **`observeSize(el, cb, options?)`** takes an optional third argument,
  forwarded verbatim to `observe()`. It exists for `{ box: "border-box" }`:
  default content-box observation does not fire when only padding or a border
  changes, so a callback measuring the BORDER box (`offsetHeight`) silently
  stops responding to a themed padding change — no error, no warning, just stale
  metrics. **Strictly additive**: omit it and behaviour is byte-identical, and no
  existing caller changed. The change-guard and the rAF coalescing sit on the
  single dispatch path, so they apply on the border-box path too — a `box`
  option cannot become a way around the loop-safety the primitive exists for.
- **`GrowStack` doc comment** now describes the variant rather than its first
  call site — comment only, no API or behaviour change. It read "for a main
  content column that takes its share of a two-column row", which excluded the
  full-width page-column case it has always supported.

## 0.122.0

### Fixed
- **Every consumer was bundling KaTeX and `d3-dag` whether or not it used them.**
  A consumer importing a single `DefaultButton` shipped **332,999 bytes**, of
  which **318 KB was libraries the button never calls** — KaTeX (~227 KB, via
  `MathFormula`) and `d3-dag` (~63 KB, via `DagChart`). The same import is now
  **14,938 bytes**, a 96% reduction.

  Component-level tree-shaking was never the problem; Rollup was already
  discarding the other 143 components correctly. The leak was that `katex` and
  `d3-dag` declare no `sideEffects` in their own `package.json`, so a bundler
  must keep their `import` statements even after discarding the only component
  that used them — and from inside a single-file `dist` there is no way to undo
  that.

  The fix is entirely in build config: the client build now emits **one file per
  module** (`output.preserveModules`) and the package **declares its side
  effects** (`"sideEffects": ["**/*.css"]`). **No component source changed, and
  no rendering behavior changed.**

  ⚠️ **These two settings are a pair, and each is completely inert alone** —
  `sideEffects` by itself measured zero change, `preserveModules` by itself
  measured zero change. Removing either silently restores the 318 KB with no
  test failure or visible symptom in this repo. `scripts/build-config.test.ts`
  guards them; `docs/adr/0005-per-module-dist-and-sideeffects.md` records the
  measurements and the rejected alternative (lazy `import()`, which was 7×
  worse and made rendering async).

  Consumer-visible packaging change: `dist` now contains ~1,300 files rather
  than ~10. The `exports` map is unchanged, so the per-module files are present
  but NOT addressable — this does not widen the public API. `.` still resolves
  to `dist/index.js`, and `dist/index.css` is unaffected (still all-or-nothing;
  per-component CSS remains a separate, unsolved problem).

## 0.121.0

Biome lint is now a CI gate, at **zero errors and zero warnings**. It had
drifted to 15 errors and 37 warnings while `ci.yml` ran only
test/typecheck/health/build, and the a11y errors among them were shipping to
every consumer. The new `lint` job runs `lint:ci`
(`biome lint src --error-on-warnings`) so the clean state ratchets, in the same
spirit as `scripts/health.mjs`; plain `npm run lint` stays warning-tolerant for
local iteration.

Worth knowing about the new gate: Biome's a11y rules only analyze intrinsic
(lowercase) JSX elements. SUI composes most markup from Layout variants —
`<Grid>`, `<ClusterRow>`, `<NarrowStack>` — which are custom components and
therefore invisible to those rules. Nine of the removed warnings were
`biome-ignore` directives sitting on such components, where they could never
have fired. **A green lint job is not a11y coverage.**

### Fixed
- **`ServiceHealthDot`'s sparkline popover was unreachable by keyboard.** The
  root was a `<span>` revealing the popover on `mouseenter` only, so the age
  readout and heartbeat sparkline — which exist nowhere else — were invisible
  to keyboard and AT users. The root is now a `<button type="button">` with
  `aria-expanded`, and `focus`/`blur` mirror `mouseenter`/`mouseleave`.
  Activation stays a no-op: reaching the control is itself the reveal.
- **`SlotCard`'s remove control could never be focused.** It was a `<span>`
  with an `onClick`, while `SlotCard.css` already carried a `:focus-visible`
  rule for it that could never match. It is now a `<button type="button">`
  with an `aria-label`, so it is tab-reachable independently of the card's
  `onSelect`.
- **`SortableList.css` declared `.sui-sortable-list__grip` after the more
  specific `--bare` variant rule.** Specificity still resolved it correctly, so
  there is no visual change; the base rule now precedes its variants so the
  cascade reads in ascending order.

Both tag changes preserve every existing class name; only the element name
differs, and the UA button chrome is reset so rendering is unchanged.

### Changed
- `EntityCard`, `FileDropZone` and `EditableTitle` carry documented
  `biome-ignore` rationales where a native element is genuinely wrong —
  `EntityCard` hosts its own remove `<button>` (nesting buttons is invalid
  HTML), `FileDropZone` wraps the hidden `<input type="file">` it delegates to,
  and `EditableTitle`'s fall-through label is pointer-only by design with the
  keyboard route on its sibling branch.
- `biome.json` gains scoped overrides: `src/fn/**` exempts `noArguments` (the
  helpers dispatch on `arguments.length`, as `src/fn/README.md` describes), and
  test files relax the a11y rules, `noExplicitAny` and
  `noApproximativeNumericConstant` (π-shaped decimals are sample float data,
  not constants).
- Nine inert `biome-ignore` directives became plain comments. They sat on
  custom components, which Biome does not analyze, so they suppressed nothing —
  but their rationale is worth keeping, so the prose survives verbatim minus
  the directive. Suppressions on raw DOM elements in the same files (e.g. the
  pickers' `<button role="gridcell">`) are live and untouched.
- Dead code removed: an unused `onSelect` parameter on `CensusView`'s
  `buildColumns` (row activation is the Table's own `onRowClick`), an unused
  `vi` import in `Toast.test`, an unused binding in `DistributionSparkline`'s
  domain test, and an `as any` cast in `date-time.test` that the real
  `string | JSX.Element` type never needed.

## 0.120.0

`BucketQueue` now measures a row per bucket rather than one for the whole bar,
and a bucket can opt into absorbing the height nobody else wanted. Together
these close a reported band of dead space under a queue in a fixed column.

### Fixed
- **`BucketQueue` sized every bucket from ONE row measurement**, so a queue
  whose buckets have different row heights mis-sized all but the bucket the
  sample came from. Reported from a pane with two single-line balance rows
  (31px) above nineteen two-line config rows (50px): Configs' natural height
  came out `32 + 19×31 + 2 = 623` instead of `984`, the water-fill decided it
  was satisfied, and **138px of the 865px available was allocated to nobody** —
  a band of dead space under a bucket whose own body was scrolling.

  The queue now measures **one row per bucket** and sizes each from its own.
  A bucket with nothing to measure yet borrows the topmost measured sibling
  before falling back to the constant, and it **keeps its last real
  measurement** when its rows are momentarily unmounted — rows are re-created
  whenever `buckets` or `items` gets a new identity, and the replacement's
  height only lands on the ResizeObserver's next delivery (never, in a
  backgrounded tab), so dropping it made the bucket borrow a sibling's row
  height mid-flight.

  Rows must still be uniform *within* a bucket; they no longer need to match
  *across* buckets.

### Added
- **`Bucket.fill?: boolean`** — absorb the leftover height instead of
  shrink-wrapping to content. Once every bucket has been allocated up to its
  natural height, whatever remains is split among the `fill` buckets in
  proportion to `weight`.

  Shrink-wrapping leaves the remainder unallocated, which is right for a bar
  floating in a page and wrong for a queue in a fixed column with a control
  pinned under it — there the remainder shows up as dead space above that
  control, and it grows the shorter the list is. Fixing the measurement above
  only closes that gap while the list happens to overflow.

  ```tsx
  const buckets: Bucket[] = [
    // Meant to stay small: capped, and does not fill.
    { key: "balance", label: "Balances", tone: "success", capRows: 3 },
    // Reaches the bottom of the column whether it holds 3 configs or 30.
    { key: "configs", label: "Configs", tone: "accent", fill: true },
  ];
  ```

  Two rules: it **overrides `capRows` for that bucket** (the cap exists to stop
  content-driven growth, not to refuse space nothing else wants), and only a
  **populated** bucket fills — an empty one stays pinned to its summary line
  rather than stretching a "nothing here" strip over half the pane. If every
  `fill` bucket is empty the remainder is left unallocated, as before.

  Purely additive: **a queue declaring no `fill` lays out exactly as it did in
  0.119.0**, pinned by a test.
- **`naturalHeights(input)` and `retainRowHeights(keys, measured, prev)`**
  exported from `BucketQueue` alongside `allocateHeights` (with the
  `NaturalInput` type), so the whole sizing model is available outside the
  component. `AllocateInput` gains an optional `fills: boolean[]`.
- **A `fill` bench in the dev showcase** — one-line Balances rows above
  two-line Configs rows with a button pinned underneath, and toggles for
  `fill`, row shape, and list length, so both defects are reproducible by eye.

## 0.119.0

Every SUI `Button` variant now clears WCAG 4.5:1 for its label, at rest and on
hover, in all six themes. Getting there took a cascade fix, two new tokens, and
a retune of two existing ones per theme — details below.

### Fixed
- **`variant="primary"` labels vanished on hover, in every theme.**
  `.sui-btn:hover` sets a `color` for all buttons and sits at the same
  specificity (0,3,0) as `.sui-btn--primary:hover`, so it won for any property
  the variant rule didn't declare. The variant declared `background` but not
  `color`, so the label rendered accent-on-accent-dim — **1.05:1** in the
  default theme, i.e. the same colour as its own fill. The variant's rest-state
  `color: #ffffff` was never involved; `:hover` outranks it.
- **`variant="danger"` lost its danger semantics on hover** — same cascade trap,
  so the label turned accent-blue over a red wash. It now stays
  `var(--sui-danger)`.
- **`--sui-accent` was used as label text** by `.sui-btn:hover`,
  `.sui-btn--active`, and the `outlined` / `text` / `icon-only` variants —
  despite `contrast.test.ts` documenting it as a fill token explicitly exempt
  from passing as text. Those labels now use `--sui-accent-dim`, which is
  retuned below to actually be text-safe on the surfaces buttons use.

### Added
- **`--sui-on-accent` / `--sui-on-warning`** — per-theme label colours for
  accent and warning FILLS. A filled control needs its own label token: white
  reads 3.68:1 on the default theme's accent and 1.82:1 on STAX's lime, so
  there is no cross-theme constant that works. Dark themes resolve these to
  `--sui-bg-deep`; light themes to white or ink. `_baseline.css` reads them with
  a `#ffffff` fallback, so a third-party theme predating the tokens still
  renders.
- **`src/themes/__tests__/buttonHoverContrast.test.ts`** — two-layer contract,
  covering every variant in both rest and hover states.
  - *Layer 1, structural:* any `.sui-btn*:hover` rule that sets a `background`
    must also set a `color`. Token-independent, so it fires on the next filled
    variant added regardless of palette — this is the layer that stops
    recurrence. `--ghost` is exempt with a recorded reason.
  - *Layer 2, resolved cascade:* builds `_baseline.css` + theme CSS, resolves
    each variant's `color`/`background` by specificity then document order,
    composites with alpha, and asserts 4.5:1. `contrast.test.ts` cannot catch
    this class of bug — it checks token *pairs*, and the bug was a token
    becoming text by cascade accident.
  - `PALETTE_DEBT` is the escape hatch for a pair the team decides not to fix.
    It is currently **empty**. The contract is two-sided: an entry may not
    regress below its recorded ratio, and once a palette change lifts it past
    4.5:1 the test fails until the entry is deleted.
- **`src/themes/__tests__/_contrastMath.ts` / `_cssRules.ts`** — WCAG colour
  math extracted from `contrast.test.ts` and shared, so alpha compositing has
  one implementation rather than two that can diverge, plus a small CSS rule
  scanner. Two latent bugs fixed while extracting:
  - `parseColor`'s `rgba(var(--x-rgb), a)` branch matched on `[^)]+`, which
    cannot span the nested `var(...)` — that branch was dead code.
  - `parseTokens` did not strip comments, so a comment mentioning a token by
    name parsed as a declaration whose value ran to the next `;`, swallowing the
    real declaration after it.

  No token value exercised either path, so `contrast.test.ts`'s existing results
  are unchanged.

### Changed
**Token values retuned.** `--sui-accent-dim` and `--sui-danger` were tuned to
clear 4.5:1 on bare `--sui-bg-primary` and cleared it by so little that any
tinted surface pushed them under — both are rendered as text on *their own*
translucent washes (a button's hover fill), which tints the backdrop toward the
label. Each moves away from its theme's page (lighter on dark themes, darker on
light) by 1–17%; hues are preserved. `--sui-danger-rgb` moves in lockstep.

| theme | `--sui-accent-dim` | `--sui-danger` |
|---|---|---|
| default | `#5585ef` → `#618ef0` | `#f05151` → `#f47979` |
| hud | `#0099bb` → `#0a9dbe` | `#ff3366` → `#ff4e7b` |
| bronze | `#a85234` → `#9e4d31` | `#a8443a` → `#953c33` |
| bronze-dark | `#c56940` → `#ca754f` | `#d55b51` → `#dd7b72` |
| stax | `#5f7a20` → `#5a741e` | `#b3372c` → `#a33228` |
| colorblind | `#3888d3` → `#4a93d7` | `#e66100` → `#ea7723` |

`colorblind`'s vermilion keeps its hue (a 4% lift toward white), so the
blue/orange confusion-axis separation the CB-safe palette is built on is
unchanged. `colorblind-modifier.css` carries the same new value.

**Visible changes to expect:**
- Filled `primary` and `warning` buttons in the four dark themes now carry a
  near-black label instead of white — white never cleared 4.5:1 on those fills.
- Hover labels on `default` / `ghost` / `outlined` / `icon-only` are the
  text-safe accent rather than the raw accent: slightly deeper on light themes,
  slightly brighter on dark.
- `bronze`'s primary button fills with `--sui-accent-dim` and darkens on hover.
  Its rust accent sits mid-lightness — white reads 3.90:1 on it and dark ink
  4.18:1, so *no* label colour clears 4.5:1 and the fill had to move.
- `stax`'s primary button now **lightens** on hover instead of darkening. Its
  lime accent is very light, so the label is dark ink (7.67:1); darkening to
  `--sui-accent-dim` would have dropped that label to 2.63:1.
- `bronze` and `stax` warning buttons darken on hover. The shared 90%-warning
  wash lightens against a light page, which cost the white label its margin.

**Consumer note:** apps that hardcode these token values, or that override
`.sui-btn--primary` / `.sui-btn--warning` colours locally, should re-check
against the new tokens.

## 0.118.0

### Added
- **`NotificationItem.actions` — any number of actions per notification.** Each
  action carries its own `onClick`, `href`, `tone` (`accent`/`muted`/`danger`),
  `icon`, and `disabled`, and renders in a wrapping row. Whether an action
  closes the panel is now per-action: navigating ones do (you have left the
  panel), in-place ones don't (you are still triaging), and `dismissPanel`
  overrides either way. This is what lets a feed be cleared in one pass instead
  of reopening the bell between every click.
- **`NotificationItem.body` — consumer-owned row content.** A thunk rendering
  arbitrary JSX between the detail line and the action row, for the rows a
  string can't express (a progress bar, a diff, an avatar row). SUI still
  renders the unread gutter, tone well, title row and action row on every row,
  so a heterogeneous feed keeps scanning as one inbox rather than a pile of
  cards. It is a **thunk**, not a `JSX.Element`, deliberately: feeds get built
  as module-scope arrays, and JSX constructed there escapes the reactive root —
  anything reactive inside would warn and silently stop tracking. The thunk
  defers construction into the row's render.
- **Six prefab action builders** — `viewAction(href, label?)`,
  `dismissAction(fn, label?)`, `markReadAction(fn, label?)`,
  `acceptAction(fn, label?)`, `declineAction(fn, label?)`,
  `deleteAction(fn, label?)`. Builders that take the handler, per the `Table`
  field-module precedent. None sets `dismissPanel` — the default already
  resolves correctly for each. `NotificationAction` is public, so a consumer
  needing a seventh writes an object literal.
- **`Button` gained `tone="danger"`**, the destructive peer of `tone="accent"`.
- **`ActionWrapRow`** — a wrapping Layout row that centres its cross-axis, for a
  cluster of inline actions whose labels must share a line. `align` is
  load-bearing, not cosmetic: an inline action renders as a bare anchor when it
  navigates and a padded text button when it doesn't, and those have different
  box heights — under `WrapRow`'s default stretch both boxes fill the line but
  the anchor keeps its text at the top while the button centres its own, putting
  the labels ~9px apart.
- **`InboxPopoverSurface`** — `PopoverSurface`'s wider sibling (400–460px) for a
  popover whose rows carry inline actions rather than being single-action menu
  items. The **minWidth** is what does the work: the surface is shrink-to-fit, so
  a wrapping action row wraps instead of forcing the box wider and a raised cap
  is never reached. Plain menus and dropdowns keep the narrow 280–360px measure.

### Changed
- **`NotificationCenter.onAction` also makes the row body activatable.** It
  keeps its old meaning (it is still the fallback for an action with no handler
  of its own) and additionally wires `role="button"`, a tab stop, and
  Enter/Space onto the row — but **only when supplied**, so a row without it
  stays inert and advertises nothing. Same conditionally-interactive pattern as
  `FocusLabelBand` and `HeatStream`.
- **The `→` suffix now renders only on the `href` branch.** The arrow means
  "this navigates"; on every action of a multi-action row it read as noise.
  A non-`href` action's label is now unadorned.
- **`NotificationCenter` split into `types.ts` / `actions.ts` /
  `NotificationRow.tsx` / `NotificationCenter.tsx`.** Internal only — every
  public name still resolves from the same import paths.

### Fixed
- **`Button`'s tone matrix now reaches text buttons.** `.sui-btn--tone-*` lives
  in `Button.css` at the same `(0,1,0)` specificity as `.sui-btn--text` in
  `themes/_baseline.css` — which `themes/loader.ts` injects into `<head>` at
  runtime, *after* the bundled component CSS, so the variant won every tie.
  `tone="muted"` on a `TextButton` therefore rendered **accent**, and any new
  tone would have too. The text-variant tone rules now sit at `(0,2,0)` in the
  baseline, the same specificity lift `.sui-btn.sui-btn--pill` already takes.
  **Consumer-visible**: a `TextButton` explicitly passing `tone="muted"` now
  renders muted instead of accent. No such call site existed in SUI.

- **`NotificationCenter`'s panel no longer runs off the left edge of the
  viewport.** The panel hangs from the trigger's right edge, so a trigger near
  the left of the screen pushed the panel's left edge off-screen — already true
  at the old 284px measure, and worse now the inbox is 400px. `computePosition`
  clamps so the panel always keeps an 8px margin of viewport on its left, and
  re-measures once mounted so the clamp uses the real width. A trigger in the
  usual top-right header position is unaffected — its natural offset is already
  inside the clamp.

### Removed
- **`NotificationCenterProps.badgeTone`.** It was declared, documented as
  RESERVED, referenced nowhere, and rendered nothing — `CountBadge` is
  deliberately single-tone per the #2 Rule. Passing it has never had an effect,
  so removing it changes no rendering; it only stops the type advertising a
  control that does not exist.

### Deprecated
- **`NotificationItem.action`** — superseded by `actions`, which folds it in as
  a single-element list. Still honoured, and still closes the panel on
  activation: an action with no `onClick` routes to `onAction(item)` exactly as
  before, which is what keeps this release additive rather than breaking.
## 0.117.0

### Added

- **`DistributionSparkline`** — the sparkline for a series whose SPREAD
  matters, not just its direction. Draws a solid box for min..max with the
  direction shading, two dashed rules for the percentile band, a hairline at
  the mean, and the series clipped to the plot. `TrendSparkline` is unchanged
  and remains the right answer when "which way is this heading" is the whole
  question.

  `yDomain` is **required**, and it is data rather than visual config:
  auto-scaled, every range box fills its rect and the encoding says nothing.
  The picture only means something when a whole set shares one domain — and
  what counts as "the set" (every source, the filtered ones, one source over
  time) is a modelling decision the client owns, so the component takes the
  answer instead of guessing it. `p95DomainOf` and `extentDomainOf` ship
  alongside as the two rules we reach for most; neither is imposed.

  It has no size. The SVG fills its container in both axes and stretches, so
  it absorbs height from its row and width from its column — the same
  component serves a 28px table cell, a definition-list row and a 120px
  dashboard tile with no size prop at any of those call sites. Strokes are
  non-scaling, so a wide short cell does not produce fat horizontals and
  hairline verticals. As space runs out the marks thin themselves out via
  container queries (percentile rules below 100px wide or 40px tall, the mean
  below 60px/24px), because four horizontal marks in a table row is mud.

  Curried variant `P95Sparkline`; factory `createDistributionSparkline` for
  currying others.

  ```tsx
  const axis = p95DomainOf(sources.map((s) => s.values));
  <P95Sparkline values={source.values} yDomain={axis} />;
  ```

## 0.116.0

### Added

- **`FileDropZone`** — a drop target that is also a click-to-browse picker
  (`FileDropTarget`, `CompactFileDropTarget`). It validates the extension,
  shows a self-clearing rejection notice derived from `accept`
  (`PDF only — drop a .pdf file`), and hands the file to the caller; upload,
  parsing and results stay the caller's. Keyboard-operable (Enter/Space,
  without the page scrolling under it) and `aria`-labelled. Owns a minimal
  structural CSS file for the dashed outline, its drag-over/disabled states
  and the two densities — the same documented exception `Fab` carries, because
  a dashed target is not expressible as a `Surface` variant and the drag-over
  highlight is a state of the component, not of the surface scale. Added
  because two consumers had hand-rolled it, one of them carrying a code
  comment asking upstream for exactly this.
- **`SlotCard` gained an `error` slot, an `action` prop, and two templates.**
  `error` is a danger-toned line at priority 1 (a failure reason never drops).
  `action` (`{ label, onClick }`) mounts a trailing SUI-chosen ghost button on
  templates configured for it — typed rather than a JSX slot so SUI keeps
  owning the button variant — and its click never reaches the card's
  `onSelect`. New templates: `DenseStatusNote` (`DenseStatusRow` plus the
  failure line) and `TitleAssetProgress` (`TitleProgress` plus a
  sub-identifier and the action). Together they cover a work queue's running,
  queued and finished cards.
- **`NoShrinkColumn`** — a Layout variant that keeps its intrinsic width in a
  flex row (`flex-shrink:0`) while stacking its children. The column sibling
  of `NoShrinkClusterRow`: pair it with `GrowColumn` when a fixed data column
  (timestamps, IDs) sits beside a prose column that absorbs the slack.
- **`SectionTable` + `TableSectionHeader`** — a table that groups its rows
  under section headers, and the composable header itself (title + record
  count on one line).
- **`CashflowScrubChart` gained `yPadFraction`** — an optional tight,
  zero-independent y-domain.

### Fixed

- **A `SlotCard` row whose every slot is absent now renders no element at
  all**, so it costs neither markup nor the stack's gap. This is what lets a
  template carry a conditional row (`DenseStatusNote`'s error line) without a
  succeeded card growing a blank line.
- **`SlotCard`'s overlay cards reserve room for their overlays.** The corner
  badge and the remove glyph were landing on the first line of text as soon as
  the text was long enough to reach the corners. The remove ✕ is now revealed
  on hover or keyboard focus rather than always showing, so a resting list
  isn't a wall of ✕.
- **A vertical `Divider` collapsed to nothing in its most common host.**
  `height: 100%` has no definite basis to resolve against in a flex row sized
  by its content, so the rule simply didn't render. It now spans the row via
  `align-self: stretch`, keeping `min-height: 100%` for parents that do have a
  definite height.
- **`observeSize` applied library-wide.** Every remaining measuring component
  constructed a raw `ResizeObserver` writing signals synchronously, which
  re-queues the observer inside the browser's own delivery phase and produces
  "ResizeObserver loop completed with undelivered notifications" (several
  offenders render many times per page — `ResponsiveMoney` once per money
  cell, `createTruncationObserver` once per truncatable cell). Migrated:
  `MultiSelectFilter`, `ResponsiveMoney`, `createTruncationObserver`,
  `useContainerNarrow`, `ScrollRegion`, `OverflowNav`, `StaticSplitLayout`,
  `MessageBubble`, `CashflowChart`, `AnimatedSwimlaneChart`, `SwimlaneChart`,
  `ThroughputChart`, `StatusFlowChart`, `DagChart`. No public props changed
  and no measurement logic moved — only the scheduling. (`BucketQueue`, which
  landed on main after this work, still runs its own multi-element observer.)
- **`MessageBubble` leaked its ResizeObserver** — it was never disconnected,
  so the observer outlived every unmounted bubble. Now disposed via
  `onCleanup`.
- **`observeSize` tolerates entries without size data.** Polyfills and test
  doubles dispatch minimal `{ target }` entries; the primitive falls back to
  measuring the element rather than throwing on `contentRect.width`.

## 0.115.0

### Added
- **`NotificationCenter` gained `when`, `read`, and `onMarkAllRead`.** `when` is
  a pre-formatted relative time the consumer humanizes ("2m", "1d") — SUI ships
  no date formatter, so the string crosses the boundary already rendered. `read`
  drops an item's unread dot and removes it from the derived badge count.
  `onMarkAllRead` is what MOUNTS the pinned footer action: omit it and neither
  the footer nor its divider render, so the panel never shows a dead affordance.
  `markAllReadLabel` overrides the wording. All three are optional and additive.
- **`NotificationItem.tone` is now live.** It was declared in the props from the
  start and never rendered. It now colours the row's glyph well and picks the
  glyph (`info` → info, `task` → clock, `warning` → warning), defaulting to
  `info`.
- **`GrowTightStack`** — a Layout variant that grows to fill its share of a
  parent row and may shrink past its content (`flex:1; min-width:0`) while
  stacking its children with an `xs` gap. The tight sibling of `GrowStack`
  (whose `sm` gap reads as separate sections) for the text column of a
  media-object row. Added because the geometry had no variant — per the
  layout-purity rule, the missing variant is the finding.

### Changed
- **`NotificationCenter`'s panel is now an inbox, not a card stack.** Pinned
  header (label + de-emphasized count lozenge), scrolling rows, optional pinned
  footer. Rows became unboxed media objects — unread gutter, tone glyph well,
  text column — washed and bordered only on hover, so a long feed stays quiet at
  rest. This supersedes the three-line `CompactSurface` card canon the component
  shipped with; the only `Surface` in the panel is now the `PopoverSurface`.
  Precedent recorded in `docs/agents/design-decision-tree.md`, which also gains
  a *Notification / activity panel* branch it was missing.
- **`NotificationCenter`'s bell now has hover and open states.** It previously
  had neither — a bare transparent button, with nothing tying it to the panel
  hanging off it. It now takes a faint accent wash on hover, and while open an
  accent-tinted well with an accent border **plus** the glyph swapping
  `outline`→`solid`. Two independent signals, so the state survives a monochrome
  or colourblind theme. The open skin matches
  `.sui-dropdown--subtle.sui-dropdown--open`. The trigger also gained a fixed
  32px box so its corner badge clears the glyph instead of sitting on it, and
  the badge is ringed in the background colour to punch out of the open tint.
- **The derived badge count now excludes `read` items** as well as `transient`
  ones. Unchanged for consumers that never set `read`.

### Fixed
- **`Link` now carries a type scale (13px/500) instead of inheriting one.** It
  declared only colour, decoration, and cursor, and appears in no theme — so it
  rendered at whatever font-size it happened to inherit, the document's 16px in
  practice. Inside any dense component that made an inline link *larger than the
  0.875rem title above it*, and made it silently disagree with a sibling
  `TextButton` rendering the same affordance. 13px/500 matches `.sui-btn` in
  `themes/_baseline.css` deliberately: a text button and an inline link are
  alternate renderings of the same inline action — one navigates, one calls back
  — so a component that picks between them by `href` presence must not change
  size as a result. **Consumer-visible**: an app using `<Link>` in 16px prose
  will see those links render at 13px; wrap them in the appropriate `Text`
  variant if you want the prose scale back.
- **`NotificationCenter`'s two action branches no longer sit at different
  indents.** The `href` branch used `NavLink`, which is a nav-RAIL item and bakes
  `padding-left:16px` — so a link CTA rendered ~16px right of a `TextButton` CTA
  in the row above it. It now uses `Link` (the unpadded accent anchor, the right
  atom for an inline CTA), and both branches are wrapped in a `ClusterRow` so
  they size to their content and left-pack instead of stretching as column
  children and centring their own labels.
- **`NotificationCenter` item titles use `TextTitle` instead of `TextValue`.**
  `TextValue` is `1.5rem/600` — the metric-readout variant, for numbers like
  "42.3". Against the `0.75rem` detail line that was a 2× scale jump inside a
  340px popover, so a long title rendered as a five-line headline slab.

## 0.114.0

### Added
- **`fn.find`, `fn.findLast`, `fn.findIndex`, `fn.some`** — four more data-last
  helpers in the same dual (curried / direct) shape as `map` and `filter`.
  `find` and `findLast` carry the type-guard overload. `findLast` exists so a
  backward search needs no `.reverse()` link, which the house style forbids.

### Fixed
- **`Icon`'s `edit` and `trash` glyphs are now visible in the gallery.** Both
  existed in `ICON_PATHS` and were exported, but neither appeared in any
  `ICON_GROUPS` array — and the showcase renders the groups, so the two were
  undiscoverable to anyone browsing the icon set. A test now asserts that
  `ICON_GROUPS` covers every `ICON_PATHS` entry exactly once, and that no group
  lists a name with no path. No API change; both names already worked.
- **Bucket sizing no longer assumes a particular `renderItem`.** Four fixes, all
  in service of a consumer rendering whatever it likes:
  `.bucket-queue__row:first-child` used `border-top: none`, making that one row
  1px shorter than the rest — since sizing measures one row and multiplies by
  the count, every bucket under-counted by `(rows − 1)` px and scrolled a sliver
  it had room for (it now hides the border with `transparent` rather than
  removing it); the measured row is taken from the first *populated* bucket
  (bucket 0 is routinely empty, and measuring nothing left everything on the
  `ROW_FALLBACK` constant); the empty strip is measured too, since `emptyLabel`
  is consumer JSX and can wrap; and the `ResizeObserver` now watches the
  row/header/strip rather than only the root, on the `border-box` — a theme
  switch, a late web font or a changed `renderItem` resizes a row without
  resizing the root, so a root-only content-box observer never re-fired.

  **Known limitation:** the model measures one row and multiplies, so rows must
  be uniform within a queue. A `renderItem` whose height varies per item makes
  each bucket's natural height an estimate.

### Changed
- **BREAKING — `ProgressionQueue` is renamed `BucketQueue`.** 0.113.1 exported
  `ProgressionQueue`; that name is gone, with no alias. "Progression" implied
  stepwise forward movement the component never had — direction and distance
  fall out of bucket order, and a move from bucket 3 to bucket 1 is not
  special-cased. Renamed with it: the `sections` prop is now `buckets`, the
  `ProgressionSection` type is now `Bucket`, and the `.prog-queue__*` /
  `data-pq-*` hooks are now `.bucket-queue__*` / `data-bq-*` (`.prog-queue__section`
  specifically becomes `.bucket-queue__bucket`). Consumers importing only
  `SplitQueueList` are unaffected.
- **BREAKING — `onSelect` widens to `(key: string | null) => void`.** `null`
  means the worked bucket drained, so a consumer can clear its detail panel. It
  fires only from the triage advance, never from a click. **`strict: true` does
  not reliably catch this**: passing a Solid `Setter` directly
  (`onSelect={setSelected}`) still compiles, because `Setter`'s overloads absorb
  the wider parameter — and then stores `null` in your signal. Grep for
  `onSelect={setX}` rather than trusting the compiler; the fixed form is
  `onSelect={(k) => setSelected(k ?? undefined)}`.
- **`BucketQueue` is now the library's single queue component.** It gains
  multi-select grouping (`checkedKeys` / `onToggleCheck`, scoped to buckets
  marked `selectable`), roving-focus keyboard navigation
  (`focusedKey` / `onFocusChange`), `scrollToKey`, per-bucket `emptyLabel`, and
  a transfer animation played whenever an item's `bucketOf` result changes.
- **Moving the selected item advances the selection** to the next item still
  waiting in the bucket it left (successor taken from the source bucket's
  pre-move order, skipping anything that departed in the same batch). Processing
  the tail falls back *up* rather than jumping to the top; draining the bucket
  fires `onSelect(null)`. The roving tab stop follows; DOM focus deliberately
  does not move.
- **`renderItem` now returns bare content** — the row owns its padding, so a
  selected row's accent bar can never touch consumer content and the header,
  rows and empty strip share one left edge.
- **Checked rows no longer paint a background fill.** Checking is a bulk action,
  so the tint became a band of low-contrast rows that fought the hover fill. The
  filled checkbox is now the entire treatment.
- **A selected row no longer paints a background fill** — it keeps only the inset
  accent bar, and hover owns the fill. The previous persistent fill sat behind
  row text at too low a contrast.

### Deprecated
- **`SplitQueueList` is a compile shim over `BucketQueue`** and is removed in
  the next major. It is **not** pixel-identical — the merged component draws its
  own chrome. `topCapRows` maps to the resolved bucket's `capRows`;
  `topOnly`, `topFloorRows`, `animationMs` and `rowHeight` are accepted but
  ignored. `static` mode still delegates to
  `StaticSplitLayout`, which is **not** deprecated.

### Removed
- `SplitQueueList`'s two-pane animation engine (`flight`, `play`, `flip`,
  `arrival`, `animation`, and its `layout` module) — ~2,700 lines. Its
  `keyboard` module was not removed — it moved (and was adapted) to
  `BucketQueue/keyboard.ts`.

### Migration
Replace `resolved` / `unresolved` with one `items` array plus `bucketOf`:

```tsx
<BucketQueue<T>
  buckets={[
    { key: "done", label: "Categorized", tone: "success" },
    { key: "todo", label: "Suggestions", tone: "accent", selectable: true },
  ]}
  items={[...resolved, ...unresolved]}
  bucketOf={(i) => (isDone(i) ? "done" : "todo")}
  keyOf={(i) => i.key}
  renderItem={renderRow}
/>
```

There is no `selectMode` prop — pass `checkedKeys` to turn select mode on.

## 0.113.1

### Fixed

- **`NotificationCenter` overlay chrome moved to CSS.** 0.113.0 shipped the component with its trigger + corner-badge positioning as inline `style={{…}}` object literals, which regressed the `health` vision ratchet (`styleRubricViolations` 0→4, `inlineStyleSrc` 75→79) — ADR-0003's inline-style rubric can't categorize `position`/`display`/`cursor`/`border`. The static positioning chrome now lives in a minimal `NotificationCenter.css` (the same overlay-chrome exception `PopoverMenu`/`Dropdown`/`Toast`/`Fab` take); only the dynamic panel position rides inline via the computed `panelStyle()`. No public API or visual change.

## 0.113.0

### Added

- **`NotificationCenter`** (Depth 3) — generic, router-agnostic notification center: a bell trigger with a rolling count badge and a dropdown of notification items (title + optional detail + optional CTA), built as a zero-CSS composite. Handles open/close (controlled **and** uncontrolled `open`), outside-click/Esc close, a busy spinner, and a polite `aria-live` announcement; the consumer supplies `items` and navigates via the `onAction` callback — no `@solidjs/router` dependency and no dependence on consumer CSS. Items render as the three-line card canon (`CompactSurface` → title row / muted detail / accent action). Extracted from thorcasting-ui. `badgeTone` and item `tone` are reserved in the exported types (a single non-danger treatment ships now — minimal-variant rule).
- **`CountBadge`** (Badge family) — count-only rolling corner pill (composes `DigitRoller`) for overlaying a trigger's corner.
- **`PopoverSurface`** Surface Curried Variant + **`Surface` `shadow` prop** — elevated floating panel (bg-elevated, hairline border, drop shadow, 280–360px wide) for overlay controls.
- **`Icon` `bell` glyph** (outline + solid).
- **`.sui-sr-only`** global utility — screen-reader-only clip technique for `aria-live` status regions.

## 0.112.1

### Fixed

- **`setPointerCapture` no longer crashes a drag gesture when its element is disconnected.** `Chart.onPointerDown` called `setPointerCapture` on a stored `svgEl` ref (not `e.currentTarget`); when a reactive re-render or mid-gesture unmount detached that ref, Chromium threw `InvalidStateError`, which propagated uncaught through Solid's event delegation and crashed the consumer app (Vite overlay). The `?.` only guarded the method being absent (jsdom), not it throwing. New shared helper `safeSetPointerCapture()` swallows the two benign, expected failures — `InvalidStateError` (element disconnected) and `NotFoundError` (no active pointer) — and warns on anything else; all four capture sites (`Chart`, `DateAxis`, `ScrubChart`, `DagChart`) route through it, folding `DagChart`'s existing inline try/catch into the shared helper. (Log prefix changed from `[DagChart] setPointerCapture threw:` to `[SUI] setPointerCapture threw:`.)

## 0.112.0

### Added

- **`Auth/` category — `ManagedListSection` + `DismissibleNoticeBanner`** (ruled 2026-07-22): user-confirmed Auth0 account linking (add/remove login methods, two-click confirms, first-use popup-retry) and the unlinked-sibling notice banner, migrated from thorcasting-ui. Both take the auth API via the `auth` Data Prop (structural `AuthApi` in `Auth/types.ts`) — dependency injection; SUI gains no dependency. Apps pass `authApi` from `@primestageprime/auth0-stdb-client`.
- **`NoticeBar`** Surface Curried Variant — full-width flush informational bar (row, center, accent-tinted, radius none) for top-of-app notices.

## 0.111.1

### Fixed

- Build fix: the barrel no longer exports an uncommitted module (0.111.0 failed to publish). No API change from 0.111.0.

## 0.111.0

### Added

- **`BucketQueue<T>`** (ruled 2026-07-22) — a Composite (Depth 2) that stacks N always-present buckets into one full-height bar, bucketing items through their lifecycle as a progression (e.g. terminal-happy on top, terminal-unhappy in the middle, transient at the bottom). Every bucket shows its count at all times. **Sizing is a weighted water-fill measured in JS** (pure CSS can't express it): an empty bucket collapses to just its summary line; a populated bucket shrink-wraps; when the populated buckets overflow the height they share it by `weight`, each capped at its content, so a bucket that shrinks under its share hands the surplus back and the others expand to fill. Chrome is thematically **neutral** — the only role color is a **dot** beside each bucket label. Controlled, optional selection (`onSelect`/`selectedKey`); fills its parent's height or an explicit `height`. Generic over the item type: the consumer owns `buckets`, `items`, `bucketOf`, `keyOf`, `renderItem`. The pure sizing core is exported as `allocateHeights(input)`. Full docs in `COMPONENTS.md`.

## 0.110.0

### Changed

- **`floatCol` displays the value AS GIVEN — it no longer rounds, and the `precision` prop is removed** (ruled 2026-07-22). Rounding a displayed number is a DATA decision, not a display one: it belongs at the storage/query layer (or the calculation function deriving the value) so every view of the same figure agrees, and so a table can't paper over storage imprecision. `floatCol` now groups thousands (pure presentation) and renders exactly the number it's handed. **BREAKING — `floatCol(source, { precision })` no longer compiles; move the rounding to where the value is produced.** If a float shows too many digits, round it in SQL / the store / the calc fn, not in the column.
- **`aggregateCol` and `avgCol` drop `precision` too** — same rule. An aggregate's precision is the `combine` function's job: `avgCol` shows the RAW mean (a mean is rarely a clean number), so a rounded average is `aggregateCol(keys, (v) => Math.round(mean(v)), …)` — the rounding lives in the calculation, never a display knob.
- The low-level `FloatCell` renderer is unchanged and keeps its `precision` prop — it's the primitive escape hatch (`col(…, "float")`, `columnHelpers`), not the curried column. The doctrine applies to the curried `floatCol`/`aggregateCol`/`avgCol` surface.

## 0.109.0

### Changed

- **`FieldTable` runs on `table-layout: auto` — the width model IS the engine** (ruled 2026-07-21). Every column emits `width` = its MAX (auto layout's preferred width) and `min-width` = its MIN; the legacy auto algorithm distributes surplus over minimums ∝ (preferred − min), which is exactly the model's range-proportional rule. The table grows to Σmax and stops; between Σmin and Σmax variable columns shrink proportionally to their range; below Σmin the frame scrolls. Fixed layout (which cannot express min+max) and the 0.108.2 trailing spacer column are retired. Variable columns render their cells inside a size-contained clip block so nowrap content cannot inflate the minimum.
- **Fill mode is shrink-to-fit** (ruled 2026-07-21) — a fill-mode `FieldTable` (no `maxRows`) hugs its content height when the rows fit, and shrinks to the container (inner scroll, sticky header) only when they overflow. Previously the frame carried `flex:1` and stretched a 4-row table into a full-height, mostly-empty panel. Fill mode still expects a definite-height flex parent as its budget; **dside/thorcasting re-eyeball item — fill tables that relied on the frame visually stretching now hug their rows.**
- **Label floors budget the header tracking** (ruled 2026-07-21: headers ALWAYS keep the inter-column gap) — `BaseTable` headers render uppercase with `0.1em` letter-spacing (~0.17ch/glyph at the frame's mono basis) that the raw char-count floor never budgeted, so long-label fixed columns overflowed across the gap into the neighboring header ("CAPTURE EFFICIENCY" ran into "PROJECTED NOX"). The floor now costs labels at `ceil(length × 1.17)`. Label-floored columns are ~17% wider; header spill is structurally impossible.
- **`statusCol` geometry derives from its mapping** — content-fit fixed at the longest badge label plus an 18px badge-chrome budget (the sm badge's own padding/border/letter-spacing, which the flat 9ch geometry never included — a 9-glyph VIOLATION badge is 82px and clipped in its 67px content box). The static 9ch geo remains only as the `col(…, "status")` fallback.

### Added

- **`fields.enumCol(key, values, { tone?, header? })`** (ruled 2026-07-21) — a small fixed-set string column: because the value set is known at configure time, geometry is content-fit FIXED at the longest member (a Before/During/After enum sizes to 6ch instead of textCol's 8–40ch flex). Floored at the header label; left-aligned plain word (not intCol's numbers, not statusCol's badges); null blank; off-set values render muted; any member over 20 characters throws at configure time pointing to `textCol`.
- **Sized text set: `text5Col` / `text10Col` / `text15Col` / `text20Col`** (ruled 2026-07-21) — curried FIXED-width text columns for short strings whose length class is known (codes, phone numbers, short ids). Pick the smallest class the values fit, rounded up to the nearest 5; same ellipsis-with-tooltip cell as `textCol`, floored at the label.
- **Sized name set: `name10Col` … `name30Col` and `identityLink10Col` … `identityLink30Col`** (ruled 2026-07-21) — the same 5-ch ladder for name columns and identity links (the identity column is usually the link). When the name population is known, pick the nearest class ≥ the longest legitimate value; unknown populations keep the survey-driven 50ch `nameCol`/`identityLinkCol` default.
- **`col()` accepts the sized classes** — `"text5"`…`"text20"` and `"name10"`…`"name30"` join the escape hatch's named-geometry vocabulary (flowing alignment), so composite custom cells can be content-fit instead of riding the text flex.

### Fixed

- **Fill-mode `FieldTable` scrolls internally** — the `.sui-field-frame--fill` modifier makes the frame the definite-height flex context the composed fill table needs; the inner `ScrollFillColumn` is the single scroll owner (repro: NOx Report bottom bag table showed only its header).
- **`col()` aligns like the real factory of its geometry** — numeric customs right-align (a dotted-header metric column read differently from its plain floatCol siblings); date/dateTime/selection/chart center; flowing text stays left.

## 0.108.2

### Fixed

- **`FieldTable`: fixed columns stay fixed when the table stretches** — a trailing auto spacer column (empty header/cells, zero geometry) absorbs stretch slack; without it, `table-layout: fixed` inflated every width-carrying column proportionally (a stretched two-column table ballooned its 19ch timestamp). The spacer collapses to nothing at the table's minimum width.

## 0.108.1

### Fixed

- **Field-table headers never overlap their neighbors** (ruled 2026-07-21), three mechanisms:
  - **Label floor** — a column is never narrower than its own header label (`floorGeoAtLabel`; a "Postal Code" header over 5-digit data widens the column instead of painting over the next header). Every labeled factory floors its geometry.
  - **Sort-glyph budget** — sortable mode widens every sortValue-carrying column by the 2ch indicator allowance (`resolveFields(…, { sortable })`), so the ▲/⇅ glyph never rides past the label.
  - **Flexible width basis** — flexible (no-css) columns now emit their floored `minCh` (+ cell chrome) as a width; `table-layout: fixed` splits leftover space equally among width-less columns and ignores `minCh`, which made the floor invisible and ate the standard inter-column gap.
- **Dev catalog panes stretch tables to the available width** — inspection surface, not dashboard tiles; the library's Σmax "tile" cap is unchanged for consumers.

## 0.108.0

### Added

- **`fields.linkedCountCol(source, { href, header?, id?, tone? })`** (ruled 2026-07-20) — an integer drill-down count: a POSITIVE count links via `href`, zero/null renders the plain cell, never a dead link. Built as `withHref` over `intCol` (geometry, formatting, sort, null-blank, tone all inherited); the zero-has-no-destination gate is a count *semantic*, which is the scoped exception to the combinator-first ruling. Spec: `docs/superpowers/specs/2026-07-20-linked-count-col-design.md`.
- **`fields.withHref` / `withHint` / `withWhen` column combinators** (ruled 2026-07-20) — function-first decoration of ANY built column, dual form like `fn`: `withHref(href, col)` links the cell (nullish href → plain cell); `withHint(text, col)` grows a dotted-underline tooltip on the header; `withWhen(pred, col)` renders the cell only when the predicate holds — per-row colspan takeovers collapse to predicate-gated columns (a partial week blanks its stats and shows the row action instead).
- **`fields.group(label, [...members])`** (ruled 2026-07-20) — two-row spanned category headers as a fourth `FieldSpec` variant: the resolver stamps each member with the group label and BaseTable derives the colspan header row (ungrouped columns span both rows). The last "stays raw by design" demand falls — the JTF Table Catalog bench is 31/31 SUI-compliant.
- **`fields.aggregateCol`** (ruled 2026-07-20) — generic aggregate column: the math (sum/mean/custom) is named at configure time, emphasis at int geometry.
- **`EllipsisText` + `createTruncationObserver`** (ruled 2026-07-20) — "if and only if the ellipsis appears, there is a tooltip with the full value." A ResizeObserver-backed truncation hook re-measures on every reflow (the old mount/window-resize measurement went stale on container reflow); `LongTextCell`, `StringCell`, `IdCell`, and `listCol`'s +N-more all route through it.
- **`fn.flatMap`, `fn.prop`, `fn.length`, `fn.lengthOf` + direct application form** (ruled 2026-07-18) — every `fn` helper now applies directly as `map(f, arr)` alongside the curried `map(f)`; function-first property access joins the module.
- **`ACTION_ICONS`: `remove` → trash, `run_checks` → refresh** — the trailing remove-action and conditional run-action columns are now expressible with stock `actionCol`.
- **Health ratchets: `dotChains` + `collectionMethodCalls`** (ruled 2026-07-18) — method chaining and bare collection-method calls are counted and may only go down; `src/fn/` is the sanctioned home for the native calls. ~20 trickle commits migrated existing chains onto `fn` composition.

### Fixed

- **Field tables: right-edge column clipping** — the `<table>` element kept the sans font family, so its ch-based `min-width` resolved ~4.5% wider than the frame's identical budget; `table-layout: fixed` stretched every column past its geometry and the frame clipped the last column mid-glyph (also the cause of overlapping headers on narrow panes). The table element now shares the frame's ONE ch basis (12px mono).
- **`withHref`/`identityLinkCol`: nullish href renders the plain cell** — never a dead link (zero-count buckets, missing spreadsheet URLs).
- **`PopoverMenu`: panel portals to `document.body`** so an `overflow: hidden` ancestor can't clip it; header-slot tests query the portalled panel.
- **`Dropdown` self-themes via tokens** in component CSS.

### Changed

- **JTF Table Catalog bench: 31/31 SUI-compliant; the not-yet-curried demand rail is EMPTY.** The closing rulings (all 2026-07-20): row navigation collapses to the identity cell (`identityLinkCol` is the nav; FieldTable never grows `onRowClick`); per-row colspan collapses to `withWhen`-gated columns + a row action; the QaqcTriage "P% (N)" composite collapses to the linked count; NOx preview's added calls are REMOVED from the picker (they live in the bag table) so `createFieldSelection` covers selection entirely; a known-set string column is `statusCol`, never a flexing `textCol` — the identity column is the table's only flexible one.
- Bench replicas migrated to fields registries: QaqcAssetTriage, Weekly QA/QC, NOx preview + report bag, Cached Vessel Calls, HourLevelDataTable (grouped), HourlyDataTable, Durability, 1000-Hour Manifest, MetricsStatsTable, MinMaxTable, VesselCallNox/RogDetail, NoxWidgets, Fortnight list, PowerLogCacheView.

## 0.107.0

### Added

- **Table-level sorting** (ruled 2026-07-18) — **`SortableFieldTable`** (curried; or `sortable` on `FieldTable`): a sortable table makes every column sortable except types with no valid sort order (selection, actions, lists, charts); no per-column opt-out. Mechanics: `TableColumn.sortValue?: (row) => raw` — field accessors return JSX, so the comparator now reads the raw channel (this also fixes the silently broken sort on all pre-existing field columns); `fields.col()` takes `sortValue` as its 5th argument.
- **`TableQuickFilter`** (ruled 2026-07-18) — the client-side filter module extracted from `FilterableTable`, composable with ANY table: fixed toolbar (input + shown-of-total count), children receive the filtered-rows accessor once so the composed table never remounts while typing. `FilterableTable` is now `BaseTable` composed with it. (Sibling: the generic `QuickFilter` collection filter is unchanged.)
- **`fields.identityLinkCol(key, { href, glyph?, header? })`** (ruled 2026-07-18) — the IdentityLink cell: an entity with a detail page displays its name AS the link by default. Configure-time `href(row)`, optional `glyph(row)`, name geometry, accent ink, blank for empty names.
- **`fn` namespace** (ruled 2026-07-18) — data-last functional utilities + typed `pipe` (12-arity overloads, NO untyped rest fallback — a mis-wired pipe is a compile error): `map`, `filter` (type-guard narrowing), `pluck`, `sortBy` (stable, non-mutating), `sum`, `mean`, `join`, `groupBy`. Self-contained under `src/fn/` (liftable to its own package); 16 call sites migrated off dot-chains.
- **`fields.statusCol` / `fields.listCol` / `fields.avgCol`** (ruled 2026-07-18, shipped post-0.106) — curried badge-mapping cell, comma-list cell with +N-more overflow and full-list tooltip, and configured-keys row-mean cell (accent by default).

### Changed

- **Name columns are FIXED at 50ch** (ruled 2026-07-18) — names never get squeezed; `name`/`identityLink` geometry pins at the survey-backed 50ch cap and ellipsis clips only dirty data past it. The field frame now floors its table at the Σmin budget and scrolls the excess horizontally; the resolver's floor counts css-width columns at their full consumed width.
- **Blank empties in fields** (ruled 2026-07-18) — `textCol`/`nameCol`/`statusCol`/`listCol`/`avgCol` render nullish values as blank, never an em-dash or EMPTY badge; visible placeholders are opt-in only where they carry meaning.
- **Client guidance: curried variants ONLY** (ruled 2026-07-18) — every "use curried variants or `create*()`" note (26 barrels + AGENT_GUIDE) now reads curried variants only; the app-local factory path is removed from the docs. `create*` exports remain for existing consumers pending migration.
- jtf-ui migrated: ViolationsPreview (SortableFieldTable + TableQuickFilter + identityLinkCol vessel, data-layer compliance tones), MissingInfoPreview (statusCol/listCol), FortnightReportBody OCR table, power-log-ocr avgCol. JTF Table Catalog bench: 15 of 32 SUI — the fortnight route group is fully migrated.

## 0.106.0

### ⚠ Breaking

- **`fields.selectionCol` signature** — now takes a `FieldSelection` (from `createFieldSelection({ rows, key })`) instead of `(isSelected, toggle)` positional callbacks, in exchange for the select-all header and shift-range behavior. (The fields system was unreleased pre-0.106, so no production consumer breaks.)
- **`fields.floatCol` precision** — moved from a positional second argument into the options object: `floatCol(key, { precision, tone })`.

### Added

- **Table fields system promoted** (ruled 2026-07-17) — exported from the barrel as the `fields` namespace + top-level **`FieldTable`**. A table is an ordered gesture of field ids resolved against a plain registry object; field types own ALL geometry in ch/em; call sites never see width/align/CSS. `FieldTable` owns the width-budget frame internally and adds `emptyMessage` and a semantic `maxRows` scroll cap (em-based, zoom-proportional). Dedicated `Table Fields` showcase; workshop bench retired.
- **Tone treatment functions** (ruled 2026-07-17) — `intCol`/`floatCol`/`textCol` accept a configure-time `tone: (value, row) => Tone`; `Tone` (`default|success|warning|danger|accent|muted`) lives in `src/types.ts` as the shared semantic vocabulary. Clients name meanings; themes own colors.
- **Generic selection** (ruled 2026-07-17) — `fields.createFieldSelection({ rows, key })` + `selectionCol(selection)`: select-all/none header checkbox (indeterminate over a partial selection) and shift-click range selection across the current sort order (Gmail semantics, keyed anchor; shift-mousedown suppresses the native text-selection smear).
- **`Checkbox`: `indeterminate` prop** — semantic mixed-state for aggregate checkboxes; synced to the DOM property via ref, dash styling in every theme.
- **`ValueMatrix`** (ruled 2026-07-17) — a row-axis × column-axis grid of computed values (NOT a row table): `rows`, `cols`, `value(row, col)`, configure-time `tone(value, row, col)` and `selected(row, col)`, null → em-dash, selected cell wears weight + a soft halo. `createValueMatrix` curries the mapping surface (`rowAxisLabel`/`rowLabel`/`colLabel`/`format`/`tone`) into a domain matrix (jtf's ComplianceThresholdTable is now a thin wrapper; fits thorcasting's viable-price × salaries grid). Dedicated showcase.
- **`fields` humanize** — handles snake_case keys (`metric_id` → "Metric Id") alongside camelCase.

### Changed

- jtf-ui easy-tier tables migrated to `FieldTable`/fields registries (StatisticsSummary, MinMaxTable, ftir-gap-fill, power-log-ocr, FortnightReportBody's seven metric tables); every call-site width/align/color deleted. Field-type catalog for the remaining tiers: `docs/superpowers/plans/2026-07-17-field-type-catalog.md`.

## 0.105.0

### ⚠ Breaking

- **`HeatStack` renders rows in input order** (first item at top). It previously reversed the array ("earliest at bottom"); Peter ruled that a bug — visual order now matches array order. Consumers relying on the bottom-up stacking must reverse their input.
- **`TagInput` removed** — unused by every production consumer (dside, Amygdala, jtf, goose, wellappoint, thorcasting), pruned per the new production-repo prune rule.
- **`BigNumberInput`: deprecated `prefix`/`sign` static-glyph props removed** (superseded by currency masking; no production caller).
- **`MultiSelectFilter`: `optionWidthEstimate` tuning prop removed** (fit estimate fixed at ~90px/option; no production caller ever set it).

### Added

- **`ChartHeader`** — Composed (Depth 2), zero CSS. The standard chart title strip (mono accent title left, muted meta right, spread). `CompletionTimeline` now composes it, removing the last real inline-style cluster in src.
- **`createDropdown` + `InlineSubtleDropdown`** — Dropdown gains the Overrides/DataProps split (`size`/`subtle` curried); `InlineSubtleDropdown` (sm, subtle) is the compact inline-picker form thorcasting configures by hand today.
- **CONTEXT.md: `Structural` Primitive subkind** — chart/SVG-geometry primitives (axes, grids, series, bands) are now a defined third subkind alongside Atomic and Layout.
- **Gallery chrome: `.demo-frame` / `.demo-cols`** — dashed demo frames and comparison columns for visualizing invisible layout components; `stack.tsx` and `row.tsx` showcases recomposed onto them (21 → 2 inline styles).
- **`--sui-series-1..8` categorical data-viz palette** — every theme (default, HUD, bronze, colorblind) now declares eight fixed, CVD-validated series slots; callers colour chart series / legend swatches / category dots by `var(--sui-series-N)` instead of hardcoding hues. Eight is a hard cap; the status tokens (`--sui-success`/`--sui-warning`/`--sui-danger`) are reserved for meaning and never a series slot. See ADR 0003.
- **`BaseTable`: `onRowHover` callback** — fires with the hovered row for cross-highlighting between a table and a linked chart.
- **`Chart`: `responsive` prop** — fills the container width via a `viewBox` aspect ratio instead of a fixed pixel width.
- **Inline-style rubric linter (`scripts/style-rubric.mjs`) + ADR 0003** — a compiler-API walker classifies every `src` inline style against a category allow-list (`scripts/style-rubric.json`); a static-literal inline is now a `styleRubricViolations` health violation (ratcheted at 0). Curried variants in `variants.ts` are the sanctioned home for static presentational config.
- **Production usage manifest (`scripts/usage-manifest.mjs` + `docs/usage-manifest.json`)** — surveys which SUI exports each production consumer (dside, amygdala, jtf, goose, wellappoint, thorcasting) actually imports; `--check` guards the manifest against drift in the pre-push gate.
- **12 curried variants promoted for the jtf-ui migration** (real call sites, no new props/components). Text: **`EmphasisBody`** / **`AccentEmphasisBody`** (inline bold 600, plain + accent), **`NoteText`** (italic sublabel note), **`WarningBody`** / **`SuccessBody`** (status-tinted body, joining `DangerBody`), **`DangerSublabel`** (inline error caption), **`CaptionLabel`** / **`AccentCaptionLabel`** (uppercase letter-spaced section captions, secondary + accent), and **`TopicTitle`** (`title` variant, `as="h4"` — the h4 level of the `PageTitle`/`SectionTitle`/`SubsectionTitle` heading series). Button: **`SmallOutlinedButton`** (outlined, sm). Modal: **`PrimaryConfirmationModal`** (md, clip, primary) / **`LargePrimaryConfirmationModal`** (lg sibling).

### Changed

- **Workshop benches count toward showcase purity** (ruling reversal): benches use curried SUI layouts/text for chrome like any showcase; inline styles only for genuinely dynamic experiment geometry.

### Fixed

- **`StackedProgressBar` segments actually stack now.** Solid silently drops the first of two computed keys in a style object literal, so the cumulative `left`/`bottom` offset never rendered — every segment sat at the start edge, overlapping, since the component's inception (found by the new test batch, verified in Chrome). Fixed with explicit per-orientation style objects; regression test asserts the offsets.
- **`HotkeyButton.isEditableTarget`** now returns a real boolean (`isContentEditable ?? false`) instead of `undefined` for non-editable elements.

### Added

- **`npm run health`** — vision-adherence health check with a CI ratchet (`scripts/health.mjs` + `scripts/health-baseline.json`, new `health` job in ci.yml). Mechanical KPIs — bare hex colors in CSS/TSX, inline `style={{}}` counts in src and showcases, folders without tests, undocumented components, missing Depth headers — may only decrease; a deliberate increase requires committing an updated baseline. `--verbose` lists offenders, `--update-baseline` locks in improvements.

### Removed

- **`hopper.tsx` ("All Components") deleted from the gallery.** The legacy kitchen-sink showcase predated the workshop system; every component it demoed has a dedicated showcase.
- **`animation-experiments.tsx` moved to `workshop:animation-lab`** — the animation R&D lab is now a proper bench (`dev/showcases/workshop/animation-lab.tsx`) with a strict lab contract in its header (named isolated experiments, real library internals only, leaf module, extract-then-A/B). Workshop benches are labs and are now exempt from the showcase-purity health KPI.

### Fixed

- **Token purity extended to TSX/TS: all remaining bare hex colors removed from src.** `SidebarSelector` demo fixtures, `MetricValueCell`'s violation default, `ConversationTree` bubble colors, `WorkProgressCard`'s bar palette, and `WarningTitle` now use `--sui-*` tokens (originals kept as fallbacks); the health scan now covers `.ts` files too. Static inline styles in `Section`, `CensusView`, and the `SidebarSelector` demo moved to their component CSS.
- **`StatusCard` no longer crashes on mount when `ResizeObserver` is unavailable** (jsdom/SSR) — guarded like `MessageBubble`.
- **Test coverage: 23 previously-untested component folders now have tests** (+125 tests; issue #48 phase 4 batches 1-2). 46 component headers gained explicit kind/depth declarations; 27 uncataloged components documented in COMPONENTS.md; worst showcases (recent-starred, progress-card, checkbox) recomposed with curried vocabulary.

- **Token purity: all 25 bare hex colors removed from component CSS** (plus `GroupedTable`'s inline `#ff6b6b` → `var(--sui-danger)`). Every hardcoded color now derives from a `--sui-*` token with the original value as fallback: dark-text-on-accent → `var(--sui-bg-deep)` (Button/ActionRow/AssigneeChips, matching SegmentedControl's precedent), Alarm reds → `var(--sui-danger)`, MathFormula number gold and RecentStarred star colors → `var(--sui-warning)`, RecentStarred surface palette → bg/border/text tokens, Table info-tag blue → accent tokens, and derived shades (CashflowChart project/onetime bars, Table danger hover, Alarm count tint) via `color-mix()` on the token. Themes now retint these components; under the default theme values shift only marginally toward their semantic tokens.

- **`Sparkline`** — Atomic (Depth 1). Generic inline SVG polyline sparkline with `line` and `sawtooth` modes; color is prop-driven (`var(--sui-accent)` default). Complements `TrendSparkline` (trend-colored) and `HeartbeatSparkline` (0..1 health strips).

## 0.104.0

### Added

- **Choreography module (public API)** — `choreograph`/`step`/`weightedStep`/`commit` sequence named animation EFFECTS (`collapse`, `expand`, `fadeIn`, `fadeOut`, `slideDown`, `rollUp`, `glowIn`, `settleIn`) across components around an explicit state-commit point; targets are `data-anim` handles (spread via the `anim(handle)` helper). Weight-fractions of one timing budget; hidden-tab hardened. Exported from the root barrel.
- **`GhostRow` / `IndentedGhostRow`** — de-emphasized clickable row (dim unless `selected`, pointer only when clickable; indented form for rail children). `createGhostRow` factory.
- **`createIcon` + `InlineMetaIcon`** — Icon gains the Overrides/DataProps split (`variant`/`size` curried, `name` stays data); `InlineMetaIcon` (outline, xs) ships for icon-beside-sublabel meta rows.
- **`createThreePanelLayout`** — geometry props (panel widths, height, aside cap) become curry-able Overrides so apps bake their layout rulings once.
- **`NoWrapSublabel`** — Text variant with `white-space: nowrap` baked (trailing meta that must stay one line).

### Changed

- **Numeric counts roll by default.** `DigitRoller` now auto-tracks its previous value: a bare `<DigitRoller value={n}/>` rolls odometer-style (direction-aware) on every change — `previousValue` becomes an optional override for replaying a specific transition, and `animate` defaults to true (`animate={false}` opts out). `CountChip` and `TagPill` (purely-numeric plain labels) compose it internally, so every count in the library gets the roll with zero call-site changes. Caveat: the roll requires the component instance to SURVIVE the value change — lists that rebuild row objects each update must render with `<Index>`/stable keys, not `<For>` (see the new STYLE_GUIDE "List Identity" section).

## 0.103.0

### ⚠ BREAKING

- **Layout Purity migration — the entire library recomposed.** All 95 components were migrated to the new Layout Purity commandment (STYLE_GUIDE.md): no component owns box-model geometry (`flex`/`grid`/`gap`/`align`/`justify`/`overflow`) — everything composes named `Layout` variants. Public **props are byte-identical** (zero call-signature changes), but the rendered **DOM wrapper structure and internal class names changed across the library**: consumer CSS that targets a component's internal classes or relies on its exact element nesting may break. Off-scale internal gaps (6/12/16px) were snapped to the `xs(4)`/`sm(8)` scale, so small visual spacing shifts are expected.
- **`createBox`/`createStack`/`createRow` factories: caller `style` no longer clobbers baked style.** The factories previously shallow-merged, so a caller's `style` object wiped the variant's baked styles entirely — which shipped `ScrollYBox` (and every scroll variant) with its `overflow` silently deleted whenever a consumer passed `style={{ "max-height": … }}`. Styles now merge per-property (baked first, caller wins). Any consumer that depended on full-object clobbering will now see the variant's baked properties come through.

### Added

- **~28 new Layout variants + 2 primitives** — role-named vocabulary demanded by the migration, including `Grid`/`createGrid` and `AutoStackRow`/`AutoStackItem` (responsive 2-D primitives), `ClipBox`, `ScrollBox`, `ScrollFillBox`, `ScrollXBox`, `ScrollYBox`, `ScrollFillColumn`, `ClipFillColumnFlush`, `CenteredColumn`, `LabelValueGrid`, `ChipCluster`, `BaselineWrapRow`, `GrowClusterRow`, and more — each with a when-to-use comment in `Layout/variants.ts`.
- **`Icon`: `pause`, `agent`, `dependency` glyphs.** `agent` (robot head) is the automated counterpart to `user`, mirroring dside's `Species: Human | Agent`.
- **`HotkeyButton`: optional leading `icon` prop** (backwards compatible) — associates an action with its thematic glyph.
- **`typecheck:dev` gate** — `tsconfig.dev.json` now compiles the dev gallery, and CI enforces it, so the Overrides/DataProps currying rules are type-checked at every call site including showcases.

### Deprecated

- **`ButtonGroup`** — tagged `layout` but deprecated; migrate to the curried variants shipped alongside. No breaking change; existing call sites keep working.

### Fixed

- **`Divider` — rendered nothing.** The CSS set `border:none` and a 1px box but never a color, so solid dividers were transparent and dashed/dotted had no border style at all. Now draws `var(--sui-border)` in all orientation/variant combinations.
- **`Surface` — `active` state was invisible on variants with baked colors.** `bg`/`borderColor` are applied as inline styles, which silently overrode the `.surface--active` class, so `InteractiveCard active` (and any colored variant) never showed its selection. Active now owns background/border. Also themed the active colors (`--sui-accent` tokens replace hardcoded cyan).
- **`BaseTable` / `DataTableContainer` / `SelectableTable` — `maxHeight` scroll actually scrolls.** Consequence of the style-merge fix above; `SelectableTable` additionally had a latent regression (it read a no-longer-overflowing container style) that the migration restored.

## 0.102.0

### Added

- **`ScenarioGlyph`** — Atomic (Depth 1), Badge family. The accent-coloured, filled-or-hollow, **shaped** sibling of `ScenarioDot`: where `ScenarioDot` is always a circle, `ScenarioGlyph` renders any `ShapeGlyph` shape (`circle` / `chevron` / `diamond` / `square` / `pentagon` / …) so a scenario is recognisable by its **shape** as well as its colour — the same glyph on its chip, its calibrate column header, and its config-membership icons. `filled` → a solid glyph (the selected scenario / the drawn line); omitted → an outline only (unselected). Wraps the SVG-only `ShapeGlyph` primitive in an inline `<svg>` (with `overflow: visible` so a full-diameter hollow stroke never clips) so it drops into a text row exactly like `ScenarioDot`. Props: `color`, `shape`, `filled?`, `size?` (default 10), plus pass-through span attrs (`title` for hover). Data-only, no curried variant.

### Changed

- **`ShapeGlyph` — new built-in shapes + a `hollow` mode.** Added `diamond`, `square`, and `pentagon` to the built-in `Shape` union (centered in the 16×16 viewBox alongside `chevron`/`chevron-down`/`pin`). Added a `hollow?: boolean` prop that renders any shape — **including `circle`, which previously could not** — as an outline: no fill, the descriptor colour becomes a min-weight stroke. Strictly additive; existing filled call-sites (`PinMarkers`, `GhostPin`, chart markers) are unchanged.

## 0.101.0

### Added

- **`ServiceHealthDot`** — Composite (Depth 2). 6px dot + name label for app-shell navbar liveness clusters. Alive: success color, opacity decays `max(0.15, 1 − (ageMs/staleThresholdMs) × 0.85)` toward the staleness horizon. Dead (`ageMs` null/undefined or ≥ threshold): danger color at full opacity with a 1s pulse animation. Hover reveals a popover with service name, age label, a `HeartbeatSparkline` (`state="connected"|"error"`), and a `Xs ago / now` footer. No internal clock — pure render of caller-supplied `ageMs` + `samples`; the 1 Hz tick and history accumulation live in the caller. No curried variant (all props are data). Key props: `name`, `ageMs`, `staleThresholdMs` (default 15 000), `samples`. Ports the hand-rolled `ServiceDot` from rhinotools/AppNav.tsx with inline hex colors swapped to `--sui-success` / `--sui-danger` / `--sui-text-muted` tokens.

- **`CensusView`** — Composite (Depth 3). Bucketed census composition: tables grouped by size/access bucket, each rendered as a compact sticky-header `BaseTable`. Click-to-select opens a sticky `InfoPanel` detail rail with row counts (`NumberWithUnits`), field-type chips (`CountChip`), schema list, and an optional `actions` slot. Quick-filter (`QuickFilter`) narrows all buckets simultaneously. Gap column uses `GapCell`. Status badges mapped from `NormStatus` → `StatusBadge` variant. Exports: `CensusView`, `CensusTable`, `CensusColumn`, `NormStatus`, `CensusBucketId`, `CensusViewProps`, `CENSUS_BUCKETS`, `bucketOf`.

- **`GapCell` / `gapSeverity`** — Remaining-work table cell for census/migration gap columns: bold count + percentage + a 40×4 completion bar, colored by severity ramp (0%→success, ≤50%→warning, >50%→danger). Blank when uncounted. Pure `gapSeverity()` function exported for tests/reuse.

### Changed

- **Docs/showcase coverage** — Added `TrendSparkline` showcase (up/down/flat fixtures, `yDomain` shared-scale example, live-appending signal demo) and registered it in the dev gallery. Added `COMPONENTS.md` entries for `RingChart`, `WorkerCard`, and `TrendSparkline` with APIs sourced directly from component source files.

## 0.100.0

### Added

- **`AssigneeIcon` (`title` data prop)** — hover text carrying the FULL name (or a richer status line) behind the ambient initials; falls back to `initials` when omitted (previous behavior). Also feeds the `aria-label`. Initials are for the ambient display; `title` is for recovery — pass the full display name wherever a roster uses `deriveInitials`. Flows through `ActionListAssignee` (alias of `AssigneeIconProps`) with no ActionList change.

## 0.99.0

### Added

- **`AssigneeIcon` (`size` Override + `createAssigneeIcon`)** — the outline person/AI glyph gains its first presentational knob: `size` (glyph height in px; width keeps the 25:23 box, and the SVG viewBox scales stroke + initials with it). Per the currying rule it is an Override — freeze it with `createAssigneeIcon({ size })` (new factory, with `AssigneeIconOverrides`/`AssigneeIconDataProps` split); the bare `AssigneeIcon` export is unchanged: zero-config, 23px row default, data props only (`initials`/`kind`/`active`). Motivating caller: dside's navbar presence cluster, which needs the same glyphs as its ActionList rows, just bigger.
- **`composeTagPairs(tags, cfg)`** — pure, reusable helper in the Badge family (`src/components/Badge/tagPairs.ts`, exported from the family index and root barrel). Turns a flat list of `SourceTag` (`{ dim, value }`) into presentation-ready `ComposedTag`s for TagPill / ActionList tags. A pair rule (`{ parent, child }`) whose **both** dims are present collapses those two tags into ONE split lozenge of the two VALUES — the dim names drop out of sight but survive in the `title` for hover recovery (`customer:stax` + `project:jtf` → key `stax`, value `jtf`, title `customer: stax · project: jtf`, `sources` = `[parent, child]`). A dim present **without** its partner is not abbreviated and falls through to the labeled form (`key = dim`, `value = value`, title `dim: value`). Deterministic: pairs emit first in rule order, then the remaining labeled tags in input order — or by `cfg.order` (unknown dims after, stable) when given. Each source tag is consumed at most once; a duplicated dim pairs on its first occurrence and extras stay labeled. Pure, no DOM; empty inputs return `[]`.

## 0.97.1

### Fixed

- **`<Chart>` — drag that leaves the plot** — a click-drag range selection now (1) still ends and **commits** when the mouse button is released **outside** the chart, and (2) reads a drag past an edge as "dragged to the end of the chart" instead of freezing the selection at the last in-bounds pixel. The `<svg>` takes **pointer capture** on `pointerdown`, so `pointermove`/`pointerup` keep firing after the pointer leaves its bounds; `pointerleave` no longer cancels an in-progress drag while capture is held; and drag extension maps the pointer through a plot-**clamped** x (the crosshair keeps the nullable mapping, so hover still hides off-plot). All capture calls are optional-chained (jsdom implements none). Affects any chart composing `<DragRangeSelect>` / `<CommitOnReleaseDragRangeSelect>`.

## 0.97.0

### Added

- **Cashflow / money primitives** — new `ScenarioDot` badge, `ResponsiveMoney`, and an internal `money` formatting helper, plus refinements to `CashflowScrubChart`, `ScrubChart`, and `SplitQueueList` (decoupled balance line, scenario dots, responsive money rendering). Bundled into this release.
- **`EditableTitle` / `ActionListItem` / `ActionList` — `editTrigger: "clickSelected"`** (third mode; still strictly non-breaking). The file-list rename idiom: a click on the title opens the inline editor **only when the row is already selected** — the first click on an unselected row falls through to row selection, and a second click on the now-selected title edits. Modifier clicks (shift/ctrl/meta/alt) never edit (they stay selection gestures), and `stopPropagation` keeps the already-selected row from re-toggling. `ActionListItem` feeds the row's selection state to `EditableTitle` via the new `rowSelected?: boolean` prop; `ActionList` already threads `selected`, so consumers only opt in by passing `editTrigger="clickSelected"`. `"singleClick"` (default) and `"doubleClick"` are unchanged.

## 0.96.0

### Added

- **`ActionList` / `ActionListItem` / `EditableTitle`** — two opt-in, strictly non-breaking row affordances (consumers that pass neither prop see byte-identical behavior):
  - **`editTrigger?: "singleClick" | "doubleClick"`** (default `"singleClick"`, today's behavior), threaded `ActionList → ActionListItem → EditableTitle` (new exported type `EditTrigger`). In `"doubleClick"` mode the title renders as a non-`<button>` element (`<span role="button">`) so a **single click falls through to row selection** while a **double click opens the inline editor**; Enter/Space keep the editor keyboard-reachable, and the hover dotted-underline affordance plus Enter/blur-commit / Escape-cancel lifecycle are unchanged. In the default mode the title stays a `<button>` and a single click edits, exactly as before.
  - **`onOpen?: (id: string) => void`** on `ActionList` (`onOpen?: () => void` on `ActionListItem`). When provided, each row renders a small magnifying-glass icon button (inline SVG riding `currentColor`, matching the `StarToggle` icon idiom) in the meta cluster just left of the dismiss cap; clicking it calls `onOpen(id)` and never toggles row selection or opens the editor (`stopPropagation` + it is a `<button>`, already excluded from the row click target). It reveals on row hover via opacity only, honoring the geometry-stable hover invariant. Absent → no button renders.

## 0.94.2

### Fixed

- **`SplitQueueList` (`focusedKey`)** — selecting a row while no explicit `focusedKey` is supplied no longer paints the head of the list as focused. The `focusedKey` memo fell back to `keys[0]`, so a consumer that drives focus for only part of its state (e.g. a `null` focus when a committed item is selected) saw the top "to-configure" row light up as if selected. The focus fill is now strictly the explicit `focusedKey` (`null` when omitted); the head-of-list fallback is retained purely for the keyboard roving-tabindex tab stop, so ARIA/keyboard behavior is unchanged.

## 0.94.0

### Added

- **`deriveInitials(names)`** — pure, reusable helper in the ParticipantAvatar family (`src/components/ParticipantAvatar/initials.ts`, exported from the family index and root barrel). Returns a `Map<name, initials>` that disambiguates a roster instead of collapsing it to identical letters. Default is the first letter of the first word; a colliding name uses **as many letters as necessary** — the shallowest ladder rung (first initial → **word initials** → **first-word letters**) whose value stays globally unique (`Peter Stradinger` + `Peter Falk` → `PS` + `PF`; `Peter Falk` + `Paula Falk` → `Pe` + `Pa`). A name is never dragged deeper just because a neighbour must — in {Peter Stradinger, Peter Falk, Paula Falk, Peter Strong}, Peter Falk keeps its unique `PF` while Paula drops to `Pa`, and Falk is not merged into the Stradinger/Strong pair. Capped at 2 chars (AssigneeIcon's fit): names indistinguishable within the cap (`Peter Stradinger` + `Peter Strong`) share their longest common initials (`Pe`) and rely on the caller's `title`/tooltip for the full name. Deterministic and order-independent (a function of the name set); unicode-aware; identical full names get identical initials. Feed its values into `AssigneeIcon` / `ParticipantAvatar` `initials`.

## 0.93.0

### Added

- **`ActionList`** — selection-event metadata + range-select mode, closing two more gaps dside hit:
  - **`onSelectionChange` gains an optional second argument**, `meta?: ActionListSelectionMeta` (`{ kind: "toggle" | "range" | "clear" | "apply"; clickedId?: string; shiftKey?: boolean }`). It describes the gesture that drove the change — `clickedId` is the row the user interacted with (toggle/range) and `shiftKey` reflects whether Shift was held — so a consumer can, e.g., keep a vim `j`/`k` cursor in sync with mouse clicks. `toggle`/`range`/`clear`/`apply` all carry meta; a prune (a selected row leaving `items`) emits none. **Existing single-arg consumers are untouched** — the extra argument is simply ignored.
  - **`rangeSelectMode?: "extend" | "replace"`** (default `"extend"`, today's anchor-state-across-span merge). `"replace"` makes a shift-click produce exactly the `[anchor..clicked]` span, discarding any selection outside it (classic file-list semantics; dside's original behavior). Works in both controlled and uncontrolled modes. The fold logic lives in a pure, unit-tested `foldRange` helper alongside `idRange`.

  All additions are backward compatible.

## 0.90.0

### Added

- **`DagChart` (`gap`)** — new optional `gap?: [xGap, yGap]` prop controlling the spacing budgeted around each node, in screen axes (same orientation as `nodeSize`'s `[width, height]`). In a horizontal-flow DAG the inter-column corridor is `xGap`, so raise it when edges carry labels wide enough to collide with the node boxes (the corridor was previously pinned to the internal `[40, 40]` default and not configurable). Threaded through `computeLayout` and the fallback grid layout, and swapped into d3-dag's internal `[within-layer, between-layer]` axes exactly like `nodeSize`. Defaults to `[40, 40]` — no change for existing consumers.

## 0.89.1

### Changed

- **`Chart` (`YAxis`)** — the y-axis title now tracks the tick labels instead of sitting at a fixed 28px offset. It measures the widest tick label's rendered width via SVG glyph metrics (`getComputedTextLength`) and places the rotated title just past it (`label-x + max-label-width + gap`), so wide labels no longer overlap the title and narrow labels no longer leave a gaping margin. Falls back to a character-count estimate when DOM text metrics are unavailable (SSR / jsdom).

## 0.89.0

### Added

- **`ActionList`** — closes the gaps found when dside adopted the list:
  - **Controlled selection.** New `selectedIds?: string[]` makes selection fully controlled — the list ignores its internal state, renders exactly the passed ids as selected, and never mutates on its own; every interaction (toggle, shift-range, Escape, apply) is emitted as an intent via `onSelectionChange` for the consumer to honour. Uncontrolled mode (omit `selectedIds`) is unchanged.
  - **Shift-click range select.** Shift-clicking a row applies the anchor row's (last plain-clicked) current selected state across the whole contiguous span between anchor and click — select the anchor then shift-click to select the span, deselect it to deselect the span; the anchor stays put so a further shift-click re-ranges. Restores the range-select dside lost when it moved off its hand-rolled list. Range math lives in a pure, unit-tested `idRange` helper.
  - **`clearSelectionOnApply?: boolean`** (default `true`, today's behavior). Set `false` to keep the selection after an action fires — for in-place batch actions like claim/release.
  - **Multi-assignee.** `ActionListItemData` gains `assignees?: ActionListAssignee[]`, rendered as a tight roster of glyphs; the singular `assignee?` still works and plural wins when both are given.
  - **`onTagClick?: (item, tag) => void`.** When provided, tag pills become buttons — clicks fire the callback and never toggle row selection (`stopPropagation`), with a colour-only (geometry-stable) hover brighten. Without it, tags stay inert exactly as before.

  `ActionListItem` gains `assignees?` / `onTagClick?`, and its `onSelect` now receives the originating `MouseEvent` (for `shiftKey`). All additions are backward compatible.

## 0.88.0

### Added

- **`ActionList`** — multi-select. Passing `actions: ActionListAction[]` (`{ hotkey, label, onApply(selectedIds) }`) turns each row's non-interactive area into a click-to-toggle selection target and reveals an actions bar while the selection is non-empty. Clicks on a row's inner controls (title editor, status chip, dismiss ×) never toggle, so selection doesn't fight inline editing or drag-to-reorder. Selected rows light a persistent accent border + subtle accent wash (colour-only — geometry-stable, like hover). Each action renders as a reused `HotkeyButton` (the `[c]laim` affordance); pressing the bracketed hotkey or clicking the button applies it to the selected ids and then clears the selection. Escape clears the selection (unless an inline editor is focused). Selection is uncontrolled and observed via `onSelectionChange`. `ActionListItem` gains `selected?` / `onSelect?`; `HotkeyButton` now exports `isEditableTarget`.

## 0.87.0

### Added

- **`ActionList`** (Depth 3) — drop-in, data-driven list of editable action rows, graduated from the list-item workshop bench. Curried via `createActionList` with a single Override (`statusTones`, default `{ DONE: "dim", DOING: "highlight" }`, neutral fallback); the exported `ActionList` variant takes only data + callbacks: `items` (`{ id, name, status?, assignee?, tags? }`), `statusOptions`, `onSort`, `onDelete`, `onRename`, `onStatusChange`. Tone = whole-row opacity (dim 25%, neutral 50%, highlight 100%) over an all-accent foreground.
- **`ActionListItem`** (Depth 2) — the row composite: status chip, editable title, assignee icon, tag pills, and a hover-revealed semi-circular dismiss cap flush with the row edge. Hover never shifts geometry (opacity-only reveals over a transparent border).
- **`StatusChip`** (Depth 1, Badge family) — fixed-width editable status chip (width = longest option in ch, text centered): click the text to edit inline, click the hover-revealed caret to pick from `options`; Escape cancels without committing. The editable sibling of `StatusBadge`.
- **`TagPill`** (Depth 1, Badge family) — pill tag; `label` containing `:` (or the explicit `{ key, value }` form) renders a split lozenge with a bold namespace segment; `active` adds the accent fill. The free-text sibling of `StatusBadge`/`CountChip`.
- **`AssigneeIcon`** (Depth 1, ParticipantAvatar family) — person-silhouette / antennaed-robot-head outline glyph holding up to 2 centered initials, `currentColor`-driven; the outline sibling of `ParticipantAvatar`.
- **`EditableTitle`** (Depth 1) — hover-underlined click-to-edit text whose inline input is fitted to the rendered text via a hidden-replica grid; Enter/blur commits, Escape cancels.

### Changed

- **`SortableList`** — new optional `rowChrome?: "surface" | "bare"` (default `"surface"`, unchanged) and `gap?: number` (default `8`). `"bare"` strips the row wrapper's Surface chrome and hides the grip until row hover, for self-styled row content like `ActionListItem`.

## 0.86.0

### Added

- **CashflowScrubChart** — `CashflowChartMarker` gains `variant?: "flag" | "rule"` and `label?: string`. The default `"flag"` is the existing clickable instance marker (flag + dashed drop-rule + dot). The new `"rule"` renders a non-interactive full-height dotted reference rule with its label always visible at the plot top — for marking a date like "Today" rather than a selectable instance. No change for existing callers.

## 0.85.3

### Fixed

- **CashflowScrubChart** — the per-instance SVG `clipPath` id is now generated with Solid's `createUniqueId` (the mechanism **Chart** already uses) instead of `Math.random`, making it deterministic across server/client renders (no hydration-mismatch risk). No visual change.

### Internal

- **Shared chart helpers** — duplicated chart arithmetic consolidated into `src/internal/` (not re-exported from the public barrel; `dist/index.d.ts` byte-identical):
  - `internal/geometry/insetSpan` — the 1D "inset a total extent by leading/trailing amounts" plot-region identity previously recomputed by hand in **Chart** (`innerWidth`/`innerHeight`), **ScrubChart** (both plot-span triples), and **CashflowChart** (all `PAD` edge arithmetic, now routed through two span accessors).
  - `internal/format/number` — `formatGroupedNumber` + `formatCompactNumber` ("3.4k" / "1.2M"), the en-US grouping policy that appeared verbatim five times across the **ScrubChart** / **CashflowScrubChart** helpers (`defaultFormatY`, `fmtDollars`, `fmtAxisDollars`). Near-miss formatters with observably different output (**ThroughputChart**, **CompletionTimeline**, **CashflowChart**'s `formatDollars`) were deliberately left untouched — unifying them would be a visual change; they're catalogued in the module header.
- **Oversized-module splits** — no import-specifier, API, or behavior change; `src` now has no file over the repo's ~500-line guideline:
  - `internal/animation/trajectories.ts` (883 lines) → a `trajectories/` directory of 8 concern-sized modules (primitives, timing, math, slurp morph, layout snapshot, per-card builders, top-level builders, barrel).
  - `SwimlaneChart/geometry.ts` (643) → a `geometry/` directory with one module per `compute*` function (edge views, side badges, port assignments, boundary badges, view bounds) plus shared input types.
  - `SplitQueueList/flight.ts` (690) → a 229-line reactive controller plus `play.ts` (the forward/reverse flight orchestrators), `flip.ts` (FLIP snapshot), and `arrival.ts` (arrival bg-fade), split along the file's existing reactive-shell vs imperative-engine seam; the controller keeps sole ownership of the shared scroll lock (flights write it only through an injected setter).

## 0.85.2

### Internal

- **Test coverage** — no component API or runtime behavior change; a sweep adding tests to previously-untested components (149 new tests across the 0.85.x line; suite now 1351). Newly covered: **Modal**, **Select**, **TagInput**, **DateRangePicker** (+ its `calendarUtils` TZ-aware date math), **MultiSelectFilter**, **Heatmap**/**HeatmapMulti**, **WeekCalendar** (+ `parseWeekCalendarTime`), **Treemap**, **ProductGrid** (+ `isSolutionSatisfied` and the solution→need cross-highlighting), **ConversationTree** (grouping/threading/dividers), **HeatStream**, and **SidebarSelector** (+ `EpisodeCard`/`EpisodeSelection`). Also added a unit test for the shared `clamp` helper.

## 0.85.1

### Changed

- **Toolchain / dependencies** — no component API or runtime behavior change. Upgraded the build/test toolchain and bumped dependencies:
  - **TypeScript 5.9 → 6.0.** The config was already modern (`target`/`module` ESNext, `moduleResolution` bundler, `strict`), so only two `tsconfig.json` adjustments were needed: dropped the deprecated `baseUrl` (the unused `~/*` alias still resolves via `paths` under bundler resolution), and added `"types": ["node"]` since 6.0 changed the `types` default from "all `@types/*`" to none. Emitted declarations are byte-identical to the 5.9 output (535 `.d.ts` files).
  - **vite-plugin-dts 4 → 5**, **katex 0.16 → 0.17**, **@types/node 25 → 26**, plus minor bumps (`solid-js` 1.9.14, `vite` 6.4.3, `vitest` 4.1.9, `@kobalte/core` 0.13.12, `@tanstack/solid-virtual` 3.13.32, `d3-dag` 1.2.1, `vite-plugin-solid` 2.11.12). `jsdom` is intentionally held at 26 — 27 ships an ESM-only CSS engine that breaks vitest's forks pool.
  - **`katex` is now declared only as a direct `dependency`**, no longer duplicated in `peerDependencies` (it was in both). No action needed by consumers — it remains bundled as before.

### Internal

- **`clamp` helper** consolidated into `src/internal/math/clamp.ts` — replaced two identical local definitions and several inline `Math.max(min, Math.min(max, x))` sites across Dropdown, ScrubChart, SlotFillBar, SplitQueueList, Alarm, BatchBar, and Sidebar. No behavior change.
- **Test coverage** — added tests for two previously-untested interactive primitives: **Modal** (portal render/teardown, Escape/backdrop/close-button dismissal, body-scroll lock, size/variant classes, `createModal` curry) and **Select** (single/multi value rendering, placeholder, clear button, reactive updates).

## 0.85.0

### Changed

- **SplitQueueList** — the animated queue now **fills its parent's height when `height` is omitted**, instead of collapsing to a hardcoded 420px. The root renders at `height: 100%` and self-measures its parent-allotted box (reusing the existing `rootEl` `ResizeObserver` — no new observer), feeding that measured height into the pane layout so the panel stretches to the bottom of a flex / `height:100%` container and re-flows on resize. Passing an explicit `height` keeps the prior fixed-px behavior unchanged; 420 is now only the pre-measure / unmeasurable floor (e.g. jsdom, which reports 0 from `getBoundingClientRect`). Consumers that dropped the panel into a sized parent and relied on the 420 fallback should either pass an explicit `height` or ensure the parent is height-constrained. (`StaticSplitLayout` already had this fill behavior.)

## 0.84.2

### Changed

- **CSS lint** — no runtime or visual change; takes `src` to zero Biome diagnostics (from 78 at the start of the 0.84.x cleanup). Resolved the remaining CSS warnings case-by-case:
  - **`noImportantStyles`** — removed five `!important` declarations that were provably unnecessary (the rule already won by source order): `Surface --active` background/border-color, `BatchBar` and reduced-motion `transition`, and `HeatStreamGrid --all-selected` colours. Kept six with scoped `biome-ignore` + rationale where genuinely load-bearing: `MathFormula` (overrides KaTeX's own `.katex` span colours and host table row styling), `SlotFillBar` (cancels a per-instance **inline** transition, which only `!important` can beat), and `Cell` (keeps rows transparent regardless of theme-level `tr` rules).
  - **`noDescendingSpecificity`** — reordered six rules render-neutrally so a base rule precedes its modifier(s) (`List`, `Heatmap`, `Table` ×2, `HeatStreamGrid`); documented four with `biome-ignore` where reordering would fragment an intentional grouping or a load-bearing cascade (`SplitQueueList`, `Section`, `Toast`, `MathFormula`).

## 0.84.1

### Changed

- **Tooling / types** — no component API or runtime behavior change. Burned down lint and typing debt surfaced by Biome:
  - Eliminated every `noExplicitAny` warning in `src` (22 → 0). The `Table` components and `StatsTable` now bound their row generic with `object` (new exported `TableRow` type) instead of `Record<string, any>` — this still admits interface-typed rows, which a `Record<string, unknown>` bound would reject for lacking an index signature. `DagChart`'s d3-dag layering cast is now `as unknown as Layering` (the library's own exported operator type) rather than `as any`; `TabbedSidePanel` dropped an unnecessary `as any` on `style`; and the drag-and-drop test helpers (`DnDHierarchySortBar`, `SortableList`, `MutableList`) build typed synthetic events via `Object.assign(new Event(…), …)`.
  - **`BaseTable`** sort comparator refactored into a typed `sortKey` helper — no `any`, no bare `<`/`>` on `unknown`. Ordering is preserved (strings via `localeCompare`, numbers/Dates/booleans numerically, nulls last) and is now covered by new tests exercising each branch plus the asc → desc → cleared click cycle. The sort path previously had no test coverage.
  - Applied safe Biome autofixes across `src` (string concatenation → template literals, bracket → dot member access) and fixed two nonstandard `linear-gradient` directions in `Layout/Sidebar.css`: the `--sidebar-handle-dir` custom property was a no-op (the gradient is symmetric about its midpoint, so `to left` and `to right` render an identical centered line) and is replaced by a plain `to right`.

## 0.84.0

### Added / Changed

- **Accessibility** — keyboard and ARIA support across ~50 components; the Biome `a11y` rule group is now enforced at **error** for `src` (the `dev/` gallery stays exempt), so regressions fail the lint gate. Highlights, all behavior-preserving unless noted:
  - **Keyboard activation** for clickable elements that were mouse-only: heat/treemap cells (`Treemap`, `Heatmap`, `HeatStream`, `HeatStack`, `HeatStreamGrid`), cards/rows (`Card/StatusCard`, `ProductGridCard`, `SprintSelector`, `MessageBubble`), chart controls (`Chart` pins/series, `CashflowScrubChart` markers, `AnimatedSwimlaneChart` cards, `DagChart` edge actions), and axis cells. Each adds `role="button"`, `tabindex`, and an `onKeyDown` (Enter/Space) that fires the exact same action as the click — gated on the relevant callback prop so non-interactive instances stay out of the tab order.
  - **New keyboard resize** (feature): `Layout/Sidebar` and `ResizableContainer` drag handles now implement the window-splitter/separator pattern — focusable, with `aria-valuenow/min/max` and arrow-key resize (Shift = larger step, Home/End to bounds), persisted like the pointer drag.
  - **Form labels** associated with their controls via `createUniqueId()` (`Inputs/NameInput`, `ThemedInput`, `ThemedTextarea`); a consumer-supplied `id` still wins.
  - **`TruthIndicator`** now renders a native `<button>` when interactive (was a `<span role="button">`), gaining native focus/activation; read-only stays a `<span role="img">`.
  - `type="button"` added to action buttons (`Modal`, `Tabs`, `Section`, `RecentStarred`, several `Table` buttons); decorative chart SVGs get `role="img"` + `aria-label` or `aria-hidden`; redundant roles removed. Legitimate ARIA composites (calendar `grid` pickers, segmented `radiogroup`, `listbox`/`menu`, decorative SVG chrome) are documented with scoped `biome-ignore` rationale rather than altered.

## 0.83.2

### Changed

- **Tooling / repo** — no component API or runtime behavior change. Adopted **Biome** as the lint/format/typecheck gate for the published library, tuned to existing conventions (`noNonNullAssertion` off; cosmetic rules as warnings; correctness rules as errors). Added `lint`, `lint:fix`, `lint:all`, `format`, `format:write`, `typecheck`, and `check` scripts. Applied a one-time safe baseline: `import type` conversions and unused import/variable removal across `src`, plus hand-fixed correctness items (`isNaN` → `Number.isNaN`, optional chaining, an O(n²) `reduce`-spread in `AreaFocusGrid`, JSX comma-operator removal in the `Chart` unknown-lane warnings, `forEach` side-effect callbacks wrapped in blocks, and dead duplicate CSS declarations in `Treemap`). The 117 pre-existing accessibility findings are baselined as warnings — a tracked backlog to burn down and promote back to `error`.
- **Test setup** — `test-setup.ts` installs a minimal functional canvas 2D context, removing the per-run "getContext not implemented" jsdom spam and letting `ScrubChart` exercise its real label-measurement path. All 1193 tests pass.

## 0.83.1

### Changed

- **`SwimlaneChart`** — internal refactor, no API change. All the chart's pure geometry (edge routing, side/boundary badges, per-edge ports, and the content-bounds/viewBox aggregation) moved out of the 1000-line component into a dedicated, independently-tested `geometry.ts`; each component memo is now a thin wrapper. Adds the component's first test coverage — headless characterization suites (node/edge geometry, column positioning, routing styles, collapse-into-summary badges) plus direct unit tests for the bounds math. Component 1013 → 649 lines; behavior is unchanged (edge-path geometry is byte-identical under snapshot).

## 0.83.0

### Added

- **`Dropdown`** — full listbox keyboard navigation and ARIA semantics (no API change). The trigger now exposes `aria-haspopup="listbox"` / `aria-expanded` / `aria-controls`; the menu is a `role="listbox"` of `role="option"` items with `aria-selected`. A **roving tabindex** keeps one tab stop; **Arrow Up/Down · Home/End** move focus, **Enter/Space** select, **Escape** closes and refocuses the trigger, and **Tab** leaves the widget. Opening focuses the selected option (or first); selecting or closing returns focus to the trigger. Rendering is unchanged.

## 0.82.1

### Changed

- **`Table` cell renderers** — internal refactor, no API change. The 880-line `CellRenderers.tsx` was split by concern into sibling modules (`cellStyle`, `textCells`, `numericCells`, `dateCells`, `statusCells`, `createCellRenderer`) re-exported through an unchanged barrel, so every import keeps working. Added direct smoke-test coverage for all cell renderers, the styling HOCs, and the column factory (previously untested).
- **`ExtractionBoard`** — internal refactor, no API change. The presentational card vocabulary (columns, cards, bars, badges) moved out of the 737-line component into a self-contained `cards.tsx`, leaving the orchestrator at 407 lines.

## 0.82.0

### Added

- **`StaticSplitLayout`** — the non-animated "two stacked labeled sections with a seam" layout is now its own public component, replacing the `static` flag on `SplitQueueList`. It renders a read-only TOP list of recent items over an arbitrary BOTTOM block you compose, sharing SplitQueueList's chrome but none of its queue/animation/selection/keyboard machinery. Clean, self-contained props (`items`, `renderItem`, `bottomContent`, `label`, `emptyLabel`, `capRows`, `rowHeight`, `height`, `class`) so the queue-only and static-only props can't be mixed — invalid combinations are unrepresentable.

  ```tsx
  <StaticSplitLayout items={recent()} renderItem={(r) => <Row {...r} />} bottomContent={<Picker />} />
  ```

### Deprecated

- **`SplitQueueList`** — the `static` prop (and its `topItems` / `renderTop` / `bottomContent` companions) is deprecated in favor of the standalone `StaticSplitLayout`. It still works — it maps the old prop names onto the new component and delegates — but will be removed in the next major.

## 0.81.1

### Fixed

- **`SplitQueueList`** — the resolve/unresolve collapse animation now deep-clones the collapsing row's content (`cloneNode`) instead of round-tripping it through `innerHTML`, so nodes are copied verbatim (no re-parse, no injection surface) and richer `renderItem` output survives the animation intact. Separately, a row's `min-height` now uses the component's *measured* row height rather than the raw `rowHeight` prop, keeping each row's reserved slot consistent with the pane sizing (the two could previously disagree when the measured height differed from the prop).

## 0.81.0

### Added

- **`SplitQueueList`** — full keyboard operation and screen-reader semantics, with no API changes (existing consumers get this for free). Each pane is now a `role="listbox"` of `role="option"` rows with `aria-selected` reflecting `selectedKey`; a **roving tabindex** keeps exactly one tab stop at a time, **Enter/Space** select the focused row (mirroring a click), and **Arrow Up/Down · Home/End** move focus across both panes as one top-to-bottom sequence. A visually-hidden `aria-live` region announces the resolved/unresolved counts as the queue changes, and rows show a `:focus-visible` ring.

### Changed

- **`SplitQueueList`** — internal refactor, no behavior change. The ~1.2k-line component was split by concern into `flight.ts` (the resolve/unresolve animation engine), `animation.ts` (pure helpers), `keyboard.ts` (roving-tabindex state machine), `types.ts`, and a dedicated `StaticSplitLayout` component (down to a 316-line reactive shell). Forward/reverse flights now share deduped helpers, and `static` mode no longer spins up the FLIP/animation machinery it never used.

## 0.80.2

### Fixed

- **`Checkbox`** — completes the 0.80.1 fix: a label-less checkbox is *actually* clickable now. Overlaying the input with `inset:0` was not enough — the painted `.sui-checkbox__box` span is itself positioned (`position:relative`, for its `::after` checkmark) and follows the input in the DOM, so it painted on top and swallowed the click (`elementFromPoint` at the control center returned the box, not the input). The input now has `z-index:1` to sit above the box. Verified end-to-end with a real browser click toggling a table row-select checkbox.

## 0.80.1

### Fixed

- **`Checkbox`** — a checkbox with no `label` is clickable again. The hidden native input was `width:0;height:0`, leaving no hit target when there was no associated `<label>` to click (e.g. table row-select checkboxes), so toggling silently did nothing. The input now overlays its control (`inset:0; opacity:0; cursor:pointer`), restoring clicks with or without a label.

## 0.80.0

### Added

- **`Icon`** — added a `download` glyph.

## 0.79.2

### Fixed

- **`TitledTimeRangeHeader`** — fix the 0.79.1 type regression: widening `title` to `string | JSX.Element` collided with the DOM `title` attribute (typed `string`) inherited via `HTMLAttributes`, breaking `tsc`. The props now `Omit` the DOM `title`, so the rich-heading prop typechecks cleanly.

## 0.79.1

### Changed

- **`TitledTimeRangeHeader`** — `title` now accepts `JSX.Element` as well as `string`, so callers can render a rich heading (e.g. an icon beside the name) instead of plain text. Backward-compatible: existing string callers are unaffected.

  ```tsx
  <TitledTimeRangeHeader title={<VesselName type={t} name={n} />} start={s} end={e} />
  ```

- **`ProgressCard`** — recomposed from `Surface` + `Text` primitives instead of a hand-rolled card; same public API.

## 0.79.0

### Added

- **`SortableList`** — a generic vertical drag-to-reorder list of full-width rows, the reusable equivalent of dside's todo reorder. Data/callback-only API (`items` / `getId` / `onReorder` / `renderItem`, optional `label`); each row gets a drag grip and, while dragging, an explicit **placeholder gap** opens in the slot where the row will land (sized to the dragged row) and the list reflows live to preview the result — committing on drop. No curried variant (data-only).

  ```tsx
  <SortableList items={rows()} getId={(r) => r.id} onReorder={setOrder} renderItem={(r) => <Row {...r} />} />
  ```

- **`MutableList`** — `SortableList` specialized into editable cards: each card has an inline-editable name (click → input; Enter/blur commits `onRename`, Escape reverts) and a delete button revealed on hover at the right (`onDelete`). Data/callback-only (`items` / `getId` / `getName` / `onReorder` / `onRename` / `onDelete`, optional `renderDetail`). Delete fires directly — the consumer owns any confirmation.

- **`createDnDReorder`** (in `hooks`) — the headless engine behind the reorder components: native HTML5 DnD with the placeholder-drop-target pattern (dragged item spliced out and re-inserted at the live `insertPos`, container-level geometry hit-testing so cursor dead zones still track, and the SolidJS dragstart-defer handled). Axis-generic (`"x"` / `"y"`); reusable for building custom reorder UIs.

- **`DefaultButton`** — curried `variant: "default"` button, completing the curried Button set so call sites never need the bare `Button`.

### Changed

- **Layout gap scale trimmed to `"xs" | "sm"`** (BREAKING). `Stack` / `Row` / `ProportionalStack` (and `Sidebar` / `OverflowNav`) no longer accept `md` / `lg` / `xl` gaps — nothing in shipped UIs needed 16/24/32px gaps. Removed the dead variants `SpacedStack`, `SectionStack`, `SpacedClusterRow`. `FillColumn` / `PaneRow` (added in 0.78.5 at `md`) and `ProportionalStack`'s default now use `sm`. Consumers passing `gap="md|lg|xl"` must move to `sm`/`xs` or a local explicit style.
- **`DnDHierarchySortBar`** — rebuilt on `createDnDReorder`; the pill reorder now opens a placeholder gap that tracks the pointer across the whole row (replacing the old insert-and-shift-on-drop). Same public contract.

### Removed

- **`Surface` padding/radius trimmed** (BREAKING). `padding` is now `"none" | "sm" | "md"` (removed unused `xs` and `lg`); `radius` is now `"none" | "sm" | "md"` (removed unused `lg`). The unconsumed `paddingTop` prop and the `PanelSurface` variant are gone. `md` is retained (it is the default and the status surfaces' padding/radius).

## 0.78.5

### Added

- **`FillColumn` / `PaneRow` / `ScrollColumn`** — baked page-skeleton layout components so consumer apps stop hand-rolling `createStack`/`createRow` with `gap`/`fill`/`style` at call sites. `FillColumn` is the outermost route-body column — it **grows** to fill the remaining height of a flex-column parent (`flex:1; min-height:0`) rather than claiming `height:100%`, so it coexists correctly with a fixed header sibling (e.g. a page title) and still forwards a concrete height to a `fill` table/scroll child. `PaneRow` is a full-height two-pane row (`fill` + `flex:1; min-height:0`) for a sidebar+main split where each pane owns its own scroll. `ScrollColumn` is a flex column that scrolls its own overflow (`flex:1; min-width:0; overflow:auto`) — the main/detail pane beside a `Sidebar`.
- **`Sidebar`** — a fixed-width side column that is **drag-resizable**, with the chosen width **persisted in `localStorage`** keyed by `id` (per-machine, so different screens keep their own preference; restored on the client, SSR renders the canonical default). Drag the inner edge to resize (clamped 200–720px, default 300px); double-click the handle to reset. `handle="right"` (default) for a left-docked sidebar, `handle="left"` for a right-docked one. Bakes the width/`flex-shrink`/internal-scroll plumbing so call sites pass only `id`, optional `handle`/`gap`, and children:

  ```tsx
  <PaneRow>
    <Sidebar id="triage-calls" handle="right">…list…</Sidebar>
    <ScrollColumn>…detail…</ScrollColumn>
  </PaneRow>
  ```

## 0.78.4

### Fixed

- **`SplitQueueList`** — the static bottom panel now scrolls instead of clipping its overflow. The panel carried both `.sui-sql__static-bottom` and `.sui-sql__list--bottom`; at equal specificity (0,1,0) the later generic `.sui-sql__list--bottom { flex: 0 0 auto }` won, sizing the panel to its content so `overflow:auto` never engaged and content was cut off by the root `overflow:hidden`. The static-bottom rule is now scoped to `.sui-sql--static .sui-sql__static-bottom` (0,2,0) so it wins the cascade.

## 0.78.3

### Added

- **`HotkeyButton` / `createHotkeyButton`** — a button that renders its label with the hotkey character emphasized (e.g. "Done" with the **D** bold + underlined) and, when armed, fires `onTrigger` on a window `keydown` (guarded against modifier keys and focused inputs). Label/key/trailing content render tight on one line so the JSX compiler can't inject whitespace nodes (no "D one" gap).

## 0.78.1

### Added

- **`Surface`** — new `xs` (4px) padding token and a directional `paddingTop` override (`"none" | "xs" | "sm" | "md" | "lg"`). `paddingTop` is declared after the uniform padding rules so it wins, letting a surface keep its side/bottom padding while pulling a heading flush near the top for a terser layout (e.g. `createSurface({ padding: "lg", paddingTop: "xs" })`).

### Changed

- **`ThemedTextarea`** — dropped the fixed `min-height: 100px`; height now follows the `rows` attribute / content, so a textarea starts terse (single line with `rows={1}`, growing as needed) instead of always reserving ~4 lines. Consumers wanting a taller default set `rows` or a `min-height`.

## 0.78.0

### Added

- **`TimelineBar` gains `highlightedState`** — a group-highlight affordance. Unlike `selectedId`/`hoveredId` (single-bar), `highlightedState?: string | null` flags **every** bar whose `state` equals the value with `data-highlighted="true"`, so a legend hover or `onBarHover` reading `bar.state` can light up *all* segments of a given status at once (e.g. every `WARNING` bar across multiple lanes). Default `null` (nothing highlighted). Styling is left to the consumer via the data attribute; the chart stylesheet ships a reference treatment (`[data-highlighted="true"]` → brighter stroke + accent glow). The DotChart showcase wires a hoverable OK/WARNING/ALARM legend to demonstrate it.

## 0.76.1

### Added

- **`HeatStream`** — two new cell statuses, `empty` and `info`. `empty` renders a fully transparent cell (for grid positions that should read as blank rather than "missing"); `info` renders the informational blue (`--status-info`, default `#3b82f6`), complementing the existing `missing` red so a grid can show a neutral/positive baseline with red call-outs. Cell gap is now configurable via the `--jtf-hs-gap` custom property (default `1px`), and preview-row labels are wider to fit longer captions.

## 0.76.0

### Added

- **`SplitQueueList`** — a linked two-list "processing queue" in one fixed-height column: the **top** holds *resolved* (done) items, the **bottom** holds *unresolved* (to-process). Resolving moves a card up across the seam so recent work stays adjacent to what's next. Generic over the item type `T`; the consumer owns the data and the card content (`renderItem`), SUI owns the layout + animation. **It is fully controlled and driven by array mutation — there is no `resolve()` method:** moving a key `unresolved → resolved` (append) plays the forward animation, and `resolved → unresolved` (prepend) plays the mirrored reverse. The top pane is content-driven, measured in JS via `ResizeObserver` (pure CSS can't express it): `topFloorRows` (default **0**) collapses it to a header-only strip at 0 resolved and grows one row per card; `topCapRows` (default **3**) caps growth and then **scrolls** with the newest row flush at the seam; the bottom pane takes the remainder and absorbs slack when short. The resolve/unresolve motion is a height-collapse on the exiting side mirrored by a pane-grow (or capped scroll) on the entering side, with the panes always summing to the total height so the seam glides with no gap; the arriving card's background **fades in** on landing. **Selection is controlled and the detail panel is consumer-composed** — `onSelect(key)` fires on any row click (clicking no longer resolves), `selectedKey` rings the matching row in either panel, and `focusedKey`/`onFocusChange` drive the orange "current" highlight (the two compose). `topOnly` renders just the resolved panel. Honors `prefers-reduced-motion`. Key props: `resolved: T[]`, `unresolved: T[]`, `renderItem`, `keyOf`, `focusedKey?`, `onFocusChange?`, `selectedKey?`, `onSelect?`, `resolvedLabel`, `unresolvedLabel`, `allClearLabel?`, `topCapRows=3`, `topFloorRows=0`, `rowHeight=40` (initial estimate; measured), `height=420`, `animationMs=800`, `topOnly=false`. See `src/components/SplitQueueList/README.md` for the full usage guide. (`onResolve` from earlier drafts is deprecated/unused — resolve is array-driven.)

## 0.70.0

### Changed

- **`BatchBar` is now self-estimating — everything smart lives in SUI.** New declarative API: pass `batches: { rows: number; state: "pending" | "running" | "done" }[]` (`BatchSpec[]` — discrete states, **no fractions**) + `totalRows` + `committedRows`. BatchBar observes the batch lifecycle, measures each batch's wall-clock duration on `running → done`, folds the real `(rows, durationMs)` sample into an internal online linear regression (`T̂(rows) = base + perRow·rows`, seeded with a low-weight prior so batch #1 isn't garbage and the denominator is never singular), and eases each running batch's fill on an internal `requestAnimationFrame` loop — **race** (near-linear to ~90% at the estimate) → **creep** (decelerating, asymptotes below 1) → **snap** (a real `done` event tweens to 1.0 over ~180ms). The curve never self-reaches 1.0, so a real completion always finishes the bar. The fill renders via `scaleX` (compositor-only); the rAF loop starts on demand and stops itself when nothing is animating. All easing constants (`P_KNEE = 0.90`, `SNAP_MS`, the prior, τ) are encapsulated, not configurable. New `useBatchProgress()` returns a shared `ProgressController` so many bars can learn into one model (the whole board). New estimator/engine logic lives in `src/internal/progress/` with an injectable clock for deterministic tests.
- **`ExtractionBoard` adopts the declarative bar.** The board creates one shared progress engine per instance and hands every Doing bar (multi-batch and single-fill) the same learned model. `BoardTable.transferredRows` is now **committed rows only** (jumps on completion, not interpolated). Small (single-fill) tables drive one synthetic whole-table batch off `status` doing → done.

### Breaking

- `BoardTable.batches` changed from `{ total: number; done: number; inFlight: number[] }` (app-computed in-flight **fractions**) to `TableBatch[]` = `{ rows: number; state: "pending" | "running" | "done" }[]` (declarative, no fractions). The board now derives all fractions/estimates/durations/interpolation internally. **Migration:** emit `batches: { rows, state }[]`, set `transferredRows` to committed rows only, and delete any app-side `inFlight`/`interpolatedRows` computation. The legacy numeric `BatchBar` API (`donePct` / `inFlightPct` / `batches: number[]`) is kept (deprecated) for backward compatibility.

## 0.69.0

### Changed

- **Reconciled the divergent `feat/batch-bar` line into `main`.** The two lines had forked with parallel component sets — `main` carried `CurrencyInput` (0.68.0), `ExtractionBoard`, `ScrollRegion`; `feat/batch-bar` carried `BulkActionBar`, `FormComposite`, `MonthOfYearPicker`, `RangeAmountGroup`, `TrendSparkline` (+ `trendOf`), and `BaselineDot`, plus the `CashflowScrubChart` `scrub` prop and the `AppShell` `fixed` prop. This release **unifies both sets** so consumers no longer have to choose a line. No component or API was dropped: `CashflowScrubChart` keeps `scrub`, `AppShell` keeps `fixed`, and all the batch-bar components are exported alongside the main-line additions. Merge was a clean union (3 trivial conflicts: version, lockfile, one export block); full test suite (976) and build verified green post-merge.

## 0.68.0

### Added

- **`CurrencyInput`** — a curried variant of `ThemedNumberInput` for money amounts. Masks the value as USD currency (Kobalte `formatOptions: { style: "currency", currency }`) and caps its width to the widest expected value so it never stretches to fill its column. The cap is **derived, not magic**: `"$10,000,000,000.00"` is 18 characters → `18 × 0.62rem + 4rem` stepper/padding chrome = **15.16rem** (default). Tabular figures keep the masked digits from reflowing as you type. The full `ThemedNumberInput` API (value accessor, `onChange`, `name`, `label`, `min`/`max`, `step`, `errorMessage`, `description`) passes through unchanged; adds `maxValue?` (default `$10,000,000,000` — drives both the width cap and the numeric ceiling unless `max` is set) and `currency?` (ISO-4217, default `"USD"`). Exports the `currencyWidthRem(maxValue?)` helper for sharing the exact rem cap. This is the curried money field — do not configure `ThemedNumberInput` with `formatOptions` at the call site.
- **Fixed-width fields convention** (`src/internal/fieldWidth`) — a reusable rule for fields whose content has a known maximum width: `fieldWidthForChars(chars, chromeRem)` returns `chars × 0.62rem + chromeRem` (rounded up; `0.62rem` is a generous tabular-glyph advance at the body font size). Always pair the cap with `font-variant-numeric: tabular-nums`. Drives `CurrencyInput` and `MoneyCell`; `DatePicker`'s existing 10-char ISO cap is documented under the same convention (see COMPONENTS.md).

### Changed

- **`MoneyCell`** — gained the same width discipline as `CurrencyInput`: renders with **tabular figures + right alignment** and a **width cap** derived from a new `maxValue?` prop (default `$10B`; pass `maxValue={null}` to opt out). It is the display counterpart to `CurrencyInput`, so a money input and its column line up. Backward-compatible — existing `MoneyCell` usages get the cap at the default ceiling.

## 0.67.0

### Changed

- **`ThroughputChart`** — gained an opt-in **COMPLETION mode** (per-hour completed-item bars + a cumulative-% line on one shared 0–100 axis), selected by passing `completions` (raw events the chart buckets itself) instead of `dataPoints`. In completion mode the chart self-sizes (measures its own width via `ResizeObserver`, SSR/jsdom-safe). New optional props: `completions`, `now?`, `totalCount?`, `baselineCompleted?`, `barsLabel?`, `cumulativeLabel?`, `height?`, `initialWidth?`; `dataPoints` is now optional. **Fully backward-compatible** — with the completion props absent the chart renders the original rows/min area + line + average reference + crosshair exactly as before. Built for an ETL "tables done / hr + % complete" header.

### Removed

- **`CompletionChart`** (added in 0.66.0) — folded into `ThroughputChart`'s new COMPLETION mode so the progress chart is one component, not a near-duplicate. Migrate `<CompletionChart {...} />` → `<ThroughputChart {...} />` (identical completion props). 0.66.0 was published only briefly with no downstream consumers.

## 0.66.0

### Added

- **`ExtractionBoard`** — a composite swimlane board for an ETL extraction view. One swimlane per configured category, columns left → right `Summary │ Done │ Doing │ Todo │ +N`. The client supplies CONFIG (categories, data types + icons, column labels, multi-batch threshold, motion timing) and a reactive `tables: BoardTable[]` store; the board DERIVES the whole view as pure functions over `tables` (no simulation inside) — the Summary aggregate (counts + colsByType sum + monotonic status), the latest Done/Skipped card, the Doing card(s) (single fill bar ≤ threshold, multi-batch `BatchBar` above), the next Todo, and the +N lozenge. Lanes sort by Summary status (active → top, pending → middle, complete → bottom) with a debounced re-sort so a lane is seen completing before it sinks. Structural transitions animate via an internal FLIP engine (slurp the folded Done card into the Summary → slide the just-finished Doing card into Done → grow the next Todo out of the lozenge). Composes `Surface` / `Text` / `StatusBadge` / `CountChip` / `Icon` / `Tooltip` / `SlotFillBar` / `BatchBar` / `ProportionalStack`. Curried via `createExtractionBoard(config)` (bakes the config; the returned component takes `tables` only).
- **`CompletionChart`** — a sibling of `ThroughputChart` (same module) that plots PROGRESS rather than instantaneous rate: per-hour completed-item bars + a cumulative-% line on one shared 0–100 axis (bars scaled by the busiest bucket, so the two series coexist without a second axis). Data-only and self-sizing — the caller hands over raw completion events + the window/total, and the component buckets them itself and measures its own width with a `ResizeObserver` (SSR/test-safe fallback). Built for an ETL "tables done / hr + % complete" header but item-agnostic. Composes the `Chart` family + `Legend`. Public API: `{ completions, now, windowHours, totalCount, baselineCompleted?, height?, barsLabel?, cumulativeLabel? }`.

## 0.65.1

### Fixed

- **`AnimatedSwimlaneChart`** — resize handling no longer emits the benign `ResizeObserver loop completed with undelivered notifications` window error. The `ResizeObserver` callback previously wrote `stageWidth` synchronously during the observer dispatch, which mutated the observed subtree's layout (`stageWidth → maxDepth → lane rows`) mid-dispatch and made the browser defer remaining notifications. The width write is now coalesced into a single `requestAnimationFrame` (newest measured width wins; pending frame cancelled on cleanup), so the layout mutation happens after the dispatch completes. Public API/props are unchanged.

## 0.64.0

### Added

- **`ScrollRegion`** — a dynamic fade scroll-affordance component: a vertically-scrolling viewport whose top/bottom edges fade in only when there is more content to scroll toward (no fade at the true start/end), so users get a clear "there's more" cue. Curried via `createScrollRegion`; ships optional bounded presets `ScrollRegionMd` (~240px) and `ScrollRegionLg` (~360px) for non-flex contexts. The base `ScrollRegion` is height-agnostic and fills its flex parent — prefer it in flex layouts; the fade logic is identical either way.
- **`MathFormula` `wrap` variant** — opt-in `wrap?: boolean` prop (also a passthrough on `FormulaDecomposition`) that renders each top-level term as its own inline KaTeX element inside a `flex-wrap` row, so a formula too wide for its container breaks onto multiple lines at top-level operator boundaries. Pure CSS wrapping — no JS measuring, no shrink-to-fit, no horizontal scroll. Default behaviour is unchanged: without `wrap`, the historical single-line rendering is preserved.

### Fixed

- **`Panel`** — bottom corner brackets are now pinned to the visible frame on scroll instead of drifting with scrolled content, so the HUD corner brackets stay anchored to the panel edges.

## 0.61.5

### Added

- **Global themed thin scrollbars** — the self-contained themes (`hud`, `bronze`, `bronze-dark`) and the dev `_baseline` now style every scrollbar (`scrollbar-width: thin`; transparent track; thumb `--sui-border`, `--sui-border-bright` on hover; radius `--sui-radius-sm`), replacing native browser scrollbars in consuming apps.
- **`ChartCanvas` primitive** — curried canvas-in-frame for Chart.js consumers: `createChartCanvas({ height })` plus `ChartCanvasMd` (240px), `ChartCanvasLg` (300px), `ChartCanvasMlg` (350px), `ChartCanvasXl` (420px). `ref` forwards to the inner canvas; `children` is an absolutely-positioned overlay slot (e.g. `InlineChartErrorOverlay`).
- **`BaseTable` `spanRow`** — per-row tail-collapse hook (`spanRow?: (row, rowIndex) => TableRowSpan | null`): the row's leading cells render normally, then the remaining columns collapse into one spanning cell — for partial-data summary rows like "12 of 16 evaluated" + an action.
- **`InlineText`** — styleless inline text primitive for data-driven colored values.
- **`GrowBox`** — flex-grow child layout variant.
- **`SmallWarningButton`** — small warning-toned Button variant.
- **`PopoverMenu` `header` slot** — optional non-interactive header content rendered above the menu actions.

## 0.61.1

### Added

- **`BaseTable` `rowActions` prop** — `rowActions?: (row: T, rowIndex: number) => JSX.Element`. When provided, a tight, right-aligned trailing cell is rendered on every body row (with a matching empty trailing header cell so columns stay aligned). The action content is hidden by default and hover-revealed (`opacity` fade) on row hover, and always visible on keyboard `:focus-within` for a11y. Clicks inside the action cell stop propagation, so they never trigger `onRowClick`. Purely additive — tables without `rowActions` render exactly as before. The hover CSS lives in SUI (`.hud-table__actions-cell` / `.hud-table__actions-content` in `Table.css`), so no per-consumer CSS is needed. Passes through `FilterableTable` automatically.

  ```tsx
  <BaseTable
    data={rows}
    columns={cols}
    rowActions={(r) => (
      <Button variant="icon-only" onClick={() => onDelete(r)}>
        <Icon name="close" />
      </Button>
    )}
  />
  ```

## 0.61.0

### Removed

- **`OverrideToggle`** — dropped the domain-specific `AUTO | (PROD | OFF)` curried variant from the library. Per the "names shapes, not domains" rule, deployment/override jargon belongs in consumer apps, not SUI. `SegmentedControl` and the `createSegmentedControl` factory remain exported; rebuild the variant in your app's own `variants.ts`:

  ```ts
  import { createSegmentedControl } from "@primestageprime/solid-ui-components";

  export const OverrideToggle = createSegmentedControl({
    options: [
      { value: "auto", label: "Auto", group: "mode" },
      { value: "prod", label: "Prod", group: "override", color: "success" },
      { value: "off",  label: "Off",  group: "override", color: "danger"  },
    ],
  });
  ```

## 0.60.0

### Added

- **`SegmentedControl`** — a generic single-select segmented control for choosing across 3+ mutually-exclusive states. States can carry a `group` key (a divider renders at group boundaries) and a per-state `color` (with a control-level fallback). Controlled (`value` + `onValueChange`, fires only on change), radio-group a11y with full keyboard nav (arrows/Home/End, roving tabindex, disabled-skipping), per-segment and whole-control `disabled`. Ridged-groove seam between segments; fixed single (md) size; always content-width. Ships `createSegmentedControl` and exports `SegmentOption`, `SegmentedControlProps`, `SegmentedControlOverrides`, `SegmentedControlDataProps`.
- **`OverrideToggle`** — curried `SegmentedControl` for the `AUTO | (PROD | OFF)` case: `Auto` in its own group; `Prod`/`Off` in the override group; selected colors distinct (Auto accent, Prod success, Off danger).
- Dev showcase **SegmentedControl** — OverrideToggle, ungrouped control-level color, and disabled states.

## 0.59.0

### Added

- **`WorkProgressCard`** — a status-aware work card whose bottom progress bar is derived entirely from metadata. Data-only props (`status`, `title`, `claimedBy?`, `subtitle?`, `estimate?`, `actual?`); the library decides all colors/proportions, so callers never style it. Bar treatment: in-progress→blue, complete→forest green, over-budget→crimson (bar reproportioned to actual), unused budget→dark grey, blocked/question→⚠/? sign over the work-so-far, new/closed→empty.
- **Card-progress derivation helpers** (pure, unit-tested — exported for custom renderers): `deriveCardBar({ status, estimate?, actual? })` → `{ segments, sign }`; `statusAccent(status)`; `actualFromSegments(segments, now)` (Σ closed-segment durations + open segment to `now`, the live-actual formula); `isRunning(segments)`. Plus `CARD_BAR_COLOR` / `CARD_SIGN_COLOR` and types `WorkStatus`, `CardProgressInput`, `CardBar`, `CardBarSegment`, `CardSign`, `WorkSegment`.
- Dev showcase **WorkProgressCard** — the nine states (A–I) plus a live simulation (Play / Step / Reset) of three tasks accruing actual time from work segments off a clock.

## 0.58.2

### Fixed

- **`DateAxis` / `ScrubChart` recentre now honours a new selection made mid-animation.** Clicking a new spot while the view is still gliding toward the last click smoothly redirects to the new spot instead of finishing the old move. The programmatic smooth-scroll's own scroll events were being mistaken for user scrolls, re-arming the grace window and suppressing the next recentre.

## 0.58.1

### Fixed

- **`CashflowScrubChart` deviation band colours were reversed.** A `balanceSeries` `fill` now shades green where the series rises **above** its reference line and red where it dips below (previously the opposite). `positiveClass` / `negativeClass` semantics flip accordingly.

## 0.58.0

### Added

- **`CashflowScrubChart` now overlays multiple balance lines** via a new `balanceSeries` prop. Each series supplies its y-values through a `(cell, index) => number | null` accessor (a `null` breaks the line into a gap — e.g. a forecast that only renders after `today`) and styles itself with a CSS class. The primary running-balance line is unchanged; the y-domain auto-widens to span every series.
- **Deviation bands.** A `balanceSeries` entry may carry a `fill` to shade the deviation between itself and a reference line (the primary line by default): green where the reference runs above the series, red where it dips below. The band is split at every crossing so each region is one solid colour. Themeable via `--sui-cashflow-band-positive` / `--sui-cashflow-band-negative`.
- **Export `CashflowBalanceSeries` and `CashflowSeriesFill` from the package root** so consumers can type their `balanceSeries` arrays and `fill` descriptors.

## 0.57.0

### Added

- **Export `StatusFlowNode` and `RenderNodeContext` from the package root.** These are the consumer-facing types for building `SwimlaneChart` data (`nodes: StatusFlowNode[]`) and writing a custom `renderNode` card. They were reachable only internally before; consumers had to derive them from `SwimlaneChartDataProps`.

## 0.56.0

### Added

- **`SwimlaneChart` now sorts swimlanes into vertical status bands** — DOING (top) → TODO/mixed (middle) → DONE (bottom). Within a band, lanes order by recency of activity, so actively-worked and just-completed lanes float to the top. Lanes slide between bands via a CSS-transitioned transform.
- **Completion hold** — a lane moving down (e.g. into DONE) holds its position for `reorderHoldMs` (default 10000ms) so a finishing item can be appreciated before it re-sorts; upward moves are prompt.
- New optional timing knobs on `SwimlaneChart`/`createSwimlaneChart`: `laneSlideMs` (lane slide duration, default 420), `reorderHoldMs` (default 10000), `laneResizeSettleMs` (resize debounce, default 3000).

### Changed

- **Lanes shrinkwrap to their visible cards.** A lane is only as tall as its tallest currently-visible column instead of reserving a fixed multi-row block, and children top-align under the parent at 1rem spacing. Lanes grow immediately when a card appears but debounce shrinks (reset by any node movement) so cards finish moving before the lane tightens; lozenge-targeted arrows re-anchor as the lane resizes.

## 0.55.0

### Added

- **`SwimlaneChart` node cards now render `claimedBy`, `estimate`, and `actual`.** `StatusFlowNode` gained three optional fields: `claimedBy` (top-left of the card, status moves to the top-right), `estimate` (bottom-left), and `actual` (bottom-right, accent-colored). The default card layout is now `claimedBy ┄ status` on top, the title filling the middle (clamped to 3 lines, full text in the hover popover), and `estimate ┄ actual` pinned to the bottom. All three are optional and their lines are omitted when absent.

### Changed — BREAKING

- **`SwimlaneChart` / `AnimatedSwimlaneChart` are now curried (data-only).** The default-named exports no longer accept visual/layout overrides (`nodeSize`, `columns`, `centerStatus`, `terminalStatus`, `timing`, `routingStyle`, `breakpoints`, `renderNode`, `renderPopover`, gaps) at the call site — only `nodes` and `onNodeClick`. This brings the chart in line with the curried-only export convention (0.52.0).
  - Migrate call-site overrides into a curry: `<SwimlaneChart nodeSize={…} renderNode={…} nodes={…} />` → `const Chart = createSwimlaneChart({ nodeSize, renderNode }); <Chart nodes={…} />`.
- **Removed the `SwimlaneChartProps` / `SwimlaneChartOverrides` / `AnimatedSwimlaneChartProps` / `AnimatedSwimlaneChartOverrides` type exports.** Use `SwimlaneChartDataProps` (alias of `AnimatedSwimlaneChartDataProps`) for the data-prop type. The base component is no longer exported. See the "AnimatedSwimlaneChart (public `SwimlaneChart`)" entry in `COMPONENTS.md`.

## 0.54.0

### Removed — BREAKING

- **Removed the deprecated `HUDSection`, `HUDPanel`, and `HUDList` aliases** from the package root. These re-exported config-bearing base components and were the last base-export leaks after the 0.52.0 curried-only refactor. Migrate:
  - `HUDPanel` → a Panel variant (`InfoPanel`, `AccentPanel`, `DangerPanel`, `CompactPanel`, …) or `createPanel({ … })`; a plain default panel is `createPanel({})`.
  - `HUDSection` → a Section variant (`CollapsibleSection`, `DecoratedSection`, `BorderedSection`) or `createSection({})`.
  - `HUDList` → `ScrollList` (scrolling) or `createList({})` (plain). `ListItem` / `HUDListItem` are unchanged.
- `HUDModal`, `HUDTabs`, `HUDButtonGroup` already resolve to curried variants; `HUDPage`, `HUDListItem`, and `createHUDPanel` are unaffected. See the "Curried-only exports" section in `COMPONENTS.md` for the full migration guidance.

## 0.53.0

### Added

- **`ScrubChart` click-to-select on the chart body** — a click on the chart frame (no drag) now scrubs the selection to the cell at the pointer x, complementing the existing drag-to-pan gesture from 0.51.0. The pointer handler defers capture until movement crosses a 4-px threshold, so a clean tap resolves as `onScrub(idx)` while a drag activates pan as before. Releasing back near the start after a drag does **not** stray-fire `onScrub` — the pan flag is sticky once set. Cell-index mapping reads the chart frame's bounding box and subtracts `plotLeft`, so clicks on the y-axis label column don't get misread as "click on cell 0".

## 0.52.0

### Changed — BREAKING (API surface)

- **The package now exports only curried components.** Base components that carried visual/static configuration props (`variant` / `size` / `tone` / `glow` / `align` / `corners` / etc.) are no longer exported from the package root. Consumers must use the curried named variants or the `createX(...)` factories; the bare base components are now internal. This enforces the library directive that an exported component exposes only props knowable at runtime or configured by a specific client — every visual decision is baked at variant-definition time.
  - Affected components: `Button`, `StatusBadge`, `Panel`, `Surface`, `Text`, `StatusLight`, `ThreadGroup`, `MessageBubble`, `ParticipantAvatar`, `Section`, `List`, Layout's `Stack` / `Row` / `Box` / `AppHeader`, `ActionRow`, `AssigneeChips`, `Divider`, `ProgressCheck`, `ButtonGroup`, `Tabs`, `TruthIndicator`, `OverflowNav`, Feedback's `AlertBox` / `EmptyState`, Modal's `Modal` / `ConfirmationModal`, and `Toast`.
  - Each now exposes `createX(defaults)` + curried named variants + an `XDataProps` type. The base component value and the full `XProps` type are no longer part of the public surface.
  - Components with no design-config props (e.g. `CountChip`, `AppShell`, `AppMain`, `Page`, `Tooltip`, `ListItem`, `InlineChartErrorOverlay`) are unaffected and remain exported directly.
  - **Migration:** swap the configured base for the matching variant — `<Button variant="primary">` → `<PrimaryButton>`, `<StatusBadge variant="compliant">` → `<CompliantBadge>`, `<Stack>` → `<TightStack>` / `<ContentStack>` / etc., `<Modal size="lg">` → `<LargeModal>`. For combinations without a named variant, curry your own once with `createX({...})` and reuse it. `Toast` consumers keep using `showToast(...)` / `<ToastRegion>` (unchanged).
  - The legacy `HUD*` aliases that resolved to bases now resolve to the curried variants where one exists; `HUDSection`, `HUDPanel`, and `HUDList` still re-export base components and remain deprecated pending removal.

## 0.51.0

### Added

- **DateAxis drag-to-pan** — mouse/pen click-and-drag horizontally on the date ribbon now pans the visible window (changes `scrollLeft`) in addition to the existing scrollbar / wheel / programmatic-recentre paths. A 4-px movement threshold defers pointer capture, so a click without movement still resolves to the per-cell `onClick` (tap-to-select) — no regression for keyboard or touch flows. Touch is left to native horizontal scroll (`pointerType === "touch"` early-return) so phones / tablets keep pan-x. Cursor flips to `grab` to advertise the affordance.
- **DateAxis sticky month/year labels** — two small pills (`MAY 2026` / `JUN 2026`-style, theming via `--sui-bg-elevated` + `--sui-text-secondary`) overlay the left and right edges of the visible ribbon and update reactively as the viewport scrolls. The right label is hidden when it would match the left (single-month viewport), reducing visual clutter. Implemented by wrapping the scroll container in a new `.sui-date-axis-wrapper` positioned ancestor; the labels sit `position: absolute` outside the scroll context with `pointer-events: none` so they never block scrub/pan gestures on the cells below.

### Changed — BREAKING (behavioural)

- **`ScrubChart` chart-frame drag now pans the inner DateAxis** instead of changing the selection. Dragging anywhere on the line-chart area pulls the window-band overlay around the chart (and the cells under the axis along with it), at a rate where one cell of motion on the graph maps to one cell of motion on the axis (`axisScrollLeft += dx * (cellWidth / dayPitch)`). To change the selected day, click (or tap) a cell on the DateAxis — the existing auto-recentre then slides the axis so the selected cell sits at the centre of the viewport (and the window-band on the chart follows). The `onScrub` prop is unchanged in shape and is still fired by axis cell clicks; only the trigger source has changed (drag no longer fires it). Consumers that relied on chart-drag-to-scrub will see no `onScrub` calls during graph drags after upgrading — wire to axis clicks instead. The overlay cursor flips from `ew-resize` to `grab` / `grabbing` to advertise the new gesture.

## 0.48.0

### Added

- **ScrubChart axes** — `ScrubChart` (and the `CashflowScrubChart` composite that wraps it) now grows a built-in y-axis and x-axis chrome.
  - **Y-axis** activates when the new `yDomain?: [number, number]` prop is set. ScrubChart computes a shared d3 linear scale (nice'd), draws the axis line + tick marks + right-anchored labels, and exposes `ctx.yToPlot(value)` to the `renderChart` slot so consumer-drawn series automatically share the same scale. Tick count is tunable via `yTickCount?: number` (default `5`); labels format via `formatYLabel?: (v: number) => string`.
  - **Auto-sized y-axis column** — the label column width is measured from the longest formatted tick label (canvas `measureText`, with a per-character estimate fallback for SSR/test environments) plus an 8px gap, so the axis sits as close to the container edge as the data allows. No manual sizing. An optional `yAxisWidth?: number` escape hatch on bare `ScrubChart` is available for advanced alignment use cases (e.g. two charts sharing a column); `CashflowScrubChart` does not expose it.
  - **X-axis ticks** activate via `xTickCadence?: "none" | "auto" | "week" | "month" | "quarter" | "year"` (default `"none"`). `"auto"` walks the week → month → quarter → year ladder and picks the finest cadence whose tick count stays under `xMaxTicks` (default `12`); if even the coarsest exceeds the cap it strides by `ceil(count / max)`. Default per-cadence labels: `MMM d` (week), `MMM` with `'YY` on January transitions (month), `QN 'YY` (quarter), `YYYY` (year). Custom formatter receives `(cell, resolvedCadence)` so it can vary output by unit.
  - **`renderChart` ctx** grows `plotLeft` / `plotTop` / `plotRight` / `plotBottom` / `plotWidth` / `plotHeight` describing the inner drawing region (full frame minus reserved axis margins). `cellToX(i)` / `cellBounds(i)` are now offset by `plotLeft` so consumer-drawn series land inside the plot region without doing the math themselves. `ctx.width` / `ctx.height` remain the full frame dimensions (backward compatible).
- **CashflowScrubChart** now ships these axes out of the box — running-balance line gets a dollar y-axis (compact `$1.5M` / `$5k` / `−$200` labels) and an auto-cadence x-axis. The internal renderer was switched to `ctx.yToPlot` + `ctx.plotLeft/Right/Top/Bottom` so the line, zero-line, selected-rule, and dot all align to the shared scale automatically.

### Changed

- **ScrubChart `cellToX(i)` coordinate system** — values are now offset by `plotLeft` (which is `0` when no `yDomain` is supplied, so existing consumers are unaffected). The window-band overlay and pointer-scrub mapping respect the same offset. If you've been calling `cellToX` from a `renderChart` that draws into a sibling SVG covering the full frame (the normal pattern), no change is needed.
- **`ScrubChartContext`** type expanded with the plot-region + `yToPlot` fields above. Additive; existing consumers continue to compile.

## 0.47.1

### Added

- **`source` export condition** for `.`, `./styles.css`, `./themes/*.css` — opt-in path for local consumers (npm link / file: dep / workspace) to read SUI from `src/` instead of `dist/`. Enables readable component names + `autoname` signal labels in the consumer's Solid DevTools, plus instant HMR on SUI edits. Activate by adding `"source"` to the consumer's `resolve.conditions` in `vite.config`. Production consumers are unaffected — the condition only fires when explicitly listed. See `docs/local-development.md` for full setup.

## 0.47.0

### Added

- **CashflowScrubChart** — Domain Composite (Depth 3). Zero-config drop-in over `ScrubChart` that bakes in the cashflow day-cell renderer (date corner + diverging green/red bar + dollar amount) and the running-balance line drawing. Call site is `cells: CashflowCell[]` + `selected` + `onScrub` — no `renderChart` / `renderCell` boilerplate. Per-day payload `CashflowCell = Cell & { cashflowCents: number; balanceCents: number }`: net day flow (signed) + cumulative running balance. Theming hangs off `--sui-cashflow-positive` / `--sui-cashflow-negative` (bar + amount colour) and `--sui-cashflow-cell-positive-bg` / `--sui-cashflow-cell-negative-bg` (cell background tint); window-band tokens inherited from `ScrubChart`. For a different visualisation on the same cell shape, drop down to bare `ScrubChart` and supply your own render slots.
- **`CashflowCell` type** exported from the package root for callers building their own cell arrays.

## 0.46.0

### Added

- **Stack** / **Row** grow a `fill?: boolean` prop. `Stack fill` applies `height: 100%; min-height: 0`; `Row fill` applies `width: 100%; min-width: 0` — forwarding the parent's size through so a scrolling descendant (e.g. a `fill` BaseTable) has a concrete dimension to size against. Additive, no breaking change. `fill` is also a lockable override on `createStack` / `createRow`.

### Changed

- **BaseTable** `fill` now makes internal scrolling the default instead of a no-op. When `fill` is set (and `maxHeight` is not), the table fills its parent and scrolls its body with the sticky header pinned — no more `maxHeight="100%"` + manual flex-ancestor plumbing. Implemented by splitting the scroll container off the sticky-header wrapper: a new inner `.hud-table__scroll` `<div>` wraps the `<table>` and owns `overflow-y: auto`, while the outer `.hud-table--fill` becomes a clipping flex column. `maxHeight` is unchanged as the explicit "cap at Npx and scroll" escape hatch (its inline style now lands on the inner scroll region). **FilterableTable** `fill` passes through the same way (toolbar stays fixed, table fills + scrolls). The extra wrapper `<div>` is the only DOM change for existing tables; default and `maxHeight` tables render and scroll as before.

## 0.45.0

### Changed — BREAKING

- **ScrubChart** rewritten with a linear-scale + visible-axis-window model, replacing the original fisheye geometry. Every cell now sits at uniform pixel pitch (`width / cells.length`), and ScrubChart owns a translucent rect overlay that tracks the slice of cells currently visible in the inner DateAxis viewport — classic overview + detail. Click-and-drag on the chart maps each pointer x directly to a cell index; there's no anchored start-layout, no `selectedAnim` tween, no `requestAnimationFrame` loop.

  **Removed:** `selectedFraction`, `sideCompression`, `gutterHeight` props; the gutter SVG + diagonal connectors; the in-chart day-edge vertical lines; the `layoutCells` / `xToCell` exports (and the `scales.ts` module that backed them). The `selectedFraction`/`sideCompression` factory variants no longer exist.

  **Added to `ScrubChartContext`:** `dayPitch` (number, the linear cell width in chart px), `windowCells` (`[firstIdx, lastIdx]` of cells in the axis viewport), `windowBounds` (`[leftX, rightX]` in chart px covering that slice). `visibleCells` is gone — iterate `ctx.cells` directly and use `ctx.cellToX(i)` for positions.

  **Theme tokens:** new `--sui-scrub-chart-window-fill` and `--sui-scrub-chart-window-stroke` CSS variables let consumers re-skin the window-band overlay.

  **Migration:**

  ```tsx
  // Before (0.44.0 — fisheye)
  <ScrubChart
    cells={cells} selected={i} onScrub={setI}
    selectedFraction={0.67} sideCompression={28}
    renderCell={renderCell}
    renderChart={(ctx) => {
      const points = ctx.visibleCells.map((j) => `${ctx.cellToX(j)},${y(ctx.cells[j])}`).join(" ");
      return <svg viewBox={`0 0 ${ctx.width} ${ctx.height}`}><polyline points={points} /></svg>;
    }}
  />

  // After (0.45.0 — linear + window)
  <ScrubChart
    cells={cells} selected={i} onScrub={setI}
    renderCell={renderCell}
    renderChart={(ctx) => {
      const points = ctx.cells.map((c, j) => `${ctx.cellToX(j)},${y(c)}`).join(" ");
      return <svg viewBox={`0 0 ${ctx.width} ${ctx.height}`}><polyline points={points} /></svg>;
    }}
  />
  ```

  The fisheye model didn't read well in practice — cell widths morphed under the cursor in ways that fought the user. The overview-plus-detail framing matches how the component is actually used (chart is the big picture, axis is the zoomed-in detail), and the math is dramatically simpler.

## 0.44.0

### Added

- **ScrubChart** — Composite (Depth 2). Pairs `DateAxis` with a user-supplied chart slot via a 20 px SVG gutter that draws diagonal connectors between each cell's chart-side and axis-side bounds. The focused cell occupies a fixed fraction of chart width (default 2/3) and morphs smoothly when scrubbed; neighbours compress into the side bands (fisheye). Two scale knobs (`selectedFraction`, `sideCompression`) tune the geometry. Scrubbing supports axis-cell click and drag-on-chart; drags use `setPointerCapture` and anchor to a start-frozen layout so the pointer-to-cell mapping doesn't shift as the layout morphs. Internal fractional `selectedAnim` drives a 250 ms ease-out tween on programmatic change via `requestAnimationFrame`. Generic over `C extends Cell` so consumers attach payload directly. Ships `createScrubChart` factory (no concrete named variant yet — single known use case; add one when a second emerges) plus pure helpers `layoutCells` / `xToCell` for chart authors who want the fisheye math standalone.
- **DailyDateAxis** — Curried day-cell variant restoring the original DateAxis ergonomics on top of the cadence-generic surface: takes `start: Date`, `end: Date`, `selected?: Date`, `onDayClick?: (day: Date) => void`, and a `renderDay?` whose `DayCellContext` includes `isFirstOfMonth` / `isLastOfMonth`. Internally generates `dailyCells(start, end)` and maps the date-keyed selection back to integer indices.
- **Cell helpers** — Pure functions exported from `./components/DateAxis`: `dailyCells`, `weeklyCells` (Monday-anchored by default; pass `0` for Sunday), `monthlyCells` (1st-of-month UTC), `hourlyCells` (UTC-hour-anchored). Each returns `Cell[]` whose `[start, end)` cover the requested range.

### Changed — BREAKING

- **DateAxis** is now cadence-generic. The component takes `cells: C[]` (where `C extends Cell`) instead of `start` / `end`, an integer `selected?: number` instead of `selected?: Date`, an `onCellClick?: (index, cell) => void` instead of `onDayClick?: (day: Date) => void`, and a required `renderCell` instead of an optional `renderDay`. The cell context shrinks to `{ isToday, isSelected, index }` — month-edge detection (`isFirstOfMonth` / `isLastOfMonth`) is day-specific and moves to `DayCellContext`, surfaced by the new `DailyDateAxis` variant and the exported `dayCellContext` helper. New behaviour: when `selected` is provided, the axis scrolls smoothly to centre it (skipped while the user is actively panning manually). New optional prop `scrollableRef` lets `ScrubChart` subscribe to the axis's scroll position.

  **Migration to keep day-cell ergonomics:**

  ```tsx
  // Before
  <DateAxis start={start} end={end} selected={day} onDayClick={setDay} renderDay={renderDay} />

  // After — same API, just rename to DailyDateAxis
  <DailyDateAxis start={start} end={end} selected={day} onDayClick={setDay} renderDay={renderDay} />
  ```

  **Migration to use the new generic surface directly:**

  ```tsx
  import { DateAxis, dailyCells, dayCellContent } from "@primestageprime/solid-ui-components";

  const cells = dailyCells(start, end);
  <DateAxis cells={cells} selected={index} onCellClick={(i) => setIndex(i)} renderCell={dayCellContent} />
  ```

- The package root export `Cell` is now reserved by the existing table-cell component. The DateAxis time-bucket type is exported from the package root as **`DateAxisCell`** instead. Deep imports (`from "@primestageprime/solid-ui-components/components/DateAxis"`) still see it as `Cell`.

## 0.43.0

### Added

- **DateAxis** — Atomic (Depth 1). A standalone horizontal day-cell ribbon (one cell per calendar day, horizontal scroll for long ranges, today marker, month label above the number on the first/last day of each month). NOT the chart-internal `XAxis` — plain HTML, no scale or chart context, usable as a bottom-of-chart date header or a freestanding "rules" axis. Props: `start`/`end` (inclusive range), `today?`, `cellWidth?`, `selected?`, `onDayClick?` (clickable + keyboard-activatable days for scrubbing a linked view), and `renderDay?: (day, ctx) => JSX.Element` — a per-cell render prop where the caller owns each cell's content *and* size (the axis grows to fit and the scrollbar sits below). Ships `createDateAxis` (baking the `cellWidth` override) plus the pure helpers `eachDayOfRange` / `isSameCalendarDay`.

## 0.42.0

### Added

- **DnDHierarchySortBar** — Atomic (Depth 1). A drag-to-reorder horizontal row of dimension pills for reordering a tag hierarchy (extracted from dside's `DesignView` nest-order bar). Controlled: `items: { id, label }[]` + `onReorder: (nextOrderedIds) => void`, plus an optional `label` (default "nest by"). No curried variant — every prop is data/callback, so there's nothing presentational to freeze.

## 0.41.0

### Added

- **Fab** — floating action button (Composite, Depth 2). Composes `Button` + `Icon`; round 56px, default color, placement-agnostic (the container positions it — no `position`/`offset` props). Required `icon` + `label` (the accessible name). Ships a `createFab` factory and the `AddFab` curried variant (`createFab({ icon: "plus" })`) for drop-in add actions: `<AddFab label="Add item" onClick={fn} />`.
- **BottomSheet** — container-bounded bottom sheet (Atomic, Depth 1). Slides up from the bottom of its parent — NOT a viewport overlay like `Modal`: the scrim and sheet are `position: absolute` inside a `position: relative` parent with a 60% max-height, so it can never cover a sibling region above it. Controlled via `open` + `onClose`, with a grabber handle and scrim-click dismiss.

### Changed — BREAKING

- **AnimatedSwimlaneChart** (alias `SwimlaneChart`): status-driven rewrite. The component now takes a `StatusFlowNode[]` instead of positional `DAGNode<T>[]`, and ships the polished lozenge + slurp + orthogonal-arrows + arrow-settle + hover-popover animation that previously lived only in the workshop. Consumers only have to pass `nodes`; sizes, timing, lozenge geometry, routing, and breakpoints all have library defaults overridable once via the curry factory.

  **New minimum usage:**

  ```tsx
  import { createAnimatedSwimlaneChart } from "@primestageprime/solid-ui-components";

  const ProjectFlow = createAnimatedSwimlaneChart({});

  <ProjectFlow nodes={tasks} />
  ```

  `tasks` is `StatusFlowNode[]`: `{ id, title, status, parentId?, dependsOn?, subtitle? }`.

  **Migration from the old positional-DAG API:**
  1. Convert each `DAGNode<T>` into a `StatusFlowNode`. The `x`/`y`/`lane` positional fields are dropped; you supply `status` instead, and the chart computes column positions itself.
  2. If you previously used `lane` to group nodes into rows, set `parentId` on the children to the id of the lane's parent node, and add the parent node itself.
  3. Replace `<AnimatedSwimlaneChart {...positionalProps} />` with a curried `createAnimatedSwimlaneChart({})` and pass only `{ nodes }`.

  Old positional rendering is no longer available. If you need it back temporarily, pin the package to the previous version.

## 0.37.1

### Fixed

- **TabbedSidePanel**: `PaddedBody` now sets `min-width: 0` and `min-height: 0`. Without this, the CSS default `min-width: auto` on flex children let any descendant with intrinsic width (DAG SVG, wide tables, long words) propagate up through the panel and overflow its container. Symptom: side panel growing past its allocated flex width with horizontally clipped content. Promotes a downstream override that lived in `amygdala-ui/src/styles/sui-theme-overrides.css`.

## 0.36.0

### Added

- **TabbedSidePanel**: new `contentPadding` prop (`"none" | "sm" | "md"`, default `"sm"`). Adds a small inboard gap between the vertical tab strip and the body so content no longer visually collides with the strip labels. **Default-changing visual bump** — every existing consumer gains ~8px of inboard padding on the body. Pass `contentPadding="none"` to preserve the previous flush behavior. Threaded through `RightDetailTabbedPanel` and `LeftNavTabbedPanel` curried variants.

## 0.35.0

### Added

- **Bronze theme** — a light, serif (Lora), friendly variant. Lora is used for prose; Inter for utility text (buttons, badges, subtitles, list metadata). Warm bone background, rust accent.
- **Theme architecture** — extracted shared component CSS into `_baseline.css`, loaded once on app boot. Per-theme CSS files now declare only tokens plus theme-specific overrides. A new `manifest.ts` registry is the single source of truth driving the loader, the dev switcher, and package exports.
- New token `--sui-font-utility` for small-text components. Defaults to `--sui-font-family` via CSS var fallback, so existing themes need not declare it.

### Changed

- `default.css` is now **tokens-only**. Consumers using `loadTheme()` (the documented JS API) are unaffected. Consumers loading `@primestageprime/solid-ui-components/themes/default.css` directly by URL will see component CSS go missing — they must also load `@primestageprime/solid-ui-components/themes/_baseline.css` (or move to the JS API). See `src/themes/README.md` for details.
- The dev `ThemeSwitcher` is now a dropdown sourced from the manifest rather than a 2-state toggle.

### Dev / internal

- **DotChart showcase** rebuilt as a reference for the amygdala-ui dotchart pattern: two stacked `<TimelineBar>` strips anchored in the chart's bottom margin (`bandY={{ anchor: "margin-bottom" }}`) so they sit along the bottom of the x-axis, with tick marks pushed below the strips via `XAxis.tickOffset` / `labelOffset`. Includes a data-check panel (hover any bar to pop dashed reference lines at its `start`/`end` and highlight its row in a tabular dump of `id`, `lane`, formatted clock + offset times, duration, and raw epoch ms). Dev-only — no library exports changed.

### Breaking changes

**Domain-name rename pass.** SUI now names *shapes*; consumer apps name *domain concepts*. Three components carried maritime/engine-domain names that misrepresented their generic shape — they've been renamed (or removed) accordingly.

| Old | New | Migration |
|---|---|---|
| `VesselCard`, `VesselCardProps` | `RemovableItemCard`, `RemovableItemCardProps` | Find/replace symbol names. Props unchanged. No CSS-class changes — `RemovableItemCard` is zero-CSS and emits no own selectors. |
| `VesselCallHeader`, `VesselCallHeaderProps` | `TitledTimeRangeHeader`, `TitledTimeRangeHeaderProps` | Find/replace symbol names *and* prop names — see below. |
| `EngineDataSection`, `EngineDataSectionProps` | *(removed)* | Inline the pattern using existing Primitives — see below. |

**`TitledTimeRangeHeader` prop renames** (in addition to the component symbol):

| Old prop | New prop |
|---|---|
| `vesselName` | `title` |
| `connectedAt` | `start` |
| `disconnectedAt` | `end` |
| `assetId` | `assetLabel` |

The CSS class prefix changed in lockstep: `sui-vessel-call-header*` → `sui-titled-time-range-header*`. Consumers that target these classes directly need to update their selectors. The `badge`, `action`, and `href` props are unchanged.

**`EngineDataSection` replacement.** The component baked the "Add Power Log" warning copy and `defaultKw` / `auxEngineHref` props into a thin wrapper around existing Primitives. Inline the pattern at the call site:

```tsx
import { NarrowStack, TextTitle, TextBody, AlertBox, NumberWithUnits } from "@primestageprime/solid-ui-components";

<NarrowStack>
  <TextTitle>{heading}</TextTitle>
  {tableContent}
  <Show when={showWarning}>
    <AlertBox
      variant="warning"
      title="Power Log Required"
      action={<a href={auxEngineHref}>Add Power Log</a>}
    >
      <TextBody>
        Using default (<NumberWithUnits value={defaultKw} units="kW" precision={0} />).
        Add aux engine data to improve accuracy.
      </TextBody>
    </AlertBox>
  </Show>
</NarrowStack>
```

The inlined version drops the `EngineDataSection`'s own chrome — adjust spacing/typography wrappers at the call site if the visual result differs from the original.

## 0.26.0

Wave 2 composites/extensions drop: promotes patterns hand-rolled in
dside-ui (Plan/Focus/Retro modes) so other apps can reuse them.

### Added

- **`CollapsiblePanel`** (composed) — `<CollapsiblePanel side label
  persistKey? defaultCollapsed?>{children}</CollapsiblePanel>`. Renders an
  `<aside>` with a thin collapse chevron when expanded, and a ~24px
  vertical strip with a rotated label + expand chevron when collapsed.
  Mirrors collapse state to `localStorage` when `persistKey` is set.
  Includes `createCollapsiblePanel(defaults)` factory.
- **`WeekCalendar`** (composed) — `<WeekCalendar days startHour endHour
  pxPerHour? blocks renderBlock highlight? />`. Pure layout primitive:
  time gutter on the left, day columns each with absolute-positioned
  block slots. Time strings parse with the dside "1-8 means PM"
  convention via the exported `parseWeekCalendarTime` helper. Optional
  `highlight` adds a cyan glow on the matching slot. Includes
  `createWeekCalendar(defaults)` factory.
- **`ActionRow`** (composed) — `<ActionRow tone? leading? trailing?
  actions?>{children}</ActionRow>`. Hover-revealed action bar
  (visibility-toggled so layout doesn't shift); `tone` drives border +
  background accent (e.g. red for `danger`, cyan for `accent`). Action
  buttons accept their own `tone: "accent" | "muted" | "outline"`.
  Includes `createActionRow(defaults)` factory.
- **`AssigneeChips`** (atomic, promoted) — `<AssigneeChips ids
  resolveName size? />`. Filled cyan pill per id; `resolveName`
  resolver replaces the hard-coded `SAMPLE_TEAM` lookup used in the
  dside-ui original. Includes `createAssigneeChips(defaults)`.

### Changed

- **`BurndownChart`** gains `size?: "xs" | "sm" | "md"` (default `"md"`,
  backward-compatible). `"xs"` strips Grid / X-axis / Y-axis and shrinks
  the chart footprint to ~180×60 for inline card use.
- **`Button`** gains a first-class `tone?: "accent" | "outline" |
  "muted"` prop orthogonal to `variant`, mirroring the trio used by
  several inline button factories in dside-ui (`triageBtnStyle`,
  `standupBtn`, `focusBtn`, `carryoverBtn`, `planWeekBtnStyle`).
  Implemented as `sui-btn--tone-*` modifier classes; no existing
  variant/size styles change.
- **`ButtonGroup`** gains a matching `tone?` prop surfaced as
  `sui-btn-group--tone-*` for consumers that want to scope tone styles.

## 0.25.0

Wave 1 atoms drop: extracts patterns hand-rolled in dside-ui so other apps can
reuse them without re-implementing.

### Added

- **`Markdown`** (atomic) — `<Markdown source={string} />`. Renders h1–h3,
  unordered lists, **bold**, *italic*, `code`, and paragraph breaks via a
  small inline parser (no runtime dependency). Exports `renderMarkdownHtml`
  helper and `createMarkdown(defaults)` factory.
- **`MarkdownEditor`** (composed) — `<MarkdownEditor value onChange rows? />`.
  50/50 split textarea + live `<Markdown>` preview. `createMarkdownEditor`
  factory.
- **`Kbd`** (atomic) — keyboard hint chip. Two modes:
  - `<Kbd letter="C" rest="onfirm" />` renders an underlined letter followed
    by the rest of the word (for hotkey hints).
  - `<Kbd>Esc</Kbd>` renders literal children inside a styled `<kbd>`.
  - `createKbd(defaults)` factory.

### Changed

- **`Modal`** gains `size="fullscreen"` (90vw × 90vh, max 1400px wide,
  100vh tall) and a new `header?: JSX.Element` slot for custom header
  content. Existing `title`/`subtitle`/`size` usages remain valid.
- **`Toggle`** gains `variant="thematic"` — pill-switch design with cyan
  accent fill, sliding thumb, uppercase label, and soft glow when on.
  Default and minimal variants unchanged.

## 0.24.5

DagChart: fix layering direction so source nodes (no incoming edges) sit at the leftmost column in horizontal layouts

## 0.24.4

DagChart: highlightedEdges prop applies sui-dag__edge--highlighted class for per-edge emphasis

## 0.24.3

DagChart: switch to layeringLongestPath so source nodes (no incoming edges) always sit at the leftmost column

## 0.24.2

DagChart: edge endpoints now clipped to node borders (fixes short-edge midpoint sitting inside nodes); edge delete × button now correctly clickable (pointer-events fix)

## 0.24.1

DagChart: edge delete × badge always rendered (opacity-gated) and z-ordered above nodes — fixes click race and short-edge invisibility

## 0.24.0

DagChart: optional `onEdgeClick(source, target)` with hover delete badge on edges.

## v0.21.0 — ProductGrid

Promoted `ProductGrid` (Composed, Depth 2) into the library, extracted from
the sandbox `elements-grid` step. It lays items out as an (area × focus)
pivot with two zones split by a focus label band: above-the-line solutions
on top (work tracked through todo → doing → done) and below-the-line needs
underneath (auto-met when every solution they reference is fully done).
Composes `StackedProgressBar` for both per-card and per-focus aggregate
status bars.

Major lines (white) separate areas and rows; minor lines (toned-down)
separate sub-columns within an area. Selection is bidirectional: clicking a
need surfaces its solving solutions; clicking a solution surfaces every need
that depends on it; clicking a focus highlights its whole sub-column. The
component supports both controlled and uncontrolled selection, and accepts
an optional `work` map so consumers can animate the counts externally.

### Added

- **`ProductGrid`** (`ProductGrid/ProductGrid.tsx`) — props:
  - `items` — `ProductGridItem[]` (`id`, `area`, `focus`,
    `position: "above" | "below"`, `shortName`, `description`, optional
    `work`, optional `solvedBy`)
  - `areaOrder` — left-to-right ordering of areas (empty areas are dropped)
  - `work?` — `Record<id, { todo, doing, done }>`; overrides each item's
    static `work` field (used by consumers driving an animation tick)
  - `selection?` / `onSelectionChange?` — controlled selection of either an
    item or a focus column; omit both for internal-only state
  - `class?`, `style?`
- `isSolutionSatisfied(work?)` helper exported alongside the component.
- Showcase at `#/product-grid` with two datasets (elements / statements
  derived from the 100-statement vocabulary), a tab to switch between
  them, an animated work store advancing one unit per tick, and a
  selection-driven items table beneath the grid.

### Changed

- `dev/sandbox.tsx`: removed the now-promoted `elements-grid` step.

## v0.20.0 — SlotFillBar

Promoted `SlotFillBar` (Atomic, Depth 1) into the library, extracted from the
sandbox queue-animation step. It's a fill-from-left progress bar for an
ordered queue of equal-sized work slots that move through
`todo → doing → done`, with two distinct transition modes baked in:
**slide** for `todo → doing` (clip-path inset interpolated, colour snaps so
the slide reads as one solid wave) and **fade** for `doing → done` (overlay
background-colour transitions in place while the static fill grows by one
slot to absorb it). Honours `prefers-reduced-motion`.

### Added

- **`SlotFillBar`** (`SlotFillBar/SlotFillBar.tsx`) — props:
  - `slots` — total slot count
  - `done` — fully-completed slot count (drives the static fill)
  - `active` — `{ index, phase: "doing" | "done" } | null`
  - `height` (default 24), `maxWidth` (default 400, `null` to remove)
  - `todoColor` / `doingColor` / `doneColor` — CSS colour overrides
  - `label` — accessibility / hover title; defaults to `"<done>/<slots> done"`
- Showcase at `#/slot-fill-bar` with static, doing, and an animated
  example that walks a single fake task through the 20 phase-transitions
  of a 10-slot queue (1s tick).
- 7 SlotFillBar tests.

### Changed

- `dev/sandbox.tsx`: removed the now-unused `TransitionBar` and
  `TaskTransitionAnimation` helpers (single-task transition prototype
  superseded by `SlotFillBar`).

## v0.19.1 — Combobox: two-step backspace highlight-then-delete

### Fixed

- **`Combobox` (multi-mode)** — hitting Backspace on an empty input
  immediately deleted the last selected chip with no visual cue, so
  users trying to clear search text often lost a selection. New
  behavior matches Gmail's "to:" field and GitHub's label picker:
  1. Backspace on non-empty input → standard text deletion (no chip change)
  2. Backspace on empty input → highlight the last chip with a danger-tinted
     focus ring (no delete yet)
  3. Backspace again on empty input → delete the highlighted chip
  4. Escape or any printable key → clears the highlight (no delete)

### Implementation notes

- Disables Kobalte's built-in `removeOnBackspace` on the multi-mode root
  and owns the entire backspace contract in our wrapper.
- The state machine is extracted as a pure function (`backspace.ts`,
  `computeBackspaceAction`) and unit-tested without Solid rendering.
- Single-mode behavior is unchanged.

## v0.19.0 — More shell primitives + showcase coverage sweep

### Added

- **`AppNavLink`** (`Layout/AppNavLink.tsx`) — button-based top-bar nav link
  with an active state. Pair with `AppHeader`. Use over the `<a>`-based
  `NavLink` when the consumer dispatches navigation through a router
  callback rather than `<a href>`.
- **`SidebarPanel`** (`Layout/SidebarPanel.tsx`) — flexible-width sidebar
  with edge delineation + internal scroll. The non-mock counterpart to
  `DelineatedSidebar` (which is pinned at 400px for drafting). Takes
  `width` (default 280) and `side` (`"left"` | `"right"`).
- 11 new showcases that close the gap from `TODO.md`: `BurndownChart`,
  `CompletionTimeline`, `Dropdown`, `PopoverMenu`, `ProgressCheck`,
  `QuadrantGrid`, `RingChart`, `SprintSelector`, `TagInput`,
  `ThroughputChart`, `WorkerCard`.
- Tests for `AppNavLink` and `SidebarPanel`. 50 tests pass across 10 files.

## v0.18.0 — Shell primitives extracted from dside

Pulled recurring layout/UI patterns from the `dside-ui` consumer into the
library so the consumer can drop ~80 inline-style fragments and several
hand-rolled mini-components.

### Added

- **`AppShell`** + **`AppHeader`** + **`AppMain`** (`Layout/AppShell.tsx`) —
  full-viewport vertical column with non-shrinking header and flexing main.
  `AppHeader` has `size` (sm/md/lg padding) + `inline` mode for sub-bars
  inside the main area. Replaces hand-written `display: flex; flex-direction:
  column; height: 100vh` shells.
- **`CountChip`** (`Badge/CountChip.tsx`) — `<count> <LABEL>` pill that
  emphasizes itself when count > 0 and dims when zero. Replaces inline
  `inline-flex; padding 2px 8px; border 1px solid …` chips.
- **`StickyGroupHeader`** + **`SectionLabel`** (`Section/`) — sticky-positioned
  group divider for scrolling lists, plus the uppercased dimmed label
  typography that goes inside it. Replaces inline sticky styling for
  status-grouped sidebars.
- Showcases for `AppShell`/`AppHeader`/`CountChip`/`StickyGroupHeader`/
  `SectionLabel`, plus quick-win showcases for `Duration` and `StatusLight`
  (previously only mentioned inline elsewhere).
- Smoke tests for all new components — 45 tests across 10 files.

### Fixed

- `HeatStack` was missing from `src/index.ts` even though every other
  Heat\* component was exported. Now wired up.

## v0.17.0 — Audit pass: tests, conventions, monolith → Chart-family

Repo-wide cleanup pass driven by an analysis review. No public API changes
beyond two compatible renames.

### Added

- **Vitest baseline** — `vitest` + `jsdom` + `@solidjs/testing-library`
  wired up. 34 smoke tests across Button, Text, Layout (incl.
  ProportionalStack/Item), Surface, Toggle, TruthIndicator, QuickFilter.
  Scripts: `npm test`, `npm run test:watch`.
- `scripts/audit-inline-styles.mjs` + `npm run audit:styles` — surfaces
  inline `style={…}` repeats; recurring fragments are candidates for new
  curried variants.
- `README.md` — index pointing at each existing doc (COMPONENTS,
  STYLE_GUIDE, AGENT_GUIDE, DESIGN_LANGUAGE, CHANGELOG, TODO).
- Showcases for `TruthIndicator` and the generic `QuickFilter` atom.
- Showcase-coverage gap list captured in `TODO.md` (14 components).

### Changed — internal-only refactors (public API preserved)

- **`ThroughputChart`**, **`CompletionTimeline`**, **`BurndownChart`** now
  internally compose the `Chart` family (`<Chart>` + `<Grid>` + axes +
  `<LineSeries>` / `<AreaSeries>` / `<BarSeries>` / `<ReferenceLine>` +
  `<Crosshair>` + `<ChartTooltip>`). All three keep their pre-v0.17 prop
  surfaces — drop-in.
- **Sticky header by default** for `BaseTable` (carried over from v0.16).
- **Index re-exports normalized**: `Surface`, `Text`, and `Layout` now
  use `export * from "./variants"` instead of manually-listed variant
  names — adding a new variant in `variants.ts` is automatically public,
  no drift.
- **Duration**: switched to a named export (default re-export retained
  for back-compat; remove in next major).
- **MathFormula**: katex stylesheet side-effect import moved out of
  `MathFormula/index.ts` and into `MathFormula.tsx` so consumers that
  only touch the library root no longer ship KaTeX's CSS.
- Dev theme injection consolidated into a shared `dev/load-theme.ts`
  helper; `ThemeSwitcher` and `Sandbox` both call it.
- `Table/QuickFilter.tsx` file renamed to `Table/FilterableTable.tsx`
  to match the v0.16 export rename.

### Repo / build

- Settled on **npm**; removed `pnpm-lock.yaml`; added `packageManager`
  and `engines` fields to `package.json`.
- Documented the folder-naming convention in `STYLE_GUIDE.md` (singleton
  vs category folders) and flagged the four legacy mismatches
  (`Badge`/`Card`/`DragDrop`/`Selector`) for next-major rename.

## v0.16.0 — Sandbox harness; new atoms; chart family; vocabulary

A larger release than usual — the project picked up a mock-drafting harness
and a small vocabulary doc, plus several new components and a generic chart
family. The high-level theme: composability over monoliths.

### Added — components

- **`ConversationTree`** (Depth 3) — Multi-participant message thread,
  optionally threaded via `replyToId`. Deterministic muted cool-palette
  per-author color (HSL 185–260, S 32–45%, L 60–67%); initials avatar
  fallback. Consecutive same-author messages within `groupWithinMs` (default
  5min) fold into one block; day change or gap > `absoluteAfterMs` (default
  1h) inserts a labeled divider. Per-bubble full timestamp on hover.
  `currentUserId` flips alignment for the viewer's messages with stronger
  fill. Bubble cap 80ch; body 80% width with right-side bubbles overlapping
  the left. `clampLines` (default 5) collapses long messages behind
  `(more…)`; `maxLines` (default 20) caps the expanded height with internal
  scroll.
- **`HeartbeatSparkline`** (Depth 1) — Pure-SVG rectangular sparkline of
  `% of timeout consumed`. Variants `connected` (green), `disconnected`
  (grey), `error` (red, blinks). Caller-fed samples (0..1).
- **`LiveHeartbeatTrace`** (Depth 2) — Adds the tick timer + sample buffer
  + state derivation on top of `HeartbeatSparkline`.
- **`ConnectionStatus`** (Depth 3) — Stacked indicator: name on top,
  sparkline (or `StatusLight` dot) beneath. Reassuring when healthy — no
  time-since text.
- **`TruthIndicator`** (Depth 1) — Boolean indicator: green check for true,
  red prohibition (circle + slash) for false. `value`, `size` (sm/md/lg),
  optional `onClick` makes it a button.
- **`QuickFilter`** (Atomic, Depth 1, top-level) — Generic filter input
  over a list with a render-prop child. Tokenized AND-matching across
  whitespace-split tokens. Composes with list/table/tree.
- **`Chart` family** (Depth 2) — Slot-style composable chart:
  `<Chart>` + `<Grid>` + `<XAxis>` + `<YAxis>` + `<LineSeries>` +
  `<AreaSeries>` + `<PointSeries>` + `<BarSeries>` (stacked +/-) +
  `<ReferenceLine>` + `<Crosshair>` + `<ChartTooltip>` + `useChart()` +
  `linearScale` + `domainOf`. Reactive against any signals (`xDomain`,
  `yDomain`, `data`).
- **`ProportionalStack`** + **`ProportionalItem`** (primitives) — Flex
  container that always uses available space and splits among children by
  `weight`; oversized children scroll inside their slot.

### Added — curried variants

- Layout: `DelineatedSidebar`, `PageCanvas`, `ScrollPanel`.
- Text: `EllipsizedTitle`, `HintText`, `ScoreValue`, `MultiplierLabel`,
  `FormulaVar`.
- Toggle: `TruthToggle` and a new `createToggle()` factory.

### Added — dev / docs

- `dev/sandbox.tsx` — ephemeral page-mockup harness routed at
  `#/sandbox/<step-id>`. Steps live in source for HMR; an "+ add scratch
  step" button appends in-memory scratch steps. Default content is a
  `MockBaseline` (PageCanvas → DelineatedSidebar + ContentStack/SimplePanel)
  with parameterized empty-state hints. Five seed steps demonstrate the
  drafting vocabulary.
- `DESIGN_LANGUAGE.md` — vocabulary glossary mapping shorthand phrases
  ("the baseline", "shrink-wrapped delineated sidebar", "quickfilter",
  "detail area", "proportional stack") to their structural definitions and
  the curried variants that implement them.
- `dev/main.css` Sandbox harness styling (black chrome, `#333` mock frame,
  grid + step list + scratch-step add button).
- Sidebar filter input on the showcase nav.

### Changed

- `BaseTable` ships with **sticky header on by default** — table headers
  must never scroll off-screen. Opt out via `stickyHeader={false}`. The
  table wrapper's `overflow: hidden` is reset to `visible` when sticky is
  on so an outer scroll container (e.g. `ScrollPanel`) becomes the sticky
  reference.
- `Table/QuickFilter` (the table-bound Depth-2 wrapper) renamed to
  `FilterableTable` — frees the `QuickFilter` name for the new generic
  atom. File path also renamed: `Table/QuickFilter.tsx` →
  `Table/FilterableTable.tsx`.
- `HeartbeatSparkline` polyline no longer fills (variant fill was
  accidentally inheriting onto the line; now applies only to the trailing
  head dot).
- `Button`, `Stack`, `Row`, `Box`, `Text`, `Panel`, `Section`, `Surface`
  base components now re-exported from their respective `index.ts` files
  alongside the `createX` factories.
- `ConnectionStatus` and `ConversationTree` showcases use the standard
  Depth 2/3 two-column "composed from" layout.
- `Duration` switched from default export to named export (default still
  re-exported for back-compat; drop in next major).
- `MathFormula` no longer ships KaTeX's stylesheet to consumers that don't
  import it (side-effect imports moved into the component file).

### Repo / build

- Settled on npm; removed `pnpm-lock.yaml`; added `packageManager` and
  `engines` fields.

## v0.15.0 — ConnectionStatus family

New three-layer component family for service liveness indicators:

### Added

- **`HeartbeatSparkline`** (Atomic, Depth 1) — Pure SVG rectangular sparkline
  for "% of timeout consumed" over time. No timers, no business logic. Variants:
  `connected` (green), `disconnected` (grey), `error` (red, blinks). Caller-fed
  `samples: number[]` of values 0..1.
- **`LiveHeartbeatTrace`** (Composed, Depth 2) — Adds the tick timer + sample
  buffer + state derivation on top of `HeartbeatSparkline`. Caller passes
  `lastHeartbeatAt` + `timeoutMs` (+ optional `errorAt`); component derives
  state and pushes samples each tick.
- **`ConnectionStatus`** (Composed, Depth 3) — Stacked indicator: name label
  on top, sparkline (or `StatusLight` dot) beneath. No time-since readout —
  reassuring when healthy. Use for dispatcher / worker liveness rows.
- Re-exported `Button`, `Stack`, `Row`, `Box`, `Text`, `Panel`, `Section`,
  `Surface` base components from their respective `index.ts` files (previously
  only the `createX` factories were exposed; consumer code referencing the
  base components now type-checks).
- `dev/` showcase: filter input above the sidebar nav for fast component
  lookup; new `connection-status` showcase under Depth 3.

### Fixed

- Dev showcase entry imports for `Button`, `Stack`, `Text`, `Panel` no longer
  fail to resolve at the package boundary.

## v0.14.0 — DateTimeCell: time-zone, zone-abbrev suffix, plain empty variant

Three additive, opt-in capabilities on `DateTimeCell`. Zero breaking changes —
every existing call site renders byte-identical output because all new props
default to pre-0.14 behavior (host-local zone, no suffix, italic empty).

### Added

- **`timeZone?: string`** on `DateTimeCell` — IANA zone identifier
  (e.g. `"America/Los_Angeles"`). When set, the date is formatted in that zone
  via `Intl.DateTimeFormat({ timeZone }).formatToParts(...)`; when unset the
  renderer continues to use the host system's local zone via native `Date`
  getters (identical to pre-0.14 output). No Luxon dependency added.
- **`showZoneAbbreviation?: boolean`** on `DateTimeCell` — when `true`, appends
  a ` (PDT)`-style suffix to the formatted string, derived from
  `Intl.DateTimeFormat({ timeZone, timeZoneName: "short" })` using
  `formatToParts` to cleanly extract the abbreviation. Honors `timeZone` when
  provided, otherwise uses host-local zone. Default `false`. Chosen over a new
  format token because the boolean composes orthogonally with the existing
  `format` / `showSeconds` / `locale` API and matches `showSeconds`'s naming.
- **`emptyVariant?: "default" | "plain"`** on `DateTimeCell` — `"default"`
  (unchanged) renders the existing italic `—`; `"plain"` renders a non-italic
  `—` for downstream themes that prefer upright empty cells. Implemented as a
  new `.cell-empty--plain` class that flips `font-style: normal`.
- **CSS hook `--cell-empty-font-style`** on `.cell-empty` — the italic default
  is now `font-style: var(--cell-empty-font-style, italic)`, so an ancestor
  (table wrapper, theme root) can set `--cell-empty-font-style: normal` and
  restyle every empty-cell fallback globally without per-component props.

### Why this shape

Downstream `amygdala-ui` has a `DateRenderer` that formats ISO timestamps in
an IANA zone as `yyyy-MM-dd HH:mm:ss (ZZZZ)` (Luxon-backed) with a
non-italic empty fallback. Before 0.14 it could not wrap `DateTimeCell`
without losing zone handling, the zone abbreviation, or visual parity on the
empty state. After 0.14 the wrapper collapses to:

```tsx
<DateTimeCell
  value={props.timestamp}
  timeZone={props.timezone}
  showZoneAbbreviation
  emptyVariant="plain"
/>
```

and the Luxon dependency can drop out of that renderer.

### Behavior for existing consumers

None. All new props are optional and default to the pre-0.14 code path:
- `timeZone` unset → `Date` getters → host-local output (identical).
- `showZoneAbbreviation` unset → no suffix appended (identical).
- `emptyVariant` unset → class `cell-empty` only → italic fallback (identical).
- `.cell-empty` default `font-style` resolves to `italic` when
  `--cell-empty-font-style` is not set (identical).

## v0.13.0 — LongTextCell: clampLines + tooltip reveal

Additive extension to `LongTextCell`. No breaking changes — consumers
that pass only `maxLength` / `expandable` retain the exact current
behavior (char-count truncation with inline "more..."/"less" toggle).

### Added

- **`clampLines?: number`** — CSS `-webkit-line-clamp` truncation. When
  set, the full value is rendered and truncation is detected at runtime
  by comparing `scrollHeight` / `scrollWidth` against client dimensions.
  Overrides `maxLength`. Re-measures on window resize and when the value
  or `clampLines` changes.
- **`reveal?: "inline" | "tooltip"`** (default `"inline"`) — selects the
  reveal mechanism for the full value when truncated. `"tooltip"`
  composes the library's existing Kobalte-backed `Tooltip` (viewport-
  aware placement, auto-flips when overflowing) and shows the full value
  on hover instead of rendering an inline toggle button.
- **`tooltipPlacement?: "top" | "bottom" | "left" | "right"`** (default
  `"top"`) — preferred tooltip placement when `reveal="tooltip"`.

### Why

The downstream `StringRenderer` in amygdala-ui needed CSS line-clamp +
viewport-aware hover tooltip, which the previous char-count-only
`LongTextCell` couldn't express. With these additive props, downstream
projects can retire their local `useSmartTooltip` / `TruncationContext`
primitives and thin-wrap `LongTextCell` instead.

## v0.12.0 — `--sui-space-*` token scale

Exposes a dedicated spacing-token scale on both built-in themes.
Non-breaking — only adds new custom properties; no existing tokens were
renamed, removed, or changed. No upstream components were refactored to
adopt the tokens in this release (consumers and a future upstream
refactor sprint will migrate separately).

### Added

- **`--sui-space-*` scale** in `src/themes/default.css`,
  `src/themes/hud.css`, and `src/styles/global.css`. Eleven stops on a
  4px base grid with explicit half-steps at `0-5` (2px), `1-5` (6px),
  and `2-5` (10px). Token names follow Tailwind-style numeric suffixes
  so each integer step = 4px. Full scale:

  | Token | px |
  |-------|-----|
  | `--sui-space-0` | `0` |
  | `--sui-space-px` | `1px` |
  | `--sui-space-0-5` | `2px` |
  | `--sui-space-1` | `4px` |
  | `--sui-space-1-5` | `6px` |
  | `--sui-space-2` | `8px` |
  | `--sui-space-2-5` | `10px` |
  | `--sui-space-3` | `12px` |
  | `--sui-space-4` | `16px` |
  | `--sui-space-5` | `20px` |
  | `--sui-space-6` | `24px` |

- **`COMPONENTS.md` → Theming → Spacing Scale** table documenting
  typical use per stop.

### Rationale / data

Scale sized from a histogram of `padding|margin|gap|inset|top|right|bottom|left`
px literals across a downstream consumer repo (`amygdala-ui`,
`sui-migration-staging` branch — 175 files, CSS + inline JSX combined).
Top-9 values cover ~95% of occurrences:

| Rank | Value | Count | Maps to |
|------|-------|-------|---------|
| 1 | 8px | 181 | `--sui-space-2` |
| 2 | 4px | 130 | `--sui-space-1` |
| 3 | 12px | 97 | `--sui-space-3` |
| 4 | 6px | 82 | `--sui-space-1-5` |
| 5 | 16px | 77 | `--sui-space-4` |
| 6 | 2px | 50 | `--sui-space-0-5` |
| 7 | 10px | 38 | `--sui-space-2-5` |
| 8 | 24px | 34 | `--sui-space-6` |
| 9 | 20px | 32 | `--sui-space-5` |

### Omitted stops (and why)

- **No `--sui-space-7` / `32px`.** Only 1 occurrence in the sampled
  consumer. Callers needing it can round up to `--sui-space-6` or
  pass a literal; re-introduce if data changes.
- **No `48px` / `64px` jumbo stops.** Not seen in consumer data.
  Upstream adds them when a real page-gutter need arises — no
  speculative stops.
- **`7px` (11 occ.) and `14px` (7 occ.) not encoded.** Off-grid
  and infrequent; callers should round to `--sui-space-2` (8) or
  `--sui-space-4` (16). Flagged as rounding targets rather than
  adding `1-75` / `3-5` stops.
- **`1px` and `2px` in `border:` / `border-*:` properties.** Not
  counted as spacing — they remain literal per convention.
  `--sui-space-px` and `--sui-space-0-5` are for spacing-property
  use (e.g. `margin: 1px`, `top: 2px`).

### Known divergences from a pure 4px grid

`--sui-space-1-5` (6px) and `--sui-space-2-5` (10px) are explicit
half-steps. They exist because the consumer distribution showed
these values used heavily (82 + 38 occurrences) and rounding would
force a visible design shift. A future sprint may deprecate them
in favour of a strict 4px grid once downstream callers are
audited component-by-component.

## v0.11.1 — ThreePanelLayout column placement fix

CSS-only patch release.

### Fixed

- **Fix column placement when side panels are omitted.** Previously the
  center/right panels could land in the wrong grid track when `leftPanel`
  was absent: CSS grid auto-placement fills tracks in DOM order, so
  omitting the left cell pushed `center` into the `0px` first track and
  `right` into the `1fr` second track, producing overlap. Now
  `.sui-three-panel__left` / `__center` / `__right` carry explicit
  `grid-column: 1 / 2 / 3` so placement is role-based regardless of which
  siblings are rendered. The mobile (≤900 px) block resets all three back
  to `grid-column: 1` so the single-column stack is unaffected.

## v0.11.0 — Atomic primitive: ThreePanelLayout (Phase 1.8)

Ships the top-bar + three-column (left / center / right) page scaffold
identified by the migration audit's Phase 1.8 batch. This is the final
Veronica primitive of Phase 1 — with it merged, all upstream prerequisites
for the downstream alarm-lab / analysis-page migration are complete.

### Added

- **`ThreePanelLayout`** (`src/components/ThreePanelLayout/ThreePanelLayout.tsx`)
  — Atomic (Depth 1). Top-bar + three-column page scaffold. Owns
  `ThreePanelLayout.css`. Imports zero other library components (pure leaf
  primitive). Annotated `Component<ThreePanelLayoutProps>` for
  TS2742 / pnpm-portability. Exported types: `ThreePanelLayoutProps`.
- **Configurable panel widths.** `leftPanelWidth?` / `rightPanelWidth?`
  (defaults `"220px"` / `"240px"`) let callers pick column sizes per-page
  without needing a separate "variant" component. Omitted side-panel slots
  collapse their grid column to `0` so the center expands fully.
- **App-chrome-decoupled height.** `height?` (default `"100%"`) accepts any
  CSS length — callers that want "viewport minus app header" pass
  `"calc(100vh - var(--app-header-height, 64px))"` (or equivalent) from the
  host app. Upstream stays fully decoupled from app-specific header tokens.
  `fullHeight?` is kept as a backwards-compatible alias for `height="100%"`
  so existing downstream call sites (`<ThreePanelLayout fullHeight>`) migrate
  without an API rewrite — `height` wins if both are supplied.
- **Mobile collapse.** At `max-width: 900px` (matches the downstream
  `$mobile-width`) the content grid switches to a single column, side panels
  drop their border and cap at `200px` max-height. Breakpoint is hardcoded
  because the library has no `--sui-breakpoint-*` scale yet — revisit once a
  breakpoint scale lands.

### Tokens

- Colors / borders use the existing theme tokens:
  `--sui-bg-primary`, `--sui-text-primary`, `--sui-border`.
- Spacing (8 / 12 / 16 px gaps and paddings) is hardcoded to match the
  downstream `$gap-small` / `$gap-medium` / `$gap-large` and
  `$padding-small` / `$padding-medium` scales; the library has no
  `--sui-space-*` tokens yet. Follows the same pattern as `Divider.css`.
- No new tokens were introduced in `themes/hud.css` or `themes/default.css`.

### Divergences from the downstream driving site (intentional)

- Downstream `threePanelLayout.module.scss` uses `height: calc(100vh - $header-height)`
  where `$header-height` is an app-level SCSS variable. Upstream replaces this
  with a caller-supplied `height` prop to avoid leaking app-specific tokens
  into the library.
- Downstream hardcodes `grid-template-columns: 220px 1fr 240px`. Upstream
  exposes `leftPanelWidth` / `rightPanelWidth` props with those values as
  defaults.
- Downstream uses SCSS CSS modules; upstream uses a single plain CSS file
  with BEM-ish `.sui-three-panel__*` class names and `--sui-*` tokens.

## v0.10.0 — Composite primitive: DateRangePicker (Phase 1.7)

Ships the composed date-range picker identified by the migration audit's
Phase 1.7 batch. Folds the downstream `forms/DateRangePicker/` subdirectory
(root component + CalendarGrid + CalendarHeader + PresetButtons + TimeInputs +
`calendarUtils.ts`) into a single upstream composite with only the root
component exported. Phase 5 (Forms) can now delete the entire downstream
subdirectory and import `DateRangePicker` from the library.

### Added

- **`DateRangePicker`** (`src/components/DateRangePicker/DateRangePicker.tsx`)
  — Composite (Depth 2). Popover-anchored date-range picker built on
  `@kobalte/core/popover`. Owns `DateRangePicker.css`. Composes the upstream
  `Button` (Atomic) for preset chips. Internal `CalendarGrid`,
  `CalendarHeader`, `PresetButtons`, `TimeInputs` live as private files under
  the component directory and are NOT re-exported — zero-config at the call
  site (Decision 1a). Annotated `Component<DateRangePickerProps>` for
  TS2742 / pnpm-portability. Exported types: `DateRangePickerProps`,
  `DateRange`, `DateRangePreset`.
- **`timeZone?: string` prop on `DateRangePicker`.** Optional IANA TZ
  identifier (e.g. `"America/Los_Angeles"`, `"UTC"`). When set, the trigger
  label, month header, calendar-day highlighting, and committed time-of-day
  selections are all resolved in this TZ; when omitted, the component falls
  back to the browser's local TZ. Pre-empts Phase 5 migration mismatch: the
  downstream app pins operational timestamps to Pacific via
  `CellRenderers.tsx`, `OperationalEdgesTable.tsx`,
  `CandlestickRenderer.tsx`, `TimeRangeSelector.tsx` — forwarding the same
  IANA TZ here keeps the picker aligned with the surrounding UI at
  day-boundary transitions. Implementation uses a two-pass
  `zonedDateTimeToInstant` helper to resolve `HH:mm` + (year, month, day)
  into a committed UTC instant, and a cell-vs-instant comparison pair
  (`cellMatchesBoundary`, `cellInRange`) so the cell `Date` objects built
  by `getCalendarDays` line up with boundary instants observed in the
  target TZ.

### Behavioral delta vs project-local downstream

- **`class` now APPENDS to the default trigger class** (`sui-drp__trigger`)
  rather than replacing it. The project-local downstream substituted the
  caller's `class` for its internal `styles.trigger`; upstream layers the
  two via `["sui-drp__trigger", props.class].filter(Boolean).join(" ")`.
  Callers who previously passed `class` to customize the trigger keep
  default trigger styling and get their overrides layered on top. Phase 5
  migrations benefit automatically; any downstream consumer relying on the
  old replace-semantics must move trigger styles into a CSS override that
  coexists with `sui-drp__trigger`.

### Scope decisions

**Decision 1 — Sub-components private.** Only `DateRangePicker` is exported
from the library root. `CalendarGrid`, `CalendarHeader`, `PresetButtons`, and
`TimeInputs` are implementation details. Matches the audit's recommendation
and keeps the public surface minimal.

**Decision 2 — Vanilla `Date` + `Intl.DateTimeFormat`.** No Luxon, no
date-fns, no caller-supplied formatter contract. The downstream used Luxon
for weekday offsets and month/short-date formatting; all of that is replaced
with `new Date(year, month, 1).getDay()` + `Intl.DateTimeFormat` at zero
bundle cost. Keeps the library dep-light (Luxon would have added ~70 kB to
every consumer; requiring formatter props would have added 4–5 props to
every call site). Locale-aware formatting comes from the browser's built-in
i18n — no work for callers.

**Decision 3 — Presets caller-supplied.** `presets?: DateRangePreset[]`
matches the downstream contract. Omit or pass `[]` to suppress the preset
row. No built-in default preset set.

**Decision 4 — Browser-local timezone by default, opt-in `timeZone?` prop.**
The initial release shipped browser-local behavior only. Post-review
revision: added `timeZone?: string` (IANA identifier) so callers can pin
the picker to the same TZ the rest of their app renders in — preventing
off-by-one mismatches at TZ boundaries. Omitting the prop preserves
browser-local behavior; passing it threads TZ-aware comparison + formatting
through every touch point (trigger label, month header, calendar-cell
highlighting, committed `HH:mm` resolution).

### Kobalte — built from scratch, no `@kobalte/core/date-picker`

Kobalte does not ship a `date-picker` primitive (checked
`@kobalte/core/dist` subpaths). The picker is built on
`@kobalte/core/popover` plus hand-rolled calendar math and day buttons.
Popover is already covered by `vite.config.ts`'s `noExternal` pattern
(`/^@kobalte\//`), so no SSR config changes were needed.

### Divergences from downstream (intentional)

- Internal sub-components are not exported (downstream had them as separate
  files inside the feature folder; upstream treats them as private).
- Luxon replaced with vanilla `Date` + `Intl.DateTimeFormat`.
- SCSS CSS modules replaced with a plain `.css` file using BEM-ish
  `.sui-drp__*` class names and `--sui-*` theme tokens.
- `sanitizeMaxRangeDays` downgrades the dev-mode `throw` to a `console.error`
  + graceful fallback (`import.meta.env.DEV` is not available in this
  library's tsconfig/context; throwing in prod would have been worse than
  the downstream dev-only throw).

### Known gaps

- **No upstream test coverage for `calendarUtils`.** The downstream ships a
  Vitest `calendarUtils.test.ts` with month-boundary / range / clamp /
  sanitize coverage. Upstream has no test framework configured — tests are
  not ported in this release. Tracking follow-up: add Vitest to
  `solid-ui-components` so this and any future utility modules can ship
  with tests.

## v0.9.0 — Data primitives: ValueRenderer + ChangeRenderer + CandlestickRenderer (Phase 1.6)

Ships the three data-primitive components identified by the migration audit's
Phase 1.6 batch. Consolidates the downstream renderer family
(`ObjectRenderer` + `ChangeRenderer` + `ChangeObjectRenderer`) into a
`ValueRenderer` meta-primitive with a pluggable `renderValue` dispatcher plus
a `ChangeRenderer` composite that reuses the same dispatch on both sides.
`CandlestickRenderer` ships separately (OHLC shape does not fit the generic
dispatch).

### Added

- **`ValueRenderer`** (`src/components/ValueRenderer/ValueRenderer.tsx`) —
  Atomic (Depth 1). Labeled label/value layout with a hybrid dispatcher:
  zero-config for primitives (`string`, `number`, `boolean`, `null`/`undefined`),
  arrays, plain objects, and pre-rendered JSX; host supplies an optional
  `renderValue?: (v: unknown) => JSX.Element | undefined` to inject domain
  renderers (status badges, candlesticks, epoch-millis dates, etc.). Returning
  `undefined` from the override falls through to the default dispatcher. Object
  rendering recurses through the same pipeline so overrides apply at every
  nesting level. Owns `ValueRenderer.css`. Annotated `Component<ValueRendererProps>`
  for TS2742 / pnpm-portability. Exported types: `ValueRendererProps`,
  `RenderValueFn`.
- **`ChangeRenderer`** (`src/components/ChangeRenderer/ChangeRenderer.tsx`) —
  Depth 2 (Composite). Before/after pair with a directional arrow; both sides
  render through `ValueRenderer` so a single `renderValue` override applies
  consistently to both. Accepts optional custom `arrow` element. Owns
  `ChangeRenderer.css`. Annotated `Component<ChangeRendererProps>`.
- **`CandlestickRenderer`** (`src/components/CandlestickRenderer/CandlestickRenderer.tsx`) —
  Atomic (Depth 1). OHLC box visualization: open/close flanks, high/low stacked
  markers, mean inside the box. Default bullish/bearish coloring via
  `--sui-success`/`--sui-danger`; `getBoxColor` override for custom rules
  (e.g., doji detection). No component imports; owns `CandlestickRenderer.css`.
  Annotated `Component<CandlestickRendererProps>`. Exported types:
  `CandlestickRendererProps`, `Candlestick`.

### Scope decisions

**Decision 1 — Dispatch API shape.** Hybrid: minimal built-in default dispatch
for primitives and plain objects, with a `renderValue` prop as an explicit
extension hook. Ship no opinionated sub-renderers (e.g., status-keyword
detection, epoch-millis-as-date heuristics) — those are domain policies that
belong to the host. Objects on each side dispatch through `ValueRenderer` in
`ChangeRenderer`, which means a single host-supplied `renderValue` applies to
primitive values on both sides AND to nested values inside objects.

**Decision 2 — No sub-renderers upstream.** Downstream's
`String/Number/Duration/Date/StatusBadge` renderers carry
host-specific concerns (smart tooltip hook, alarm-color generation, Luxon
duration formatting, pacific-timezone format strings) that are not generic
enough for an atomic library. `ValueRenderer`'s default dispatcher renders
primitives inline without importing sub-atomics, honoring the "atomics must
NOT import other atomics" rule. Phase 7 can collapse the downstream
renderer files into call sites of `ValueRenderer` with a host-local
`renderValue` that wires in whatever domain atomics the app keeps around
(e.g., a project-local `StatusBadgeRenderer` + `DateRenderer` would stay
downstream as thin renderers; `ObjectRenderer.tsx` goes away entirely).

**Decision 3 — Single v0.9.0 release.** All three components share CSS
conventions (`--sui-*` tokens, label/value grid), ship together as the audit's
Phase 1.6 batch, and have low individual surface. One PR, one review, one
release. No batch chaining.

### Documented divergences

- **`ChangeRenderer` does not replicate downstream `ChangeObjectRenderer`'s per-key
  aligned grid.** When `before`/`after` are objects, each side renders through
  `ValueRenderer`'s default key/value entry list — the key-level diff (added /
  removed / changed / unchanged highlighting) remains a domain concern. If
  downstream needs that behavior, it stays as a domain component that
  composes `ValueRenderer` + custom per-key layout.
- **`CandlestickRenderer` does not embed a hover tooltip.** The downstream
  `useSmartTooltip`-based floating panel is host-specific. Callers wrap the
  base in the library `Tooltip` to reintroduce the behavior.

### CSS

- `src/components/ValueRenderer/ValueRenderer.css` — label/value grid, object
  entry list with alternating-row tint, primitive variants.
- `src/components/ChangeRenderer/ChangeRenderer.css` — pair layout, arrow
  styling, opacity-based before/after emphasis.
- `src/components/CandlestickRenderer/CandlestickRenderer.css` — OHLC box,
  absolute-positioned high/low markers, token-driven bullish/bearish fill.

### Component classification

- `ValueRenderer` — **Atomic (Depth 1)**. No component imports; owns CSS.
- `ChangeRenderer` — **Depth 2 (Composite)**. Composes `ValueRenderer`; owns
  its own CSS for the pair layout.
- `CandlestickRenderer` — **Atomic (Depth 1)**. No component imports; owns CSS.

The taxonomy is unchanged — `STYLE_GUIDE.md` already accommodates Depth 2
composites that own CSS for their own layout concerns on top of Atomic children.

### Phase 1.6 sequencing unblocks

These three exports plus `PivotTable` (still outstanding) complete the data
primitives batch. Phase 7 (downstream `renderers/*` migration) can now consume
`ValueRenderer`, `ChangeRenderer`, `CandlestickRenderer` directly from
`solid-ui-components`.

## v0.8.0 — Toast (Phase 1.5)

Wraps `@kobalte/core/toast` into an opinionated toast component plus the
provider atomics needed to host it. Completes the notification surface so
downstream's `amygdala-ui/src/components/toast/Toast.tsx` and the
`Routes.tsx` provider mount can both resolve from `solid-ui-components` at
Phase 8 swap time.

### Added

- **`Toast`** (`src/components/Toast/Toast.tsx`) — Themed toast with four
  variants (`info` | `success` | `warning` | `error`), optional
  `description`, `actions` (array of `ToastAction { label, onClick, variant? }`),
  `duration`, `persistent`. Extends `ToastRootProps` so any kobalte passthrough
  (priority, swipe handlers, etc.) still works. Annotated `Component<ToastProps>`
  for TS2742 / pnpm-portability.
- **`ToastRegion`** / **`ToastList`** — Curried atomics that wrap
  `@kobalte/core/toast`'s `Region` and `List` with baked-in styling. Mount once
  near the app root (inside a `Portal`) and call `showToast(...)` from
  anywhere.
- **`showToast(input)`** — Typed imperative helper. Returns
  `{ id: number, dismiss: () => void }`. Callers pass the same shape as
  `ToastProps` (minus `toastId`, which kobalte injects).
- **`toaster`** — Re-export of kobalte's raw toaster for `update` / `clear` /
  `promise` use cases not covered by `showToast`.
- Exported types: `ToastProps`, `ToastAction`, `ToastVariant`,
  `ToastRegionCurriedProps`, `ToastListCurriedProps`, `ShowToastInput`,
  `ToastHandle`.

### Provider surface decision

Ships a **two-option surface**:

1. `ToastRegion` + `ToastList` curried atomics — the 80% case; zero-config.
2. Raw `toaster` re-export — imperative escape hatch (`update` / `clear` /
   `promise`).

For callers that genuinely need `Toast.Root` / `Toast.Title` /
`Toast.Description` directly (rare — custom layouts, multi-region setups),
`@kobalte/core/toast` is already an installed peer and can be imported
directly. No upstream re-export is needed for that case.

Phase 8's `Routes.tsx` diff becomes a 1-line import swap —
`import { Toast } from "@kobalte/core/toast"` → `import { ToastRegion, ToastList }
from "solid-ui-components"` — plus renaming `<Toast.Region>` / `<Toast.List />`.

### Toaster API decision

Ships `showToast(input)` wrapper (typed to `ToastProps`) **and** re-exports the
raw `toaster` for `clear()` / `update()` / `promise()` edge cases. The wrapper
aligns with the new `Toast` prop shape so callers don't re-type the JSX at each
site; the raw re-export keeps every kobalte capability accessible.

### API divergences from downstream

- `toastId` is typed `number` (kobalte-native), not `string` as the audit
  sketch suggested.
- Variant set is `info | success | warning | error` (audit). Downstream's
  `"default"` maps to `"info"` — Phase 8 call-site rename.
- Action button styling is baked into `Toast.css` rather than composing the
  `Button` atomic (Atomic components may not import other Atomics per
  `STYLE_GUIDE.md`).
- Close-button glyph is inlined as a hardcoded `<svg>` in `Toast.tsx` rather
  than composing the `Icon` atomic — same rationale. Geometry mirrors the
  Icon atomic's `close` outline path so visual weight matches.

### Driving downstream sites

- `amygdala-ui/src/components/toast/Toast.tsx` (base component)
- `amygdala-ui/src/components/Routes.tsx` (`Toast.Region` + `Toast.List` mount)
- `amygdala-ui/src/contexts/VesselTypePromptProvider.tsx` (imperative
  `toaster.show` / `toaster.dismiss`)

### Unblocks

- Phase 8 `toast/` migration + `Routes.tsx` provider swap.

## v0.7.0 — ThemedNumberInput (Phase 1.4)

Rounds out the themed input family with a numeric field. Kobalte-backed
(`@kobalte/core/number-field`) — gets the stepper keyboard semantics, bounds
enforcement, and locale-aware formatting without re-implementing them.

### Added

- **`ThemedNumberInput`** (`src/components/ThemedNumberInput/`) — Themed
  numeric field with stacked increment/decrement triggers. Key props: `value`
  (`Accessor<number | undefined>`), `onChange`, `name`, `label`, `description`,
  `errorMessage`, `min`, `max`, `step?` (default `1`). Friendly `min`/`max`
  names map to kobalte's `minValue`/`maxValue`; all other `NumberFieldRootProps`
  forward via spread. Visual family with `ThemedInput` / `ThemedTextarea`
  (shared paddings, borders, focus ring).

### API divergences from downstream

- Downstream `amygdala-ui/src/components/forms/inputs/NumberInput.tsx` used
  `value?: number | Accessor<number | undefined>` and `onChange?: (value: number) => void`.
  Upstream tightens to `value?: Accessor<number | undefined>` (accessor-only —
  matches the rest of the library's reactive-prop convention) and changes
  `onChange` to `(value: number | undefined) => void` so callers don't need to
  guard on `NaN` when the field is cleared (kobalte emits `NaN`; we normalize
  to `undefined` at the boundary).
- Downstream surfaced `min` / `max` as its own props while the rest of the
  kobalte API was spread; upstream keeps that same friendly surface but
  explicitly `Omit`s `minValue` / `maxValue` from the forwarded kobalte props
  so the two spellings can't collide.

### Driving downstream site

- `amygdala-ui/src/components/forms/inputs/NumberInput.tsx` (sole call site).

### Unblocks

- Phase 5 forms — numeric threshold / bound fields (engine parameters, alarm
  thresholds, sampling rates).

## v0.6.0 — Selection Primitives (Phase 1.3)

Adds unified `Select` and `Combobox` primitives — each folds the single- and multi-mode downstream variants into a single upstream component via a `multiple?: boolean` literal that narrows `value` / `onChange`.

### Added

- **`Select`** (`src/components/Select/`) — Kobalte-backed single + multi select. Key props: `options`, `value`, `onChange`, `label`, `description`, `placeholder`, `id`, `multiple?`. All other `SelectRootProps` are forwarded. Multi-mode trigger renders a comma-joined preview + inline clear button; single-mode uses `disallowEmptySelection={false}`.
- **`Combobox`** (`src/components/Combobox/`) — Kobalte-backed single + multi combobox. Supports freeform creation on Enter via `onCreate`, per-chip removal via `onRemove` (multi-mode), input-change callback via `onInputChange`, and a `showChips` toggle (default `true` in multi-mode).

### Shared behavior

- Both components compose the existing `Icon` atomic (check / chevron-down / close) — no new iconography.
- Both CSS files use only `--sui-*` tokens; structural rules land in `dist/index.css`.
- Both ship in client + server bundles (SSR-safe via `vite-plugin-solid` `ssr: true` + kobalte `noExternal`, matching Tooltip's Phase 1.2 pattern).

### API divergences from downstream

- Single-site `onCreateNew` is renamed to `onCreate` for symmetry with the multi-site contract. Downstream call-site renames happen in a later phase.
- `showChips` defaults to `true` in multi-mode (was downstream-opt-in). Set `showChips={false}` to retain the listbox-only indicator behavior.

### Driving downstream sites

- Phase 5 forms (priority / status / tag pickers)
- Phase 8 `select` / `combobox` / `MultiCombobox` migrations

## v0.5.0 and earlier

See git log for prior history.
