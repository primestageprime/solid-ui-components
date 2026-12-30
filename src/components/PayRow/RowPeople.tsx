// ============================================
// PayRow/RowPeople — Composite (Depth 2)
// Tags: shows:text, data:list, role:inline
// Who is in a role, under its name: as many names as fit, then "+2".
// ============================================
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { onMount } from "../../internal/solid-compat";
import { join } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { RowPersonLabel } from "../Text";
import { PeopleSlot } from "./columns";
import { peopleLine } from "./peopleLine";

/** The width of a text in the label's own type. It is measured on a hidden copy of the label: a canvas
 *  cannot take over every setting of a variable font. */
const measureIn = (slot: HTMLElement): ((text: string) => number) => (text) => {
  const copy = slot.firstElementChild?.cloneNode(false);
  if (!(copy instanceof HTMLElement)) return 0;
  copy.textContent = text;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { position: "absolute", visibility: "hidden", width: "max-content", maxWidth: "none" });
  slot.append(copy);
  const { width } = copy.getBoundingClientRect();
  copy.remove();
  return Math.ceil(width);
};

const Line: Component<{ people: readonly string[]; heads: number }> = (p) => {
  let slot: HTMLElement | undefined;
  const [room, setRoom] = createSignal<{ width: number; measure: (text: string) => number }>({ width: 0, measure: () => 0 });
  const read = (): void => {
    if (slot) setRoom({ width: slot.clientWidth, measure: measureIn(slot) });
  };
  onMount(() => {
    read();
    if (slot) onCleanup(observeSize(slot, read));
    void document.fonts?.ready.then(read);
  });
  return (
    <PeopleSlot ref={ownedRef((el: HTMLElement) => (slot = el))}>
      <RowPersonLabel title={join(", ", p.people)}>{peopleLine(p.people, p.heads, room().width, room().measure)}</RowPersonLabel>
    </PeopleSlot>
  );
};

export const RowPeople: Component<{ people: readonly string[]; heads: number }> = (p) => (
  <Show when={p.people.length > 0}>
    <Line {...p} />
  </Show>
);
