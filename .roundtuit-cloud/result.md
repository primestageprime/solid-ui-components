BLOCKED

# The gesture library knows right from left; the flashcard trainer still has to take it up

The trainer is not on any branch of this repository, so I could not wire it or try it there. The library part is finished and committed. Nothing is deployed, released or on `staging`.

| Done when | State |
|---|---|
| Holding both hands up, spread, sets right and left | **Done.** Hold for about a second, once each time the camera starts. |
| Labels stay correct when he crosses and uncrosses | **Done on a test clip, not yet on a live person.** No wrong label in 155 frames. |
| Gestures can be bound to one hand | **Done in code and saved bindings.** The bindings screen cannot set or show it yet. |
| It works in the flashcard trainer | **Not done.** Needs the trainer's repository. |

## What is needed

1. **Someone with the trainer's repository** to wire it in (steps below).
2. **Peter's own hands on it.** From this branch: `npm ci --ignore-scripts && npm run demo:gestures`. Hold both hands up, see R and L appear, cross them, and see that each letter stays with its hand.
3. **Someone to land it.** Take only the commit `feat(gestures): tell the right hand from the left` onto SUI `staging`. The branch also holds this topic's brief and hook settings, which should not go.

## How it behaves

- After the pose, each hand is followed by where it was heading. The hand model's own right-or-left guess settles what motion cannot, such as one hand hidden behind the other.
- While it is unsure whose hand is whose, no gesture runs.
- Before the pose, gestures work as they did, with no hand named.
- Lowering the hands after the pose does nothing. A hand that is still open from the pose cannot swipe until it closes or leaves view.
- **Watch for:** later on, a still, open palm that then crosses over still counts as a swipe, so it could flip a card. Crossing with the hands in another shape avoids it.

## Wiring the trainer

- Show the prompt until `hands.sides.calibrated` is true. `hands` is the new third argument of `onFrame`, and `hands.sides.progress` runs from 0 to 1 through the pose.
- Pass events to `targets.dispatch` as before. They now carry `hand`.
- Bind with the hand in front: `bind(vocabulary, "right-pinch", "next")`. The plain name still means either hand.
- `recalibrate()` waits for the pose again.
- Only if the trainer passes its own `loadDetector`: `detect` now returns a list of `{ landmarks, lean }`.

Details are in `docs/hand-gestures.md`, under "Right and left".

## What was checked

- **Real hand model, frame by frame.** The clip shows a cross, a cross back, and a meet-and-bounce, with one hand nearly covering the other. It was made from one photo of a palm and its mirror image, so it does not show turning hands, motion blur or poor light.
- **The built demo, with that clip as its camera.** The letters stayed with their hands over several loops.
- **The photo test changed the rule.** My first measure of "fully spread" would have refused real hands. It now uses finger spread measured on real photos.
- **Tests:** crossing with either hand hidden, flickering or missing labels, a bounce, hands that leave and come back crossed, and others. I broke 16 rules one at a time, and the tests caught each one.
- **Repository checks:** full suite, both typechecks, lint, health, library build, bundle budget and demo build all pass.

## Follow-ups to file

I could not file topics from here.

- Let the gesture bindings screen set a command for one hand.

## Limits met

- The guard refused the memory tools, so I worked without saved notes.
- The session start hook reported that the design system persona file is not installed here. I worked as the persona in the brief.
- The session's own settings named a different branch. I used the one in the brief.
