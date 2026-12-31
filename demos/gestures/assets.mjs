// Puts MediaPipe's wasm and hand model beside the demo, so the page fetches
// nothing from anyone else. The model (7.8 MB) is downloaded, not committed.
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
const model = join(out, "hand_landmarker.task");
if (!existsSync(model)) {
  const response = await fetch(MODEL);
  if (!response.ok) throw new Error(`model download failed: ${response.status}`);
  writeFileSync(model, Buffer.from(await response.arrayBuffer()));
}
