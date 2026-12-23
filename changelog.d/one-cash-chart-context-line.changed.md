- A chart line with the tone `context` is thinner and has shorter dashes in every theme: 1.25px,
  dash 3, space 2 (before: 1.6px, and 5 4 or, in Material 3, 6 4). This changes every
  `CashflowScrubChart`, `CashflowChartCard` and `CashflowCompareCard` that draws such a line.
  The new token `--sui-chart-context-line` sets the thickness, as `--sui-chart-context-dash`
  sets the dashes.
