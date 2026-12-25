- Every number and money field refuses a typed or pasted letter, commits its
  text on Enter before a form reads it, moves only the caret on Home and End
  (also with bounds), and never changes on a mouse-wheel tick.
- **Breaking:** the `changeOnWheel` and `allowedInput` props are removed from the
  number and money fields. Delete `changeOnWheel`: the wheel never changes a value
  now. In place of `allowedInput`, use the field that takes those characters:
  `WholeNumberInput` (digits), `SignedWholeNumberInput` (digits and a minus),
  `DecimalNumberInput` (digits and a point), or `AmountInputByScale` (money).
