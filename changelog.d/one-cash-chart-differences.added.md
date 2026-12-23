- `CashflowCompareCard`: `differences` (`DayDifferences`) draws a strip under the chart with a
  bar for each day's difference and a legend. The strip has the chart's own days, and a
  pointer on either one reads the day on both.
- `VarianceStrip`: `litX` lights one bar.
- `createPlotLock`: `fullScreen: "together"` keeps the charts of one card in line in full screen.
- `ScrubChart`: the render context has `liveReadoutIndex`, the cell under the pointer or the day
  that another chart on the plot lock hovers.
