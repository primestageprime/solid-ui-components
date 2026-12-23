- `CashflowCompareCard` compares any number of lines. `ComparedLines` gains `none` (every
  line grey) and `many` (three or more, each in its color), and a pair can carry `others`.
  `compareSelected` and `toggleSelected` make it from the selected ids. `all` is
  deprecated and is drawn as `none`.
- `CashflowCompareCard` reads the chart for the reader: the highest and the lowest line and
  how far apart they are, the place of the one that is selected, or the gap of a pair. It
  reads the last day, or the hovered one.
