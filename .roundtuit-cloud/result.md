RESULT

# Loading skeletons: built and tested, not released yet

Three of the four outcomes are met. The release still needs a push to `staging` and then Adlai's yes. My limits allow neither step: I may push only this branch, and may not open a pull request.

## What changed
- **`LoadingSection`** (and `FillLoadingSection`, for panels that scroll inside) shows a skeleton until its own `data` arrives, then swaps by itself. A refetch leaves the old content up.
- **Skeletons:** `RowSkeleton`, `TableSkeleton`, `FieldTableSkeleton`, `CardSkeleton`, `PageSkeleton`, and the bars they are made of.
- **Showcase:** the `LoadingSection` page loads a sample page in 0.3 s or one section after another. Each other part has its own page.

Card frames and table headers show at once. The grey bars wait 1 second, then fade in.

## Measured in a browser (HUD, Material 3 light and dark)
| Check | Result |
|---|---|
| Layout shift, in both load orders | 0 |
| Bars seen when data arrives in 0.3 s | none |
| First bar seen when data is slow | 1.03 to 1.04 s |
| Reduced motion (HUD only) | same 1 second wait, no fade |

![At once: frames and headers, no bars](shots/hud-1-frame.png)
![After 1 second: the bars](shots/hud-2-skeleton.png)
![Loaded: nothing moved](shots/hud-4-loaded.png)
![Material 3 light, filling step by step](shots/m3-light-3-filling.png)
![Material 3 dark](shots/m3-dark-2-skeleton.png)

## What passed
Lint, both typechecks, health, and all 10,086 tests pass on the final code. Build, bundle budget, execution coverage and visual QA passed before a last change to docs, tags and comments.

## To use it
- Give a skeleton the number of rows you expect. A section never gets shorter, but it grows if more rows arrive.
- `TableSkeleton` needs a made-up `sample` row. The real cells draw it under the bars, so heights match. Plain bars left each row 1px short.
- After the swap a `LoadingSection` skeleton stays in the page, unseen, to hold the height. Tests should find text by role. `FillLoadingSection` removes it.

## To release
1. Cherry-pick the two commits before this report onto `staging`, then `npm run push:staging`. I tried it in a throwaway copy. Four files conflict (`COMPONENTS.md`, `dev/main.css`, `dev/main.tsx`, `src/index.ts`), because both sides add at the end: keep both. In `dev/main.tsx`, put back the `},` and `{` between the two lists. The tests for these parts, tables, themes and the finder passed there, and so did health. Its typecheck had errors only in `src/handGestures`, because `@mediapipe/tasks-vision` was not installed here.
2. The catalog index then has 5 characters left of its 80,000 budget, so the next component will need a trim or a higher limit.
3. Adlai approves the release pull request.

No app uses these parts yet. Each app needs the new version and its own sections wrapped.

## Not available here
Veronica's persona file is not installed in the cloud container, and the knowledge graph ("make it fast") was not reachable. I used the repository's own design rules and the targets in the brief.
