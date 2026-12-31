// Puts MediaPipe's wasm and hand and face models beside the demo, so the page fetches
// nothing from anyone else. The models (7.8 and 3.6 MB) are downloaded, not committed.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "public/mediapipe");
const wasm = join(here, "../../node_modules/@mediapipe/tasks-vision/wasm");
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

mkdirSync(join(out, "wasm"), { recursive: true });
for (const file of readdirSync(wasm)) {
  if (file.startsWith("vision_")) copyFileSync(join(wasm, file), join(out, "wasm", file));
}
const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
for (const [name, url] of [["hand_landmarker.task", MODEL], ["face_landmarker.task", FACE_MODEL]]) {
  const model = join(out, name);
  if (existsSync(model)) continue;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`model download failed: ${response.status}`);
  writeFileSync(model, Buffer.from(await response.arrayBuffer()));
}
