- **`PairedMutationSliders`**: in a card that is too short, the unit under each
  slider no longer runs into the summary line. The pair keeps the height of its
  content, and the card scrolls. The new `FloorStretchRow` in `Layout` does this.
- **`AssemblyTree`**: a row keeps room only for the buttons it has, so its name
  gets the rest of the line. A date in a name never breaks over two lines.
