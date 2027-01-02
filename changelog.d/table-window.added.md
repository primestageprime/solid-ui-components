- `BaseTable` (every table variant, `TreeTable`, `SectionTable`,
  `FilterableTable`) and `SelectableTable` draw only the rows near the visible
  part once a table has more than 100 rows, so 10,000 rows scroll, sort and
  update without delay. Nothing to set. Focus, selection, drag, printing and
  screen-reader row counts still work; column widths only grow while scrolling.
  Rows off screen are not in the page, so the browser's find-in-page does not
  see them, and a test with a `ResizeObserver` stub should not expect them.
