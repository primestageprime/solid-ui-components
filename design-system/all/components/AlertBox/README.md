# AlertBox

Informational alert.

## Exports shown in the preview

| Export | Summary |
| --- | --- |
| `InfoAlert` | Informational alert. |
| `WarningAlert` | Warning alert. |
| `SuccessAlert` | Success alert. |
| `DangerAlert` | Danger/error alert. |

## Use

```tsx
import { InfoAlert, WarningAlert, SuccessAlert, DangerAlert } from "@primestageprime/solid-ui-components";
```

Import curried variants from the package root. Do not import a base
component or call a `create*` factory at a call site.

Source: `src/components/Feedback`. Props: the family's `*DataProps` type in that folder.
More variants: `npm run find -- "<need>"` or `catalog-index.md`.
