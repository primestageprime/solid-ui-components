// PanelRegionGrid: a list, its detail and short facts, at shares of the width.
// Two frames show its two arrangements. Pick an item: nothing moves.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  DD,
  DRow,
  DT,
  DTable,
  EarlyRegionGrid,
  EasedHeightBox,
  GroupedBucketQueue,
  MutedBody,
  PanelRegionGrid,
  ProportionalItem,
  ProportionalStack,
  ScrollFillColumn,
  SmallOutlinedButton,
  SectionTitle,
  SubsectionTitle,
  TextBody,
} from "../../src";

interface Item {
  readonly id: string;
  readonly bucket: string;
  readonly name: string;
  readonly rule: string;
}
const GROUPS = [
  { key: "a", label: "Group A", bucketKey: "a" },
  { key: "b", label: "Group B", bucketKey: "b" },
];
const ITEMS: readonly Item[] = [
  { id: "1", bucket: "a", name: "Item 1", rule: "Fires on the first day of each month." },
  { id: "2", bucket: "a", name: "Item 2", rule: "Fires every second Friday, and on the last working day of a quarter when that day is not a Friday." },
  { id: "3", bucket: "b", name: "Item 3 with a longer name", rule: "Fires once a year." },
  { id: "4", bucket: "b", name: "Item 4", rule: "Fires every Monday." },
];
const FACTS = [
  ["Date", "Mon 4 Jan"],
  ["Week", "1, odd"],
  ["In", "100"],
  ["Out", "40"],
  ["Balance", "560"],
] as const;

const Panels: Component = () => {
  const [selected, setSelected] = createSignal("1");
  const item = () => ITEMS.find((i) => i.id === selected());
  return (
    <PanelRegionGrid
      side={
        <ScrollFillColumn>
          <GroupedBucketQueue<Item>
            groups={GROUPS}
            items={[...ITEMS]}
            bucketOf={(i) => i.bucket}
            keyOf={(i) => i.id}
            selectedKey={selected()}
            onSelect={setSelected}
            renderItem={(i) => <TextBody>{i.name}</TextBody>}
          />
        </ScrollFillColumn>
      }
      main={
        <ScrollFillColumn>
          <SubsectionTitle>{item()?.name}</SubsectionTitle>
          <TextBody>{item()?.rule}</TextBody>
        </ScrollFillColumn>
      }
      aside={
        <ScrollFillColumn>
          <DTable>
            <For each={FACTS}>
              {([label, value]) => (
                <DRow>
                  <DT>{label}</DT>
                  <DD>{value}</DD>
                </DRow>
              )}
            </For>
          </DTable>
        </ScrollFillColumn>
      }
    />
  );
};

/** A chart's place over the panels at 1:1.618, as a page stacks them. */
const Page: Component = () => (
  <ProportionalStack direction="column">
    <ProportionalItem weight={1}>
      <div class="layout-box">
        <strong>chart</strong>
        <span>1 share of the height; the panels have 1.618</span>
      </div>
    </ProportionalItem>
    <ProportionalItem weight={1.618}>
      <Panels />
    </ProportionalItem>
  </ProportionalStack>
);

const EasedHeightDemo: Component = () => {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <SmallOutlinedButton onClick={() => setOpen(!open())}>
        {open() ? "Close the form" : "Open a form: the chart gives room"}
      </SmallOutlinedButton>
      <EasedHeightBox heightPx={open() ? 90 : 220}>
        <Panels />
      </EasedHeightBox>
    </>
  );
};

export const PanelRegionGridShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>PanelRegionGrid</SectionTitle>
      <MutedBody>
        The grid reads its own width. Each frame's corner drags.
      </MutedBody>
      <SubsectionTitle>From 900px: side, main, aside at 1:2:1</SubsectionTitle>
      <div class="layout-frame" data-width="1200">
        <Page />
      </div>
      <SubsectionTitle>
        Under 900px: side at full height, main over aside at 1.618:1
      </SubsectionTitle>
      <div class="layout-frame" data-width="768">
        <Page />
      </div>
      <SectionTitle>EarlyRegionGrid</SectionTitle>
      <MutedBody>A RegionGrid that is wide from 1200px, not from 1400px.</MutedBody>
      <div class="layout-frame" data-width="1200">
        <EarlyRegionGrid side="side" main="main" aside="aside" />
      </div>
      <SectionTitle>EasedHeightBox</SectionTitle>
      <EasedHeightDemo />
    </div>
  </div>
);
