# Gap analysis: Thorcasting SimpleFIN accounts page (2026-12-02)

The page is `/simplefin/accounts` in `thorcasting-ui`
(`src/components/screens/simplefinAccountsScreen.tsx` and
`simplefinAccountsParts.tsx`). Today it draws every piece with inline styles.
This table maps each piece to SUI. The rules are the SUI rules: zero-config
call sites (data and handlers only), minimal variant surface, layout purity,
find before build.

`npm run find` evidence is the top hit for a plain-text need. A "below band"
hit is a weak match.

| # | Piece | `npm run find` evidence | Verdict | Consumer imports |
|---|---|---|---|---|
| 1 | Headline figure: label, 40px figure, signed delta line | "kpi metric stat value with delta" → `MetricCard` (a centred, bordered card; no delta line). "percent change positive negative" → `ChangeRenderer` (before → after, not a signed line). | **New** `StatHeadline` (Depth 3) on new Text variants `HeadlineFigure`, `ChangeLine`. | `StatHeadline` |
| 2 | Proportion bar with legend, owed class as danger text | "proportion bar segments with color legend" → `SegmentBar` (an SVG mark that needs a chart box), `Legend`, `StackedProgressBar`. No pair of bar and legend. | **Upgrade** `StackedProgressBar` (factory, `ProportionStrip`, `ThinProportionStrip`) and `Legend` (item `tone: "danger"`). **New** `ProportionBar` (Depth 2). | `HeadlineProportionBar` |
| 3 | Account tile with 4px class edge and holdings strip | "account card with balance institution and colored left edge" → `ExtractionBoard`, `EpisodeCard`, `StatusCard`: none is a balance card. `CardSurface` has no edge. | **Upgrade** `Surface` (`edgeColor` data prop). **New** `BalanceTile` (Depth 3) on `CompactProportionBar`. | `BalanceTile` |
| 4 | Tile grid, auto-fill, min 300px | "auto fill card grid" → `ProductGrid` (a product grid). `CardGrid` family in Layout. | **Use as is**: `LooseFillCardGrid` (auto-fill, 280px, 8px gap). | `LooseFillCardGrid` |
| 5 | 80px area chart, range pills, caption, fallback | "small area sparkline with range pills" → `BandedSparkline` (64px, band chart), `Sparkline` (line only). | **Upgrade** `Sparkline` (`area`, `createSparkline`, `AreaSparkline`). **New** `RangedSparkline` (Depth 2) with `SegmentedControl`. | `RangedSparkline` |
| 6 | "Accounts \| Funds" switch | "two option segmented switch" → `SegmentedInput`, `SegmentedControl`. | **Use as is**: `SegmentedControl` (options, value, onValueChange are data). | `SegmentedControl` |
| 7 | Expandable fund row with parts bar and detail lines | "expandable row with stacked bar and detail lines" → `TreeTable` (a table hierarchy). `CollapsiblePanel` is a side rail, not a row. | **New** `BreakdownRow` (Depth 3) on new `BreakdownRowGrid`, `BreakdownLinesStack`, `RowToggleButton`, `FlushCardSurface`. | `BreakdownRow` |
| 8a | Colour-dot legend item | "color dot legend item" → `Legend`. | **Use as is**: `Legend` (square swatch, not a round dot). | `Legend` (inside the composites) |
| 8b | Signed percent coloured by sign | "signed percent colored by sign" → no match (chart legends). | **New** `SignedText` (Depth 2): `SignedChangeLine`, `SignedShare`, `toneOfSign`. | `SignedShare` |

## Not built

- No domain composite for the whole page. The page layout is the consumer's
  composition of the pieces above with Layout variants (`SpacedStack`,
  `LooseFillCardGrid`).
- No round-dot swatch for `Legend`. The square swatch is the SUI legend mark.
  Add a dot only if the owner asks for it.
- No hover titles on bar segments. `StackedProgressBar` draws none.

## Snaps

The consumer's off-scale gaps snap to the Stack/Row scale (STYLE_GUIDE
ruling 2): tile lines 4–6px → `xs`, bar-to-legend 8px and 6px → `sm`, grid
gap 12px → `sm` (`LooseFillCardGrid`).
