- The hover card of `CashflowCompareCard` stays inside the chart with any number of
  lines. When the rows do not fit, it keeps the line nearest the pointer, the levels,
  and the lines next to it by balance. It ends with "and N more".
- Its rows are in order of balance, the highest first, and it keeps one width on a chart.
- `CashflowScrubChart` passes `renderHoverTooltip` a third argument, `HoverTooltipRoom`:
  the height the card can take, the pointer's y, and the y of a balance.
- New variants: `WidthKeeperBox` and `NoWrapFigureSublabel`.
