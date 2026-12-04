- `PopoverMenu` opens its panel above a `Modal` overlay. The panel's z-index
  goes from 100 to 1100, the value the other popovers use, so a menu inside a
  modal no longer opens under the overlay.
