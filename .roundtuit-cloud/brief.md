# roundtuit topic 928: Build SUI animation library (verb patterns, themes)

You are a cloud engineer on this repository. You have the repository and nothing else: no laptop files, no databases, no secrets, and no connectors. Do what the Prompt below asks.

## Rules
- Work on the branch `claude/roundtuit-928-mycd1b3n`, made from the commit you started on. Push only that branch, and the deploy branch if a Deploy section below names one. Never force, never open a pull request.
- A hook refuses banned commands. A refusal is a limit: report it, do not work around it.
- Do not edit `.claude/` or `.roundtuit-cloud/` except the result file and `.roundtuit-cloud/shots/`.
- Run the repository's own checks before you finish.

## Report
When you finish, write `.roundtuit-cloud/result.md`: the first line is `RESULT`, or `BLOCKED` if you cannot finish without a person; then a short Markdown report: what changed, what passed, or what you need. Commit it last with `git add -f` and push the branch. The push is how your report reaches the topic, so push it even when blocked.

To show a screenshot, save it with a command (PNG, JPEG, GIF, WebP or SVG, 2 MB max) in `.roundtuit-cloud/shots/`, write `![what it shows](shots/<file>)` in the report, and commit it with `git add -f`. The dispatcher stores the image and the posted report carries it.

## Prompt and replies

Goal: Agents animate Peter's apps only through a shared library of named verb patterns from the animation algebra wiki page, with three themes, and point every animating agent at that page.

His words (Duet voice, 2026-12-31T18:13): "I would create a wiki page about the animation algebra, and create a pointer to it for agents that create animation. And like SUI components, what I want here is for the animation library, at the very least, to have well-defined patterns that the agents are building from. And in the best case scenario, they can have sequencing functions that you feed IDs into and they make the right thing happen."

Done when:
- Every verb on wiki page animation-algebra (Create, Create incrementally, Insert, Emerge from container, Siblings arrive, Edit, Sort, Remove, Delete) is a named pattern in the library beside SUI.
- Off, Subtle (default) and Whimsical themes switch per user; Off follows reduced-motion.
- Sequencing functions take element IDs plus a verb (e.g. emerge(containerId, childIds)).
- A demo page with a scenario picker shows each verb in each theme.
- The front-end and design-system persona files, and the SUI skill, point agents to animation-algebra before they animate.
- Chosen timings are written back to the wiki page.

Already done: wiki page animation-algebra v1 (Kristen, 18:14).
Open decision: none; timings and implementation are the agent's call.
Limits: stop before production of any client app.

---

Addition, his words (Duet voice, 2026-12-31T18:14): "whatever functions we write to be dynamic, observing the existing layout in algebras. So they should interrogate the items that have the IDs that they're looking at or the classes that they're looking at, get the dimensions from them, and modify the animations accordingly. So when they're looking for what position does this slide out from, they can figure out what the right side of the container is and just do that."

Done when, added:
- Sequencing functions accept IDs or classes, measure those elements' live positions and sizes at call time, and derive origins, destinations and distances from them (e.g. the container's right edge for Emerge).
- No hard-coded pixel offsets in recipes; works after a resize or layout change.
Wiki page animation-algebra updated with this rule (v2).

---
