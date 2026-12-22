- On a touch screen, a small icon button, a small primary button, a bar button, and
  the triggers of PopoverMenu and Picker take a tap over up to 44x44px. The drawn
  size and the layout do not change, and a mouse sees no change. An area never
  takes a tap that another control had: it grows at most 8px sideways and stops at
  the next control. A container that knows its room states it with
  `--sui-touch-height` or `--sui-touch-left/right/top/bottom`.
