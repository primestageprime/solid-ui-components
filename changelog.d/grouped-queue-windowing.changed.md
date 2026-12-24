- `GroupedBucketQueue` draws only the rows near the visible part when more than
  100 rows are open. With 1,341 rows, a toggle or a selection takes about a
  fifth of the time. Callers change nothing. The browser's own find sees only
  the drawn rows, so put a filter above a long list.
