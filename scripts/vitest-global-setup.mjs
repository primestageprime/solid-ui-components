// vitest globalSetup — build catalog.json ONCE, before any worker starts.
//
// catalog.json is generated, not committed
// (docs/adr/0014-the-catalog-is-generated-not-committed.md), so a fresh clone
// and a CI runner both start without it. scripts/find.test.ts reaches it
// through find.mjs's `loadRecords`, which ensures it — but vitest runs files in
// PARALLEL WORKERS, so two workers could each spawn a build and tear the same
// file as they both wrote it.
//
// Doing it here is one build, before any worker exists, which makes every
// per-worker ensure a cheap no-op. Measured 8.3s on a cold tree and 36ms when
// the catalog is already fresh.
import { ensureCatalog } from "./catalog-ensure.mjs";

export default function setup() {
  ensureCatalog();
}
