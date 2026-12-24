---
name: sui-component-design
description: Use to design one new SUI component or redesign an existing one with the developer ("redesign these cards", "we need a part that does X", "nitpick this component"), before it is built or changed. Starts from the component's constraints, one question at a time, then live versions in the workshop, then hands over to the build. For a whole page or its layout use sui-page-design.
---

# Designing one SUI component

DRAFT: written during its first run (OutcomeCards, 2026-12-23). When the developer changes how the process works, change this file at once.

This is the page skill's method for a single part: constraints first, then live candidates, in repeating rounds. It has no frame, blueprint, sections or layouts. `sui-page-design` sends a gap or a component change here; the developer can also start here directly. Building it is not this skill's job: `sui-build` extracts, `docs/staging-flow.md` lands.

## 1. Gather what is already settled
- Read the constraints that bind it: everything `primestage` and `sui` hold in `prototypes/page-kit/constraints/primestage/company.ts`, and the component's own scope there, if it has one.
- Read the views that use the component (`VIEWS`) and note the needs it meets there.
- List earlier decisions about it. Never ask about any of these again; say in a line or two which ones hold.
- For an existing component, open its showcase in the workshop with every state the apps use, unchanged. Report what each state shows, and any fault you see, without fixing it.

## 2. Constraints, by talking
- Ask ONE question at a time, in plain words, each with a few short answers and "I don't know yet". The answer decides the next question.
- Go from broad to narrow: what a person needs from it; which of those comes first; what they do with it; what it must show for that; what may be left out; which states and extremes it has to survive (long names, none, one, many, loading, failed).
- Ask about needs, never about looks. If the developer gives a look ("make it smaller"), make the change in step 3 and record the problem behind it.
- Write each answer at the widest level where it is true, as a problem, today's answer and an example that breaks it (`says`). The component's own go in `within(sui, "<Name>", { adds })`. A component never names an app: what holds only on one page is said at that view.
- When an answer looks like a wider pattern, ask whether it is one.

## 3. Versions, live
- Once the main needs are known, show versions in the workshop, side by side, on the same invented sample data and in the same states. Include the current one. Offer "none of these".
- Two or three versions that differ in what they put first, not in pixels. Say what each one gives up.
- After a pick, take one change at a time. Each shows in the open page when saved, with one line to say so.
- A change to behaviour another page or thread owns is agreed there first.

## 4. Check, then hand over
- Check every constraint against the picked version and say for each: Checked (a named test or type), Judged (who, which day) or Not checked.
- Look at it in HUD, Material 3 light and Material 3 dark. Selecting or hovering never changes a size.
- The developer says it is good. Then: one commit per change with its constraints, onto `staging` by the staging flow, and tell the threads of the pages that use it.
