// ============================================
// Text arrival: typewriter. The whole text stays in the page (screen readers,
// layout and later updates see all of it); the letters not typed yet are only
// painted transparent, with the CSS Custom Highlight API. Nothing reflows and
// no text node is rewritten. Without the API the text pops in.
// ============================================
import { flatMap, map } from "../fn";
import "./typing.css";
import { type Change, resolve, type Target } from "./play";
import { activeMotionTheme } from "./preference";

const HIGHLIGHT = "sui-motion-typing";
const TICK_MS = 16;

/** How many letters are typed after `elapsedMs`. Long texts type faster. */
export const typedCount = (
  elapsedMs: number,
  total: number,
  msPerLetter: number,
  capMs: number,
): number => {
  if (total === 0 || msPerLetter <= 0) return total;
  const per = Math.min(msPerLetter, capMs / total);
  return Math.min(total, Math.floor(elapsedMs / per));
};

/** One letter not yet typed: where it starts. */
interface Letter {
  node: Text;
  offset: number;
  root: Element;
}

const textNodes = (root: Element): Text[] => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
};

/** Where each letter starts. A letter is what a reader sees as one. */
export const letterStarts = (text: string): number[] =>
  Array.from(new Intl.Segmenter().segment(text), (s) => s.index);

const lettersOf = (root: Element): Letter[] =>
  flatMap(
    (node) =>
      map((offset) => ({ node, offset, root }), letterStarts(node.data)),
    textNodes(root),
  );

const highlights = () =>
  typeof Highlight === "function" ? globalThis.CSS?.highlights : undefined;

const sharedHighlight = (registry: HighlightRegistry): Highlight => {
  const existing = registry.get(HIGHLIGHT);
  if (existing) return existing;
  const created = new Highlight();
  registry.set(HIGHLIGHT, created);
  return created;
};

// Typing the same element again ends the run that is on it.
const running = new WeakMap<Element, () => void>();

/** Hide everything from `letters[typed]` on, one range per element. */
const untyped = (letters: readonly Letter[], typed: number): Range[] => {
  const rest = letters.slice(typed);
  const firsts = new Map<Element, Letter>();
  for (const letter of rest)
    if (!firsts.has(letter.root)) firsts.set(letter.root, letter);
  return flatMap(({ node, offset, root }) => {
    if (!node.isConnected || !root.lastChild) return [];
    const range = document.createRange();
    range.setStart(node, Math.min(offset, node.length));
    range.setEndAfter(root.lastChild);
    return [range];
  }, [...firsts.values()]);
};

const type = (roots: readonly Element[]): Promise<void> => {
  const theme = activeMotionTheme();
  const registry = highlights();
  if (!registry || theme.typeMs <= 0 || document.hidden)
    return Promise.resolve();
  for (const root of roots) running.get(root)?.();

  const letters = flatMap(lettersOf, roots);
  const highlight = sharedHighlight(registry);
  return new Promise((done) => {
    const started = performance.now();
    let ranges: Range[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const clear = () => {
      for (const range of ranges) highlight.delete(range);
    };
    const stop = () => {
      clearTimeout(timer);
      clear();
      done();
    };
    const tick = () => {
      const typed = typedCount(
        performance.now() - started,
        letters.length,
        theme.typeMs,
        theme.typeCapMs,
      );
      clear();
      ranges = untyped(letters, typed);
      for (const range of ranges) highlight.add(range);
      if (ranges.length === 0) stop();
      else timer = setTimeout(tick, TICK_MS);
    };
    for (const root of roots) running.set(root, stop);
    tick();
  });
};

/**
 * Text arrives as if typed, one letter at a time, the subjects one after
 * another. With motion off it pops in. `change` puts the text on the page.
 */
export const typeIn = async (
  subjects: Target,
  change?: Change,
): Promise<void> => {
  const pending = change?.();
  if (pending instanceof Promise) await pending;
  await type(resolve(subjects));
};
