// ActionPill — a press goes to the thing, and the cross takes it back.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { ActionPill } from "../../src/components/ActionPill";
import { LooseWrapRow } from "../../src/components/Layout";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const CHANGES = [
  { text: "Ada at $90k (+5%)", detail: "2027-01-01", color: "var(--sui-cat-1)", active: true },
  { text: "Crew: 3 heads", detail: "2027-02-01", color: "var(--sui-cat-2)", active: true },
  { text: "Saved before", detail: undefined, color: undefined, active: false },
  { text: "A senior coordinator for the northern region with a name that has no room", detail: "2027-03-01", color: "var(--sui-cat-3)", active: true },
] as const;

export const ActionPillShowcase: Component = () => {
  const [gone, setGone] = createSignal<readonly string[]>([]);
  const [said, setSaid] = createSignal("Press a pill, or its cross.");
  return (
    <div class="component-section">
      <SectionTitle>ActionPill</SectionTitle>
      <div class="demo-maxw-420">
        <LooseWrapRow>
          <For each={CHANGES.filter(({ text }) => !gone().includes(text))}>
            {({ text, detail, color, active }) => (
              <ActionPill
                text={text}
                {...(detail === undefined ? {} : { detail })}
                {...(color === undefined ? {} : { color })}
                active={active}
                pressLabel={`Go to ${text}`}
                removeLabel={`Take back ${text}`}
                onPress={() => setSaid(`Went to ${text}.`)}
                onRemove={() => setGone((now) => [...now, text])}
              />
            )}
          </For>
        </LooseWrapRow>
      </div>
      <MutedBody>{said()}</MutedBody>
    </div>
  );
};
