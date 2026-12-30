RESULT

Component text and lines now read in Material light. Cyan and Material dark look the same as before.

## What changed
- **Material light declares the names that components were reading.** 19 names, such as `--sui-text`, `--sui-bg` and `--sui-cashflow-marker`, now point at the theme's own roles. The list is `LIGHT_INK` in `src/themes/m3/generate.ts`. The dark themes declare none of them, so each component keeps its old colour there.
- **Fixed whites are now fallbacks.** Work progress cards, the animated swimlane chart, a notification's hover and a failed chart's overlay had colours made for a dark page written straight into them.
- **The check is stricter.** `undefinedTokens.test.ts` already existed, but it listed these names as known faults and read only stylesheets. It now reads code too, and it also fails when a light theme lands on a fixed colour. I planted a bad name in a stylesheet and one in code, and it caught both.
- Two dead names are gone (`--sui-mono`, `--sui-space-md`). The design systems are regenerated and a changelog fragment is added.

## Evidence
- **Material light:** text under 4.5:1 fell from 38 places to 0 on the work progress card page and from 11 to 0 on the swimlane page. The cash flow chart's "Low case" label went from 1.9 to above 4.5. Checkbox labels already took the page's colour in the gallery; they now name it.
- **Cyan and Material dark:** I compared the computed colours of about 240,000 elements over 323 showcases before and after. The only differences were animation frames and element timing. The last small edits were rechecked on 17 showcases, or keep the same fallback value.
- **Passed:** full suite (10,248 tests), lint, both typechecks, health, build and bundle budget.

## For an owner to look at
- **Three new optional names**, under the guide's rule on adding tokens: `--sui-text-quiet`, `--sui-chart-edge-share` and `--sui-wpc-closed-opacity`. Only a light theme needs them. `default.css` is unchanged, so Thorcasting's theme tuner needs nothing.
- **`--sui-bg-base` stays allowed**, although no theme defines it: `COMPONENTS.md` offers it to apps as an override, and every read falls back to a theme colour or to transparent.

## Still weak in Material light
- The selected day's amount in the cash flow strip is 3.8:1 (cyan is 3.3:1).
- Disabled controls stay dimmed, as in every theme.
- Some gallery pages set their own pale colours: the two swimlane intros, a yellow result value, and three demo cash flow lines. The library is not at fault there.

## Limits of the check
- The colour audit measured text at rest. Hover popovers and lines were checked by theme colour pairs, and by eye on some pages.
- The hook refused the memory tools, and Veronica's persona file is not installed in the cloud container; I worked from the copy in the brief.

Branch only: no pull request, and nothing pushed to `staging`.
