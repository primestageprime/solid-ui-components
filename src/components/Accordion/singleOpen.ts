// ============================================
// Accordion — pure single-open reducer
// Depth 0: no imports, no DOM. Tested first in singleOpen.test.ts.
// One section open at a time; an empty section (count 0) never opens; a
// click on the open section leaves it open (the HUD queue's pickNext owns
// closing, not the header). The headers of the sections BELOW the open one
// are the ones a pinned accordion holds at the bottom.
// ============================================

/** The id of the open section, or null when none is. */
export type OpenId = string | null;

export interface SingleOpenSection {
  id: string;
  /**
   * Items in the section. `0` makes it empty: a collapsed header that cannot
   * open. `undefined` means "no count" (a calendar day): always openable.
   */
  count?: number;
}

/** A section can be opened unless its count is exactly 0. */
export const isOpenable = (section: SingleOpenSection): boolean =>
  section.count !== 0;

const findSection = <S extends SingleOpenSection>(
  sections: readonly S[],
  id: OpenId,
): S | undefined =>
  id === null ? undefined : sections.find((s) => s.id === id);

/**
 * The open id with an impossible value dropped: an id no section carries, or
 * one whose section has become empty, is null. Idempotent.
 */
export function normalizeOpen(
  sections: readonly SingleOpenSection[],
  open: OpenId,
): OpenId {
  const section = findSection(sections, open);
  return section && isOpenable(section) ? section.id : null;
}

/**
 * The open id after a click on the header of `id`. Laws (all under test):
 * - the result is null or the id of exactly one openable section;
 * - clicking an empty section is identity;
 * - clicking the open section is identity;
 * - clicking an openable section yields it (so a click is idempotent);
 * - an unknown id is identity.
 * "Identity" is up to normalisation: an open id that was already impossible
 * comes back as null.
 */
export function openSection(
  sections: readonly SingleOpenSection[],
  open: OpenId,
  id: string,
): OpenId {
  const current = normalizeOpen(sections, open);
  const target = findSection(sections, id);
  if (!target || !isOpenable(target)) return current;
  return target.id;
}

export interface SplitSections<S extends SingleOpenSection> {
  above: S[];
  open?: S;
  below: S[];
}

/**
 * The sections before the open one, the open one, and the ones after it, in
 * order. `above ++ [open] ++ below` is the input. With nothing open (or an
 * unopenable id) everything is `above` and `below` is empty.
 */
export function splitAround<S extends SingleOpenSection>(
  sections: readonly S[],
  open: OpenId,
): SplitSections<S> {
  const id = normalizeOpen(sections, open);
  const index = id === null ? -1 : sections.findIndex((s) => s.id === id);
  if (index < 0) return { above: [...sections], below: [] };
  return {
    above: sections.slice(0, index),
    open: sections[index],
    below: sections.slice(index + 1),
  };
}
