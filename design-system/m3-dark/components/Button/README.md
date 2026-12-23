# Button

Default button — standard, no-emphasis action (the no-variant baseline)

## Exports shown in the preview

| Export | Summary |
| --- | --- |
| `DefaultButton` | Default button — standard, no-emphasis action (the no-variant baseline) |
| `PrimaryButton` | Primary button — default size |
| `SecondaryButton` | Secondary button — neutral/supporting action |
| `DangerButton` | Danger button — default size |
| `WarningButton` | Warning button — amber-informational, distinct from danger |
| `GhostButton` | Ghost button — default size |
| `OutlinedButton` | Outlined button — transparent fill, accent border + text |
| `SmallButton` | Small button — compact, no variant baked. |
| `SmallPrimaryButton` | Small primary button — compact primary action |
| `LargePrimaryButton` | Large primary button — prominent primary action |

## Use

```tsx
import { DefaultButton, PrimaryButton, SecondaryButton, DangerButton, WarningButton, GhostButton, OutlinedButton, SmallButton, SmallPrimaryButton, LargePrimaryButton } from "@primestageprime/solid-ui-components";
```

Import curried variants from the package root. Do not import a base
component or call a `create*` factory at a call site.

Source: `src/components/Button`. Props: the family's `*DataProps` type in that folder.
More variants: `npm run find -- "<need>"` or `catalog-index.md`.
