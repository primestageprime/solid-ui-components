- `OutcomeCards`, `ChoiceCards` and `AssemblyTree` keep each item by its `id`.
  A page that passes a new list no longer replaces the card or button that has
  the keyboard.
- `TreeTable`: a row keeps its element when it opens, closes or gets new data,
  so its chevron keeps the keyboard. `BaseTable` reads `rowDrag` and `rowDrop`
  live.
