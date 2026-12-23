- `CashflowCompareCard`: a balance in `ForecastLine.balancesCents` can be `null`, for a day
  without one, such as each day before a forecast was made. The line is not drawn there,
  and the y-axis, the readings, the gap and the hover card leave the day out. Where one
  line of a pair has no balance, the pointer reads the other one alone.
- `CashflowScrubChart`: a `null` in `balanceLineCells` breaks the chart's own line.
