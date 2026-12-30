RESULT

**The swimlane charts now read in Material light. Cyan and Material dark are unchanged.**

## What changed
- The charts fixed white text and lines, plus black parent cards and popovers. Those colours now come from five tokens (`--sui-swimlane-text`, `-text-soft`, `-line`, `-fill`, `-raised`), and the old value is the fallback.
- Only Material light sets the tokens.
- This covers `SwimlaneChart` (also exported as `AnimatedSwimlaneChart`), `SwimlaneChartStatic` and `LinearFlowSwimlaneChart`. The last two had the same invisible collapsed count.
- Added a contrast test, a changelog line and the regenerated `design-system/` folders.

## What passed
- Material light: text is at least 4.5:1 and lines at least 3:1. Before, they were 1.0 to 2.5.
- Cyan, Material dark, Default and Colorblind-safe: pixel-identical with the old and new chart styles, on all three swimlane showcases.
- Full test suite (10,082 tests), both typechecks, lint, health, catalog, showcase coverage, bundle budget, and visual QA on the three showcases.

## Not in this change
- `--sui-text` is a name that no theme defines, so other parts that read it fall back to a near-white in light: `WorkProgressCard` text and some `Chart` lines. This is worth its own topic.
- The intro paragraph on two swimlane gallery pages is still near-white in light. It is demo text, not the library.

## Release
Not on `staging` yet. The work is on `claude/roundtuit-730-mya9v9ot` only, as the brief asked, and needs to go there to join SUI's next batch.
