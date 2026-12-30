// What a person answers or picks is kept in the page's own store (the claude.ai
// artifact database), where Claude reads it back with db_list on "answers", so
// nothing has to be repeated in the thread; and in the browser as well, for the
// moments the store isn't there. From the Compose run (2026-12-23). The
// artifact must declare the db capability with the rule
// { path: "answers", read: "view", write: "admin" } first.
import type { Accessor } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";

interface Snapshot { readonly exists: boolean; readonly metadata: { readonly fromCache: boolean }; data(): { readonly value: string } | undefined }
interface Doc { set(data: { readonly value: string }): Promise<unknown>; onSnapshot(next: (s: Snapshot) => void, failed?: (e: unknown) => void): () => void }
interface Db { doc(path: string): Doc }
declare global { interface Window { readonly claude?: { use(name: "db"): Promise<Db | null> } } }

const store: Promise<Db | null> = window.claude?.use("db").catch(() => null) ?? Promise.resolve(null);
/** Where answers go: not known yet, the store, or this browser only. */
export type Home = "asking" | "page" | "browser";
const [home, setHome] = createSignal<Home>("asking");
export { home };
void store.then((db) => { if (!db) setHome("browser"); });

/** `read` makes a whole value from whatever was stored, by an older page too.
 *  One value under `answers/<name>`. The store wins over the browser on load,
 *  unless something was answered here before the store replied. */
export const createKept = <T,>(name: string, read: (raw: unknown) => T, key = `kept-${name}`): readonly [Accessor<T>, (next: T) => void] => {
  const local = (): T | null => { try { const raw = localStorage.getItem(key); return raw === null ? null : read(JSON.parse(raw)); } catch { return null; } };
  const mine = local();
  const [value, setValue] = createSignal<T>(mine ?? read(null));
  const put = (next: T): void => { setValue(() => next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Best effort in a sandboxed frame. */ } };
  // One write at a time, always of the latest value.
  let [heard, touched, last] = [false, false, Promise.resolve() as Promise<unknown>];
  const send = (): void => {
    last = last.then(() => store).then((db) => db?.doc(`answers/${name}`).set({ value: JSON.stringify(value()) })).then((x) => { if (x !== null && heard) setHome("page"); }, () => { setHome("browser"); });
  };
  void store.then((db) => db?.doc(`answers/${name}`).onSnapshot((s) => {
    if (s.metadata.fromCache) return;
    const first = !heard;
    heard = true;
    if (home() === "asking") setHome("page");
    const said = s.exists ? s.data()?.value : undefined;
    if (first && (touched || (said === undefined && mine !== null))) return send();
    if (said !== undefined && said !== JSON.stringify(value())) put(read(JSON.parse(said)));
  }, () => { setHome("browser"); }));
  return [value, (next) => { put(next); touched = true; if (heard) send(); }];
};
