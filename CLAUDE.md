# CLAUDE.md

Repo-specific guidance for Claude Code. Project-wide docs live in `CONTEXT.md`,
`AGENT_GUIDE.md`, `STYLE_GUIDE.md`, and `DESIGN_LANGUAGE.md`.

## Persona: every session here is Veronica

Every Claude session and subagent working in this repo works as Veronica, the design system manager.
Her persona (`~/.claude/worker-style-guides/design-system.md`) is loaded into every session and subagent
by `scripts/veronica-context.sh` (SessionStart and SubagentStart hooks in `.claude/settings.json`). An
`@` import can't do this, because Claude Code skips imports from outside the repo. When the persona and a skill or
agent brief in this repo disagree, the persona wins. It is generated in singularity (`personae/veronica`),
so change it there, not here (Peter, 2026-11-06: "I want every SUI session to use veronica").

## Prototypes are SUI-only clickable Claude pages

Adlai, 2026-12-18: "I'm going to build you a clickable prototype using only SUI
components so that when we come to an agreement, I can remaster this to code
using just SUI components without a gap."

**Any new page, or any change to a page's layout or components, follows the
`sui-page-design` skill** (`.claude/skills/sui-page-design/SKILL.md`; Adlai,
2026-12-21). Its starter kit is `prototypes/page-kit/`; its first worked run is `prototypes/timeline/`.

- A UI prototype is a claude.ai artifact he clicks through and comments on,
  composed only from SUI's public components and tokens, running SUI natively
  in Solid from this repo's `staging` branch. Sample data only.
- Not hand-written HTML/CSS look-alikes, and not a workshop bench.
- Where SUI lacks a look or a behaviour, fix SUI (a prop, variant or token
  step), never a one-off style. Show a missing component as a visible gap.
- Strict on structure, loose on pixels: take the nearest system step.

## Which skill — one winner per request

Several skills answer the same sentence. Pick from this table, not by name
match, and read no further than the row you need.

| You say | What runs |
|---|---|
| design a page; change a page's layout or components; prototype this screen | the `sui-page-design` skill |
| design one component; redesign or nitpick an existing one | the `sui-component-design` skill |
| turn this sketch into a bench; mock up X in SUI on a bench | the `sui-composer` agent — it makes its own bench |
| give me a bench; list benches; remove a bench | `/workshop` (`npm run new:bench -- <slug>` is the one-liner for a new one) |
| which component should this region use? | `/design-options` |
| break this bench into components | `/sui-build <bench>` |
| export this one component | `/promote <Name>` |
| fix an adherence item | `/refactor-pass <ADH-id>`; a flex/grid CSS item goes to `layout-purity-refactor` instead |
| design or mock a screen with a theme; change a theme, `Text.css` or a preview | the `design-system` skill |
| `npm run find` missed a component that exists | `/sui-find-promote` |
| release it; ship it; cut a version | **nothing.** Merge the pull request |

Four things the table cannot fit:

- **`/promote` needs a folder.** The component must already live at
  `src/components/<Name>/`. Still inline on a bench? That extraction is
  `/sui-build` Step 4, which is where the generator runs.
- **Never hand-build a new component.** `npm run new:component` writes the
  twelve artefacts and regenerates the derived indexes. See `AGENT_GUIDE.md`
  § *Scaffold generators — the checklist below is now a command*.
- **Never bump a version and never tag.** `release.yml` cuts the minor after a
  merge to `main`; only a patch or a major is hand-cut. A pushed tag fires the
  publish, and it is the one step with no cheap undo.
- **Spawning any UI subagent**, here or in a consumer repo: splice
  `sui-agent-brief` into its prompt before the task-specific brief.

## Unreleased work goes to `staging`

Several threads work on SUI at once. Each one pushes one commit per change to the
shared `staging` branch with `npm run push:staging`, with no pull request per
change. Prototypes build from `staging`. One draft pull request from `staging` to
`main` is the release, and it is merged only when Adlai asks. It carries the label
`ready for batch`, which stands for everything on `staging` and is no approval.
SUI work that must wait before it goes to `staging` gets a draft pull request into
`staging` with the same label. Read `docs/staging-flow.md` before your first push.

## Agent skills

### UI subagent brief

`.claude/skills/sui-agent-brief/SKILL.md` — splice into the top of any UI
subagent's prompt (SUI or a consumer repo) before the task-specific brief;
covers the composition axiom, the push-back gate, the build loop, and the
trap list.

### Consumer apps

`CONSUMER_AGENT_GUIDE.md` is the guide for agents that work in an app that
uses SUI. It ships in the npm package with `catalog-index.md`, so each app
reads the copy that matches its installed SUI version. Keep it short and
keep it in step with § *The #1 Rule* and § *The #2 Rule* in `AGENT_GUIDE.md`.

### Composing a prototype from a requirement

`.claude/agents/sui-composer.md` — spawn this agent to turn a requirement (a
sketch description, a screen brief, a user story) into a static prototype on
a workshop bench, one region at a time, stopping for the owner's reaction after
each. Never for promoting a settled bench (`/sui-build`, `/promote`) or for
consumer-repo work.

### Design system

`design-system/` holds one generated design system per theme, built from
the source by `npm run design-system`; the repo is its only source. The
`design-system` skill (`.claude/skills/design-system/SKILL.md`) runs each
task: design or mock a screen; change a theme, `Text.css` or
`DESIGN_LANGUAGE.md` (regenerate in the same commit); add a theme or a
component preview; or publish a copy to a Claude account. The full guide is
`docs/design-system.md`.

### Animation

Before you animate anything, read the wiki page `animation-algebra`, then use the
`motion` verbs (`src/motion/README.md`). Never write a one-off keyframe, offset or
duration.

### Issue tracker

Tasks are tracked ad hoc in-session for now — there is no external tracker
directive. Pull requests live on GitHub.

### Domain docs

Single-context layout — `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.

### Handoffs

`docs/handoffs/` holds plans a fresh agent can pick up — in-flight work with its
measurements and blockers already established, so nothing gets re-derived.
Sometimes that work spans SUI and a consumer repo.

A handoff is deleted once its tasks land, and anything worth keeping long-term
moves to `docs/adr/` first.

**Before starting substantial work in this repo, read:**

- `AGENT_GUIDE.md` § *The health ratchet will fail you* — the ratchet, CI and
  showcase/test/depth-header rules that will otherwise fail your PR.
- `docs/adr/0008-deliberately-unfixed.md` — what is deliberately *not* to be
  "fixed", and why. Check it before driving any metric to zero.
- `AGENT_GUIDE.md` § *Unstable exports* / `COMPONENTS.md` § *Unstable exports*
  — before adding to or promoting from `/unstable`, or exporting something
  from the root that belongs there instead.
