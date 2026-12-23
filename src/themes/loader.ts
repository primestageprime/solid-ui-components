// Public theme-switching API. Two <style> tags:
//   #sui-baseline — shared component CSS, injected once
//   #sui-theme    — active theme tokens + overrides, swapped on change
// All DOM/localStorage access is guarded so importing (or calling) from a
// non-browser context is a safe no-op — consumers boot themes client-side.
import baselineCss from "./_baseline.css?raw";
import { every, filter, map, some } from "../fn";
import { THEMES, type ThemeId } from "./manifest";

const BASELINE_TAG_ID = "sui-baseline";
const THEME_TAG_ID = "sui-theme";
const STORAGE_KEY = "sui-theme";
const DEFAULT_THEME: ThemeId = "hud";

const hasDom = (): boolean => typeof document !== "undefined";

const upsertStyleTag = (id: string, css: string): void => {
  if (!hasDom()) return;
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = css;
  keepThemeLast();
};

/**
 * THE THEME STAYS LAST IN <head> (owner, 2026-12-09: "the light/dark theme
 * switching doesn't seem to be working"). A theme overrides the default tokens
 * (`:root { --sui-bg-primary: … }`) by ORDER alone, at the same specificity. A
 * sheet that arrives after it wins: a route's CSS chunk, or, in a consumer's
 * dev server, the default tokens again, injected when a route loads. So the
 * baseline and then the theme move back to the end of <head> whenever another
 * node lands after them. One observer, set up on the first load.
 */
const isThemeTag = (node: Node | null): boolean =>
  node instanceof HTMLElement &&
  (node.id === BASELINE_TAG_ID || node.id === THEME_TAG_ID);

const moveThemeTagsLast = (): void => {
  const found = map(
    (id: string): HTMLElement | null => document.getElementById(id),
    [BASELINE_TAG_ID, THEME_TAG_ID],
  );
  const tags = filter(
    (el: HTMLElement | null): el is HTMLElement =>
      el !== null && el.parentNode === document.head,
    found,
  );
  const inPlace = every(
    (el: HTMLElement, i: number) =>
      document.head.children[
        document.head.children.length - tags.length + i
      ] === el,
    tags,
  );
  if (inPlace) return;
  for (const el of tags) document.head.appendChild(el);
};

let headObserver: MutationObserver | null = null;

const keepThemeLast = (): void => {
  moveThemeTagsLast();
  if (headObserver !== null || typeof MutationObserver === "undefined") return;
  headObserver = new MutationObserver((records) => {
    // Only an added STYLESHEET can override the theme. A <script> or <meta>
    // landing after it changes nothing, so the tags stay where they are.
    const foreign = some(
      (r: MutationRecord) =>
        some(
          (n: Node) =>
            (n instanceof HTMLStyleElement ||
              (n instanceof HTMLLinkElement && n.rel === "stylesheet")) &&
            !isThemeTag(n),
          [...r.addedNodes],
        ),
      records,
    );
    if (foreign) moveThemeTagsLast();
  });
  headObserver.observe(document.head, { childList: true });
};

const isThemeId = (v: unknown): v is ThemeId =>
  typeof v === "string" && v in THEMES;

/**
 * Reads the persisted theme from localStorage, or returns `fallback` when
 * nothing valid is stored. The fallback defaults to "hud"; an app with its
 * own house theme passes it — `getPersistedTheme("m3-light")` — because this
 * never returns undefined, so `getPersistedTheme() ?? mine` can never reach
 * `mine`.
 */
export const getPersistedTheme = (
  fallback: ThemeId = DEFAULT_THEME,
): ThemeId => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isThemeId(stored) ? stored : fallback;
  } catch {
    // No window, private-mode, or sandboxed iframe — fall back.
    return fallback;
  }
};

/** Persists the active theme id. Best-effort — failures are swallowed. */
export const persistTheme = (id: ThemeId): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Persistence is best-effort.
  }
};

/** Injects the baseline once. Idempotent — safe to call repeatedly. */
export const loadBaseline = (): void =>
  upsertStyleTag(BASELINE_TAG_ID, baselineCss);

/** Ensures baseline is present, then swaps the active theme. */
export const loadTheme = (id: ThemeId): void => {
  loadBaseline();
  upsertStyleTag(THEME_TAG_ID, THEMES[id].css);
};

export { THEMES };
export type { ThemeId };
