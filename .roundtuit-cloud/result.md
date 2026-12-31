RESULT

The library can now draw a filling bucket and a share bar with a target mark. Both are on the branch, not merged or released.

**Not done**

- **Profit First page:** it still has the plain bars. It lives in the Thorcasting repository, which I can't reach from here. It can take the two pieces once they are in a SUI release or on SUI `staging`.
- **Match with the wiki drawing:** not checked. I can't reach the wiki, and this repository holds no copy of the mock. The bucket's look is my own design.

**Needs an owner's yes before merge: two new components**

1. **`AccentFillVessel`**
   - What is missing: no SUI piece draws a shape that fills upward to a level.
   - Who uses it: Thorcasting's Profit First page.
   - Why not a variant: `StackedProgressBar` fills a plain rectangle, and `RingChart` is a ring.
2. **`AccentTargetShareBar`**
   - What is missing: no single bar carries a mark at a target.
   - Who uses it: Thorcasting's Profit First page.
   - Why not a variant: `StackedProgressBar` cuts off anything taller than itself, so the mark would not show past the bar. `ShareBarList` scales to its largest part, not to 100%.

**How they work**

| Piece | Props | Scale |
|---|---|---|
| `AccentFillVessel` | `label`, `level`, `capacity`, optional `valueText` | The floor is 0 and the rim is `capacity`. Give buckets the same capacity to compare them by height. |
| `AccentTargetShareBar` | `label`, `actual`, `target` (percent of the whole) | Always 0 to 100%. |

A bucket over its capacity looks the same as a full one. Only the screen-reader text keeps the true figure, so the page should print the amount beside it.

**What passed**

- Full test suite: 10,075 tests, 18 of them new.
- Lint, both type checks, health, catalog, showcase coverage, library build and bundle budget.
- Visual check in all five themes. I also looked at screenshots of each theme at 320 and 1280 px: nothing overflows, and the mark shows on the fill, on the empty track and at both ends.

**Finder:** a search for "actual share against target bar" still lists `ShareBarList` variants above the new bar. Search by name, or read its `COMPONENTS.md` entry.

Branch: `claude/roundtuit-859-mybgctgb`. The gallery pages are `fill-vessel` and `target-share-bar`.
