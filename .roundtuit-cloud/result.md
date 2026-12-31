RESULT

**The HUD credit chart itself has not changed yet.** Its page is in the roundtuit app, and this session only had the SUI repository. SUI now has every part that page needs, and the rule is written down. Nothing is merged or released.

## The rule

A chart's height follows its role on the page:

| Role | Use | Height |
|---|---|---|
| Alone on the page | `FillChartFrame` in `PageFillChartBox` in `ScrollingPageShell` | all the room there is, never under 320px |
| Among other panels | `CompactChartFrame` (new) | 180px |
| Card lists | `CompactCard` in `CardGrid`, unchanged | tight at every size |

It is in `docs/agents/design-decision-tree.md` (§ Chart size) and in `CONSUMER_AGENT_GUIDE.md`, which ships to every app in the npm package.

## What it looks like (sample data)

Alone on its page, desktop and phone:

![A chart alone on its page fills a 1280 by 800 window](shots/solo-desktop.png)
![The same chart fills a phone screen](shots/solo-phone.png)

On a dashboard with a card list, desktop and a 320px phone:

![Two compact charts over a tight card list](shots/dashboard-desktop.png)
![The same dashboard at 320px wide](shots/dashboard-phone.png)

Material dark and Material light:

![Compact dashboard in Material dark](shots/dashboard-m3-dark.png)
![Compact dashboard in Material light](shots/dashboard-m3-light.png)

## What changed in SUI

- New `CompactChartFrame`.
- Four charts could not fill a frame, so each has a new variant that does: `FillPaceProjectionChart`, `FillBurndownChart`, `FillCompletionTimeline`, `FillThroughputChart`. The existing charts keep their sizes.
- New factories: `createBurndownChart`, `createCompletionTimeline`, `createThroughputChart`.

## Done when

| Outcome | State |
|---|---|
| HUD credit chart fills its page when alone | SUI parts ready; the roundtuit page is not changed |
| Same chart stays compact in a dashboard | SUI part ready; the roundtuit page is not changed |
| Card lists stay tight | Yes: no card component changed |
| Rule written for every app | Yes in SUI's docs; not on the roundtuit wiki, which this session cannot reach |

## Checks

- Real browser: a plain line chart and the new variants (both `ThroughputChart` modes) filled the page at 1280×800, 1440×1200 and 390×844, and fitted the 180px frame at 320px wide, with no scroll. Sizes were measured in the HUD theme; Material dark and light were checked with the line chart on the dashboard only.
- Full test suite with coverage: 10,068 of 10,068 passed. An earlier run had one failure, a catalog search that the new descriptions crowded out; shorter descriptions fixed it.
- Typecheck (library and dev), lint, health ratchet, showcase coverage, execution coverage, catalog check and bundle budget: all passed.

## Next steps

1. Merge this branch and release SUI.
2. In roundtuit, update SUI. Put the credit chart in `FillChartFrame` on its own page and in `CompactChartFrame` on a dashboard. If it is a `Chart`, give it `fill`; without that, the frame grows and the chart does not.
3. Post this text on the design wiki:

> **Chart size follows the page role.** `size = alone on the page ? all the room there is : the least that is still clear`. Alone: `FillChartFrame` in a `PageFillChartBox` in a `ScrollingPageShell`. Among other panels: `CompactChartFrame` (180px). The chart is the same in both and always fills its frame. Every box above a filling chart needs a definite height, or the chart collapses to nothing. Card lists stay tight at every size: extra room shows more cards, not taller ones. (Peter, 2026-12-31, roundtuit #876)
