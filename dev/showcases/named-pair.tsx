// NamedPair showcase — nothing chosen, one name, and two, in SubHeader.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { NamedPair, type NamedPairProps } from "../../src/components/NamedPair";
import { SubHeader } from "../../src/components/SubHeader";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { FORECASTS } from "./forecastSample";

export const NamedPairShowcase: Component = () => {
  const [names, setNames] = createSignal<Readonly<Record<string, string>>>({});
  const [waiting, setWaiting] = createSignal(true);
  const item = (i: 0 | 1) => ({
    ...FORECASTS[i],
    name: names()[FORECASTS[i].id] ?? FORECASTS[i].name,
  });
  const save = () => ({ waiting: waiting(), onSave: () => setWaiting(false) });
  const cases = (): readonly {
    label: string;
    props: Pick<NamedPairProps, "chosen" | "status" | "save">;
  }[] => [
    { label: "Nothing chosen", props: { chosen: [], save: save() } },
    { label: "One", props: { chosen: [item(0)], save: save() } },
    {
      label: "A pair, and another person is here",
      props: {
        chosen: [item(0), item(1)],
        status: "Sara is here, so each change is saved",
      },
    },
    {
      label: "A pair, with changes to save",
      props: { chosen: [item(0), item(1)], save: save() },
    },
  ];
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>NamedPair</SectionTitle>
        <MutedBody>
          Click a name to edit it. It goes in SubHeader's `start`.
        </MutedBody>
        <For each={cases()}>
          {(c) => (
            <div class="named-pair-demo">
              <MutedBody>{c.label}</MutedBody>
              <SubHeader
                start={
                  <NamedPair
                    {...c.props}
                    emptyLabel="No plan selected"
                    onRename={(id, name) => {
                      setNames((all) => ({ ...all, [id]: name }));
                      setWaiting(true);
                    }}
                    undo={{
                      canUndo: Object.keys(names()).length > 0,
                      onUndo: () => setNames({}),
                    }}
                  />
                }
              />
            </div>
          )}
        </For>
      </div>
    </div>
  );
};
