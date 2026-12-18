# Solid UI Components — design systems

> **Generated.** `npm run design-system` writes this folder from the source. Do not edit a file here. See `docs/design-system.md`.

SUI has one design system per theme. Each folder below is complete: tokens, brand book, component previews and one stylesheet. All themes share the same components and the same rules for building with them. They differ in colours, fonts, shape, and the component rules a theme restyles.

Apps let the user switch theme, so a screen must work in every theme. Design in one theme, then check it in the others.

| Theme | Mode | Description | Folder |
| --- | --- | --- | --- |
| Default | dark | Default Theme — Clean/Standard Tokens | [`default/`](default/README.md) |
| HUD | dark | HUD Theme — Sci-Fi Interface | [`hud/`](hud/README.md) |
| Bronze | light | Bronze Theme — Light, Serif, Friendly | [`bronze/`](bronze/README.md) |
| Bronze (dark) | dark | Bronze Dark Theme — Dark, Serif, Friendly | [`bronze-dark/`](bronze-dark/README.md) |
| Colorblind-safe | dark | Colorblind-Safe Theme — red/green deuteranopia & protanopia friendly | [`colorblind/`](colorblind/README.md) |
| Material 3 | light | Material 3 Theme — M3 colour roles from seed #6750a4 | [`m3-light/`](m3-light/README.md) |
| Material 3 (dark) | dark | Material 3 (dark) Theme — M3 colour roles from seed #6750a4 | [`m3-dark/`](m3-dark/README.md) |

The theme list comes from `src/themes/manifest.ts`. A theme registered there gets a folder at the next `npm run design-system`.
