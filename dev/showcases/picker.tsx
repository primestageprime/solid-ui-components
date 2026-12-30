// Picker — one component in the places it sits: an app header, a SubHeader, a
// toolbar, a form field and a scrolling modal. Under each one, today's
// Dropdown family and Select show the same options in the same place. All of
// them share one state, so a pick in one shows in all.
import { attrValue } from "../../src/internal/solid-compat";
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { GhostButton, IconOnlyButton, SecondaryButton, SmallButton } from "../../src/components/Button";
import {
  CompactDropdown,
  Dropdown,
  EllipsizedSubtleDropdown,
  InlineSubtleDropdown,
  TitleDropdown,
} from "../../src/components/Dropdown";
import { Icon } from "../../src/components/Icon";
import { ThemedInput } from "../../src/components/Inputs";
import { AppHeader, ClusterRow, SpacedStack, TightStack } from "../../src/components/Layout";
import { Modal } from "../../src/components/Modal";
import { Picker, type PickerOption } from "../../src/components/Picker";
import { Select, type SelectOption } from "../../src/components/Select";
import { SubHeader } from "../../src/components/SubHeader";
import { MutedBody, PageTitle, SectionTitle, TextLabel } from "../../src/components/Text";

type Scenario = "base" | "lean" | "growth" | "long" | "sold";

const SCENARIOS: readonly PickerOption<Scenario>[] = [
  { id: "base", label: "Baseline", mark: { color: "#a855f7" } },
  { id: "lean", label: "Lean", mark: { color: "#22d3ee", shape: "diamond" } },
  { id: "growth", label: "Growth", mark: { color: "#f97316", shape: "chevron" } },
  {
    id: "long",
    label: "Second harbour crane from March, with two more night crews",
    mark: { color: "#f43f5e", shape: "square" },
  },
  { id: "sold", label: "Sell the yard", refused: "Set a sale price first." },
];

const [scenario, setScenario] = createSignal<Scenario | null>(null);
const pick = (id: string) => setScenario(id as Scenario);

/** The same options, as today's components take them. */
const items = SCENARIOS.map((o) => ({
  id: o.id,
  label: o.label,
  color: o.mark?.color,
  shape: o.mark?.shape,
  disabled: o.refused !== undefined,
  reason: o.refused,
}));
const old = () => ({
  items,
  value: scenario() ?? undefined,
  onChange: pick,
  placeholder: "Pick a scenario",
});
const selectOptions: SelectOption[] = SCENARIOS.map((o) => ({ value: o.id, label: o.label }));
const OldSelect = (props: { label?: string }) => (
  <Select
    label={props.label}
    options={() => selectOptions}
    value={() => selectOptions.find((o) => o.value === scenario()) ?? null}
    onChange={(o) => setScenario((o?.value as Scenario) ?? null)}
    placeholder="Pick a scenario"
  />
);

const ScenarioPicker = () => (
  <Picker
    label="Scenario"
    options={SCENARIOS}
    picked={scenario()}
    onPick={setScenario}
    placeholder="Pick a scenario"
  />
);

const TextBlock = (props: { children: string }) => (
  <div>
    <TextLabel>{props.children}</TextLabel>
  </div>
);

/** A place: Picker in it, then the same place with today's components. */
const Place = (props: {
  title: string;
  note: string;
  place: string;
  picker: JSX.Element;
  today: JSX.Element;
}) => (
  <div class="example-group">
    <SectionTitle>{props.title}</SectionTitle>
    <MutedBody>{props.note}</MutedBody>
    <TextBlock>Picker</TextBlock>
    <div class="picker-demo" data-place={attrValue(props.place)} data-build="picker">
      {props.picker}
    </div>
    <TextBlock>Today</TextBlock>
    <div class="picker-demo" data-place={attrValue(props.place)} data-build="today">
      {props.today}
    </div>
  </div>
);

const Header = (props: { children: JSX.Element }) => (
  <AppHeader>
    <ClusterRow>
      <PageTitle>Harbour</PageTitle>
      {props.children}
      <MutedBody>Dashboard</MutedBody>
    </ClusterRow>
  </AppHeader>
);

const Bar = (props: { children: JSX.Element }) => (
  <SubHeader start={props.children} end={<SmallButton>Export</SmallButton>} />
);

const FormBody = (props: { children: JSX.Element }) => (
  <SpacedStack>
    <ThemedInput label="Name" value="Crane plan" />
    {props.children}
    <ThemedInput label="Owner" value="Rosa" />
  </SpacedStack>
);

const Field = (props: { label: string; children: JSX.Element }) => (
  <TightStack>
    <TextLabel>{props.label}</TextLabel>
    {props.children}
  </TightStack>
);

/** Each build in its own modal, so today's width change can't move Picker. */
const DemoModal = (props: { opener: string; build: string; children: JSX.Element }) => {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <SecondaryButton onClick={() => setOpen(true)}>{props.opener}</SecondaryButton>
      <Modal open={open()} onClose={() => setOpen(false)} title="Plan" height="fixed-60">
        <SpacedStack data-place="modal" data-build={attrValue(props.build)}>
          {props.children}
          <ThemedInput label="Owner" value="Rosa" />
          <div class="picker-demo-tall" />
        </SpacedStack>
      </Modal>
    </>
  );
};

