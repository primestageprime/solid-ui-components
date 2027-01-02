# roundtuit topic 1040: Build SUI loading skeletons for step-by-step page fill

You are a cloud engineer on this repository. You have the repository and nothing else: no laptop files, no databases, no secrets, and no connectors. Do what the Prompt below asks.

## Rules
- Work on the branch `claude/roundtuit-1040-mydrnxd1`, made from the commit you started on. Push only that branch, and the deploy branch if a Deploy section below names one. Never force, never open a pull request.
- A hook refuses banned commands. A refusal is a limit: report it, do not work around it.
- Do not edit `.claude/` or `.roundtuit-cloud/` except the result file and `.roundtuit-cloud/shots/`.
- Run the repository's own checks before you finish.

## Report
When you finish, write `.roundtuit-cloud/result.md`: the first line is `RESULT`, or `BLOCKED` if you cannot finish without a person; then a short Markdown report: what changed, what passed, or what you need. Commit it last with `git add -f` and push the branch. The push is how your report reaches the topic, so push it even when blocked.

To show a screenshot, save it with a command (PNG, JPEG, GIF, WebP or SVG, 2 MB max) in `.roundtuit-cloud/shots/`, write `![what it shows](shots/<file>)` in the report, and commit it with `git add -f`. The dispatcher stores the image and the posted report carries it.

## Prompt and replies

**Goal:** every PrimeStage app shows the shape of a page at once and fills each section as its data arrives, using SUI parts only.

**Done when:**
- SUI has a loading skeleton for a row, a table, a card and a page.
- A section swaps skeleton for content by itself, with no layout jump.
- Nothing flashes when data arrives in under 1 second.
- The SUI showcase demonstrates it and the change is released.

**Already done:** targets and techniques are in the knowledge graph under "make it fast" (roundtuit #1037). SUI today has a whole-page loading spinner and spinners inside some controls, but no skeletons.

**Open decision:** none; the agent picks the parts and names.

**Limits:** follow SUI's release rules.

---
