// AlsoHere showcase — who else has the page open, alone and in the app bar.
import { type Component, For } from "solid-js";
import { AlsoHere, type OtherPerson } from "../../src/components/AlsoHere";
import { NarrowStack } from "../../src/components/Layout";
import { AppTopBar } from "../../src/components/PageShell";
import { MutedBody, SectionTitle, TextLabel } from "../../src/components/Text";
import { TopBarActions } from "../../src/components/TopBarActions";

const people = (...names: string[]): OtherPerson[] =>
  names.map((name) => ({ id: name, name }));

const CASES: readonly { label: string; others: readonly OtherPerson[] }[] = [
  { label: "Nobody else", others: [] },
  { label: "One other person", others: people("Sara Lind") },
  { label: "Three", others: people("Sara Lind", "Tom Okafor", "Mina Park") },
  {
    label: "Five",
    others: people("Sara Lind", "Tom Okafor", "Mina Park", "Ada Moss", "Leo Falk"),
  },
  { label: "Two with the same first initial", others: people("Sara Lind", "Sam Ortiz") },
];

export const AlsoHereShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>AlsoHere</SectionTitle>
      <MutedBody>
        The other people on this page. Hover the circles, or reach them with
        Tab, to read the full names. AppTopBar holds it before the bell, in
        `beforeActions`. With nobody else there is no gap.
      </MutedBody>
      <div class="also-here-demo">
        <NarrowStack>
          <For each={CASES}>
            {(c) => (
              <>
                <MutedBody>{c.label}</MutedBody>
                <AppTopBar
                  title={<TextLabel>Harbour</TextLabel>}
                  beforeActions={<AlsoHere others={c.others} />}
                  actions={
                    <TopBarActions
                      notifications={{ items: [] }}
                      user={{ name: "Sam Rivera", email: "sam@example.com" }}
                      mode="light"
                      onModeChange={() => {}}
                      onOpenSettings={() => {}}
                      onSignIn={() => {}}
                      onSignOut={() => {}}
                    />
                  }
                />
              </>
            )}
          </For>
        </NarrowStack>
      </div>
      <div class="also-here-demo" data-room="phone">
        <AppTopBar
          title={<TextLabel>Harbour</TextLabel>}
          beforeActions={<AlsoHere others={CASES[3].others} />}
          actions={
            <TopBarActions
              notifications={{ items: [] }}
              mode="light"
              onModeChange={() => {}}
              onOpenSettings={() => {}}
              onSignIn={() => {}}
              onSignOut={() => {}}
            />
          }
        />
      </div>
    </div>
  </div>
);
