// ============================================
// clientSlot — pure helper for the Badge family (Depth 0: no component, no CSS,
// no JSX). Companion to ClientTag the way composeTagPairs is to TagPill: it
// decides WHICH of the eight theme colour slots (--sui-client-1..8) a client or
// project slug takes, so every tag for the same client is the same colour on
// every screen without the consumer carrying a palette.
//
// SUI stays domain-neutral: it knows slots, not clients. A consumer that wants
// a fixed assignment passes a map (slug -> slot) and the map wins; anything the
// map does not name falls through to a stable hash of the normalised slug.
//
// Laws (clientSlot.test.ts): total over strings, deterministic, insensitive to
// case / surrounding whitespace / inner spaces, map overrides hash, and the six
// bench placeholders spread over six distinct slots.
// ============================================

/** How many client colour slots every theme declares (--sui-client-1..N). */
export const CLIENT_SLOT_COUNT = 8;

export type ClientSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** The slots in order, for iteration (benches, legends). */
export const CLIENT_SLOTS: readonly ClientSlot[] = [1, 2, 3, 4, 5, 6, 7, 8];

/** Lower-case, trimmed, inner whitespace collapsed to one dash. */
export const normalizeClientSlug = (slug: string): string =>
  slug.trim().toLowerCase().replace(/\s+/g, "-");

// FNV-1a over UTF-16 code units: tiny, dependency-free, and stable across
// runtimes. Not cryptographic and does not need to be. The slot reads the TOP
// byte: FNV's low bits mix poorly over short strings and collided two of the
// six bench placeholders when the modulus was taken from them.
const fnv1a = (s: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
};

/**
 * The colour slot for a client slug. `map` (keys already normalised, or not;
 * they are normalised on lookup) pins specific slugs; everything else hashes.
 */
export const clientSlot = (
  slug: string,
  map?: Readonly<Record<string, ClientSlot>>,
): ClientSlot => {
  const key = normalizeClientSlug(slug);
  if (map) {
    const pinned = map[key] ?? map[slug];
    if (pinned !== undefined) return pinned;
  }
  return (((fnv1a(key) >>> 24) % CLIENT_SLOT_COUNT) + 1) as ClientSlot;
};
