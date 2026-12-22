- **A picked accent button keeps its width in Material 3.** `Button`'s accent and
  danger tones had a fixed weight of 500, but a Material 3 button at rest has 600,
  so a picked chip in `GroupedChipPicker` got narrower and its row moved about
  1px. Both tones now take the theme's `--sui-btn-weight`. The other themes do not
  change.
