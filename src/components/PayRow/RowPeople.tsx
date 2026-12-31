// ============================================
// PayRow/RowPeople — Composite (Depth 2)
// Tags: shows:text, does:edit, data:list, role:inline
// Who is in a role, under its name: as many names as fit, then "+2". With
// `onRename` each name is a button, on the same pixels as the plain text.
// ============================================
import { ownedRef, createSignal, onCleanup, onMount } from "../../internal/solid-compat";
import { For, type Component, Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { join } from "../../fn";
import { observeSize } from "../../internal/dom/observeSize";
import { RowNameButton } from "../Button";
import { RowPersonLabel, RowPersonMark } from "../Text";
import { PeopleEditorSlot, PeopleLine, PeopleSlot, PersonSlot } from "./columns";
import { BETWEEN, moreText, peopleShown, textOf } from "./peopleLine";

/** The width of a text in the label's own type. It is measured on a hidden copy of the label: a canvas
 *  cannot take over every setting of a variable font. */
const measureIn = (slot: HTMLElement): ((text: string) => number) => (text) => {
  const copy = slot.querySelector(".text")?.cloneNode(false);
  if (!(copy instanceof HTMLElement)) return 0;
  copy.textContent = text;
  copy.setAttribute("aria-hidden", "true");
  Object.assign(copy.style, { position: "absolute", visibility: "hidden", width: "max-content", maxWidth: "none" });
  slot.append(copy);
  const { width } = copy.getBoundingClientRect();
  copy.remove();
  return Math.ceil(width);
};

export interface RowPeopleProps {
  people: readonly string[];
  heads: number;
  /** A press on a name, with its place in `people`. Absent, the names are plain text. */
  onRename?: (at: number) => void;
  /** Stands in the names' place while one of them is renamed. */
  editor?: JSX.Element;
}

const Line: Component<Omit<RowPeopleProps, "editor">> = (p) => {
  let slot: HTMLElement | undefined;
  const [room, setRoom] = createSignal<{ width: number; measure: (text: string) => number }>({ width: 0, measure: () => 0 });
  const read = (): void => {
    if (slot) setRoom({ width: slot.clientWidth, measure: measureIn(slot) });
  };
  const shown = createMemo(() => peopleShown(p.people, p.heads, room().width, room().measure));
  onMount(() => {
    read();
    if (slot) onCleanup(observeSize(slot, read));
    void document.fonts?.ready.then(read);
  });
  return (
    <PeopleSlot ref={ownedRef((el: HTMLElement) => (slot = el))}>
      <Show
        when={p.onRename}
        fallback={<RowPersonLabel title={join(BETWEEN, p.people)}>{textOf(shown())}</RowPersonLabel>}
      >
        {(rename) => (
          <PeopleLine>
            <For keyed={false} each={shown().names}>
              {(name, at) => (
                <>
                  <Show when={at > 0}>
                    <RowPersonMark>{BETWEEN}</RowPersonMark>
                  </Show>
                  <PersonSlot>
                    <RowNameButton aria-label={`Rename ${p.people[at]}`} title={p.people[at]} onClick={() => rename()(at)}>
                      <RowPersonLabel>{name()}</RowPersonLabel>
                    </RowNameButton>
                  </PersonSlot>
                </>
              )}
            </For>
            <Show when={shown().more > 0}>
              <RowPersonMark title={join(BETWEEN, p.people)}>{moreText(shown().more)}</RowPersonMark>
            </Show>
          </PeopleLine>
        )}
      </Show>
    </PeopleSlot>
  );
};

export const RowPeople: Component<RowPeopleProps> = (p) => (
  <Show when={p.people.length > 0}>
    <Show when={p.editor} fallback={<Line {...p} />}>
      {(editor) => <PeopleEditorSlot>{editor()}</PeopleEditorSlot>}
    </Show>
  </Show>
);