const InModal: Component = () => (
  <div class="example-group">
    <SectionTitle>In a modal that scrolls</SectionTitle>
    <MutedBody>
      The list opens above the modal, and the scrolling body does not cut it off. Escape closes the
      list first, then the modal.
    </MutedBody>
    <ClusterRow>
      <DemoModal opener="Open with Picker" build="picker">
        <Field label="Scenario">
          <ScenarioPicker />
        </Field>
      </DemoModal>
      <DemoModal opener="Open with today's" build="today">
        <Field label="Scenario (Dropdown)">
          <Dropdown {...old()} />
        </Field>
        <OldSelect label="Scenario (Select)" />
      </DemoModal>
    </ClusterRow>
  </div>
);

/** A list the reader can add to and delete from. */
const WithActions: Component = () => {
  const [crews, setCrews] = createSignal<readonly PickerOption<string>[]>([
    { id: "day", label: "Day crew" },
    { id: "night", label: "Night crew" },
    { id: "weekend", label: "Weekend crew" },
  ]);
  const [crew, setCrew] = createSignal<string | null>("day");
  const remove = (id: string) => {
    setCrews(crews().filter((c) => c.id !== id));
    if (crew() === id) setCrew(null);
  };
  const add = () => {
    const id = `crew-${Date.now()}`;
    setCrews([...crews(), { id, label: `Crew ${crews().length + 1}` }]);
    setCrew(id);
  };
  return (
    <div class="example-group">
      <SectionTitle>A footer action and a row action</SectionTitle>
      <MutedBody>
        Delete a crew from its row, or add one from the footer. By keyboard, the right arrow goes to
        a row's action and Tab goes to the footer.
      </MutedBody>
      <div class="picker-demo" data-place="toolbar">
        <ClusterRow>
          <Picker
            label="Crew"
            options={crews()}
            picked={crew()}
            onPick={setCrew}
            placeholder="Pick a crew"
            rowAction={(row) => (
              <IconOnlyButton
                aria-label={`Delete ${row.option.label}`}
                onClick={() => remove(row.option.id)}
              >
                <Icon name="close" size="sm" />
              </IconOnlyButton>
            )}
            footer={
              <GhostButton onClick={add}>
                Add a crew
              </GhostButton>
            }
          />
          <SecondaryButton>Next to it</SecondaryButton>
        </ClusterRow>
      </div>
    </div>
  );
};

/** The first visit: no options yet, so the footer is all there is to open. */
const NothingYet: Component = () => {
  const [companies, setCompanies] = createSignal<readonly PickerOption<string>[]>([]);
  const [company, setCompany] = createSignal<string | null>(null);
  const add = () => {
    const id = `company-${companies().length + 1}`;
    setCompanies([...companies(), { id, label: `Company ${companies().length + 1}` }]);
    setCompany(id);
  };
  const reset = () => {
    setCompanies([]);
    setCompany(null);
  };
  return (
    <div class="example-group">
      <SectionTitle>No options yet</SectionTitle>
      <MutedBody>
        With a footer, the list opens on the footer alone. Without one, there is nothing to open.
      </MutedBody>
      <div class="picker-demo" data-place="toolbar">
        <ClusterRow>
          <Picker
            label="Company"
            options={companies()}
            picked={company()}
            onPick={setCompany}
            placeholder="No companies yet"
            footer={<GhostButton onClick={add}>+ Add company</GhostButton>}
          />
          <Picker
            label="Company, no footer"
            options={[]}
            picked={null}
            onPick={() => {}}
            placeholder="Nothing to open"
          />
          <SecondaryButton onClick={reset}>Remove all companies</SecondaryButton>
        </ClusterRow>
      </div>
    </div>
  );
};

export const PickerShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>Picker</SectionTitle>
      <MutedBody>
        Pick one item from a list. Change "Theme" at the top of the sidebar: the theme decides the
        look, and the place decides the size. "Sell the yard" is refused and says why.
      </MutedBody>
      <SmallButton onClick={() => setScenario(null)}>
        Pick nothing again
      </SmallButton>
    </div>
    <Place
      title="In an app header"
      note="As wide as the picked name, so a pick can move what follows. Plain text at rest. The frame and the arrow show on hover, on keyboard focus and while open. A touch screen always shows the arrow."
      place="header"
      picker={
        <Header>
          <ScenarioPicker />
        </Header>
      }
      today={
        <>
          <Header>
            <EllipsizedSubtleDropdown {...old()} />
          </Header>
          <Header>
            <InlineSubtleDropdown {...old()} />
          </Header>
        </>
      }
    />
    <Place
      title="In a SubHeader"
      note="The small control height, level with the row's buttons."
      place="sub-header"
      picker={
        <Bar>
          <ScenarioPicker />
        </Bar>
      }
      today={
        <>
          <Bar>
            <CompactDropdown {...old()} />
          </Bar>
          <Bar>
            <TitleDropdown {...old()} />
          </Bar>
        </>
      }
    />
    <Place
      title="In a toolbar"
      note="A row gives it no width, so it hugs its longest name."
      place="toolbar"
      picker={
        <ClusterRow>
          <ScenarioPicker />
          <SecondaryButton>Next to it</SecondaryButton>
        </ClusterRow>
      }
      today={
        <ClusterRow>
          <Dropdown {...old()} />
          <SecondaryButton>Next to it</SecondaryButton>
        </ClusterRow>
      }
    />
    <Place
      title="In a form"
      note="It fills the field, at the form's control height. The form draws the visible label."
      place="form"
      picker={
        <FormBody>
          <Field label="Scenario">
            <ScenarioPicker />
          </Field>
        </FormBody>
      }
      today={
        <FormBody>
          <Field label="Scenario (Dropdown)">
            <Dropdown {...old()} />
          </Field>
          <OldSelect label="Scenario (Select)" />
        </FormBody>
      }
    />
    <InModal />
    <WithActions />
    <NothingYet />
  </div>
);
