- `LevelsTimeline` on a plot lock picks the day whose cell is under the pointer,
  the same day as the lead chart. The left half of each day's cell picked the day
  before, for a hover and for a click. A `pickAt` strategy now receives that day.
  A chart without a lock behaves as before.
