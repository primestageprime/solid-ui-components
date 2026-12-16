- `StackedTimelineChart` takes `plotLock`, and `SlotStackChart` takes
  `lockedTime`: both draw on a plot lock's day cells and ticks, so they line up
  under a `CashflowScrubChart` on the same lock. New helpers `dayCellDomain`,
  `lockedXTicks`, `periodCalendar` and `joinLockedAxis`.
