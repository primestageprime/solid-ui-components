# Hand gestures from a webcam

```ts
import { createHandGestures } from "@primestageprime/solid-ui-components/gestures";

const hands = createHandGestures({
  onEvent: (e) => console.log(e), // point, pinch, swipe, fist
});
button.onclick = () => hands.start(); // the camera toggle; off until then
// later: hands.stop();
```

| Gesture | Hand | Event | Meant for |
|---|---|---|---|
| Point | index finger out, others curled | `point {x, y}` each frame | cursor |
| Pinch | thumb tip to index tip | `pinch {x, y}` once | click |
| Swipe | open palm: hold still, then move | `swipe {direction}` | next, previous |
| Fist | all fingers curled, held | `fist` once | cancel |
| Two, three | that many fingers up, held | `two`, `three` once | yours to bind |

`x` and `y` are 0 to 1 and mirrored, so moving your hand left moves `x` down.
A pinch clicks where the hand was last pointing.

## Right and left

Hold both hands up, palms to the camera and fingers fully spread, for about a
second. That sets right and left, once per `start()`. From then on each event
has `hand: "right"` or `"left"`, also when the hands cross.

- Before the pose, gestures work as they always did, from one hand and with no
  `hand`. The pose itself, and lowering the hands after it, do nothing: a
  hand that is still open from the pose cannot swipe until it closes or leaves.
- `onFrame`'s third argument has `sides.calibrated`, `sides.progress` (0 to 1
  through the pose) and `sides.right` and `sides.left` with their landmarks.
- `hands.recalibrate()` waits for the pose again.
- While it is not sure whose hand is whose, as when two hands overlap, no
  gesture runs. `sides.sure` says so.
- A still, open palm that then crosses over is still a swipe. Cross with the
  hands in another shape if a swipe is bound.

Bind a gesture to one hand with its name in front. It wins over the plain name,
which means either hand:

```ts
const mine = bind(bind(loadVocabulary(), "right-pinch", "open"), "left-pinch", "back");
```

For a gesture that does nothing with the left hand, unbind the plain name and
bind only the right one.

## Commands, your vocabulary and elements

```ts
import { createTargets, loadVocabulary } from "@primestageprime/solid-ui-components/gestures";
import { GestureBindings } from "@primestageprime/solid-ui-components"; // the screen

const targets = createTargets();
const off = targets.register({
  id: "card-7",
  accepts: ["open", "dismiss"],
  rect: () => el.getBoundingClientRect(),
  run: (command) => act(command), // or applyCommand(view, command)
});
// in onEvent:
targets.dispatch(event, loadVocabulary(), { width: innerWidth, height: innerHeight });
```

Hearing a gesture ends a recording inside the same call, so read your flag
before you pass the gesture on, or the recorded gesture also runs:

```ts
const wasRecording = recording; // set by onRecording
if (name) setHeard({ gesture: name });
if (wasRecording && name) return;
targets.dispatch(event, vocabulary, area);
```

A command goes to the smallest element under the cursor that accepts it; with
none there, to the largest one that does. `GestureBindings` edits the
vocabulary; keep it with `saveVocabulary`. `applyCommand` is a pure default
handler for each command.

## What an app has to provide

1. `npm install @mediapipe/tasks-vision@~0.10.35` (an optional peer dependency).
   **Stay on 0.10.** Version 1.x sends usage logs to `odml.pa.googleapis.com`,
   with no option to turn that off.
2. Serve two things from its own origin, so nothing is fetched from anyone else:
   - `node_modules/@mediapipe/tasks-vision/wasm/` at `/mediapipe/wasm/`
   - [`hand_landmarker.task`](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)
     at `/mediapipe/hand_landmarker.task`

   Or pass `wasmUrl` and `modelUrl`.
3. Call `start()` only from the user's own toggle.

Video frames are read in the browser and never sent anywhere. To have the
browser enforce that, set a `connect-src 'self'` content security policy, as
`demos/gestures/index.html` does.

## Tuning and testing

`GestureConfig` holds every threshold; `setConfig` changes them live. The demo
(`npm run demo:gestures`) has a slider for each and copies the result.
The rules are pure: `formatReplay(replay(frames))` prints recorded frames as a
table, with no camera or browser.
