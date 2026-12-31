// ============================================
// Accordion — pure group-overview reducer
// Depth 0: no DOM. Tested first in groupOpen.test.ts.
// One group is selected. Open, it is the only one showing its body; collapsed,
// every OTHER openable group shows its body instead. Press the selected header
// to flip between the two; press another to select it.
// ============================================
import { type OpenId, type SingleOpenSection, isOpenable, normalizeOpen } from "./singleOpen";

export interface GroupOpen {
  /** The selected group's id, or null. */
  selected: OpenId;
  /** The selected group is shut, so the others are open. */
  collapsed: boolean;
}

/** The ids of the groups showing their bodies, in order. */
export function openGroups(sections: readonly SingleOpenSection[], state: GroupOpen): string[] {
  const selected = normalizeOpen(sections, state.selected);
  if (selected !== null && !state.collapsed) return [selected];
  return sections.filter((s) => isOpenable(s) && s.id !== selected).map((s) => s.id);
}

/** The state after a press on `id`'s header. An empty or unknown group is identity. */
export function pressGroup(sections: readonly SingleOpenSection[], state: GroupOpen, id: string): GroupOpen {
  const target = sections.find((s) => s.id === id);
  if (!target || !isOpenable(target)) return state;
  if (id === state.selected) return { selected: id, collapsed: !state.collapsed };
  return { selected: id, collapsed: false };
}
