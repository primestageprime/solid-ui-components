# Scenarios, Material 3: SUI prototype

The source of the claude.ai artifact "Scenarios, Material 3 (SUI components)".
One page over SUI's live bundle (`window.SUI`). Every part is an extant SUI
component, or a marked placeholder (`GapBox`) that SUI builds later. No page CSS.

Files:
- `index.html`: loads React, htm, `sui/bundle.js` and `sui/bundle.css`, then the page.
- `builders.js`: the five mock builder tabs (charts and Changes panels).
- `app.js`: the page.

`sui/` is not kept here. Build it with `npm run design-system` and copy
`design-system/all/components/bundle.js` and `bundle.css` into `sui/`.
