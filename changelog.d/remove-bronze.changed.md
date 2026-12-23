- **BREAKING: the Bronze and Bronze (dark) themes are gone.** `themes/bronze.css`,
  `themes/bronze-dark.css` and the theme ids `bronze` and `bronze-dark` no longer
  exist. Use `m3-light` or `m3-dark`. A browser that saved one of the old ids
  falls back to the app's own default. Before an app takes this version it must
  drop its own references: bookclub-ui imports `bronze.css`, thorcasting-ui and
  dside-ui offer both in their theme pickers, and thorcasting-ui's theme tuner
  checks itself against `bronze.css`.
