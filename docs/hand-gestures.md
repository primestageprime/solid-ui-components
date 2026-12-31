# Hand gestures from a webcam

## Gesture mode: open, bind, close

```tsx
import {
  GestureModeButton,
  GestureModePanel,
  useGestureMode,
} from "@primestageprime/solid-ui-components/gestures";

function App() {
  const gestures = useGestureMode({
    hotkey: "h", // Escape closes
    bindings: {
      "right hand swipe left": next,
      "right hand swipe right": back,
      "right fist": stop,
    },
  });
  return (
    <>
      <GestureModeButton gestures={gestures} /> {/* the icon */}
      <GestureModePanel gestures={gestures} /> {/* the camera, while open */}
    </>
  );
}
```

`useGestureBindings(gestures, table)` binds more for as long as a component lives;
the newest binding of a gesture wins. `gestures.watch(frame => ...)` hears every
camera frame (`lit`, `span` for zooming, `joints`, `events`). Without Solid,
`createGestureMode()` gives the same `open`, `close`, `toggle`, `bind`, `watch`.

The names: `left palm`, `right fist`, `left palm + right fist` (any pair),
`left hand swipe up` (either hand, four ways) and `picture frame`.
`GESTURE_NAMES` lists them.

**When an action runs.** A swipe, a chord or a picture frame often starts as a
single hand. An action cannot be taken back, so a gesture waits `MERGE_MS`
(1.5 s) if you also bound something it could turn into; if it does, only the
later action runs. Otherwise it runs at once.

`zone: { x, y, width, height }` limits recognition to part of the mirrored
picture, as fractions of it. By default the whole picture counts.

## One hand: events and your own vocabulary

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

## Right and left

Hold both hands up, palms to the camera and fingers fully spread, for about a
second. That sets right and left, once each time the camera starts; the hands
then keep their names when they cross. The gesture mode does it for you:
`GestureStage` asks for the pose and marks each hand L or R.

- Before the pose, gestures work as before, named by the detector's guess.
- The pose itself does nothing, and a hand still open from it does nothing until
  it closes or leaves.
- While it is not clear whose hand is whose, as when two hands overlap, no
  one-hand or two-hand pose counts.
- `frame.identity` has `calibrated` and `progress`, `frame.marks` where each hand is,
  and `recalibrate()` waits for the pose again.
- A still, open palm that then crosses over is still a swipe. Cross with the
  hands in another shape if a swipe is bound.

Two-hand gesture names carry the side ("left palm", "right fist"). A pinch is a
one-hand command: read with `createHandGestures({ maxHands: 2 })`, whose events
then carry `hand`, and bind it with the hand in front. It wins over the plain
name, which means either hand:

```ts
const mine = bind(bind(loadVocabulary(), "right-pinch", "open"), "left-pinch", "back");
```

## Head

`head: true` on `useGestureMode` or `createGestureMode` also tracks one face with
MediaPipe's `face_landmarker.task` (`faceModelUrl`; default
`/mediapipe/face_landmarker.task`, served by your app like the hand model).

- **Moves:** `head turn left`, `head turn right`, `head tilt left`, `head tilt right`,
  `head up`, `head down`. Left and right are the user's own. Bind them like any
  gesture, or in a saved vocabulary as `head-turn-left` and so on.
- **Rest:** moves are measured from how the user sits when the camera first sees the
  face. A move counts after 0.2 s and again only after a return to rest. A pose held
  for 4 s becomes the new rest, and going back to the old one is no command.
- **Speed:** the face is read on every second pass of the camera loop. It still costs the
  hands some rate: about 40 passes a second without it, 34 with it (Apple M3).
- **Each frame:** `frame.head` has `turn`, `tilt`, `nod` (degrees from rest), `x`, `y`
  (mirrored, as fractions of the picture) and `size` (eye corner to eye corner).
  `zone` does not apply to the head.
- **If the face model fails**, hands carry on and `onHeadError` (or `gestures.problem`) says why.
- `replayHead(frames)` prints recorded heads as a table of moves, with no camera.
