// Fixed-Option Variants — six curried variants that bake one option which a
// consumer passed at every call. Each section shows the variant beside the
// component it curries, so the one difference is visible.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SmallButton } from "../../src/components/Button";
import { Icon, SmallIcon } from "../../src/components/Icon";
import { EllipsisText } from "../../src/components/DataDisplay/EllipsisText";
import {
  ClusterRow,
  NarrowStack,
  FlexRow,
  HugClusterRow,
  ProportionalItem,
  ProportionalStack,
  SpacedStack,
  TightStack,
  UnclippedProportionalItem,
  YieldingBox,
} from "../../src/components/Layout";
import { Modal, SmallModal } from "../../src/components/Modal";
import { FillSimplePanel, SimplePanel } from "../../src/components/Panel";
import { CompactTable, DenseTable, textCol } from "../../src/components/Table";
import { MutedBody, SectionTitle, TextBody, TextLabel } from "../../src/components/Text";
import { SpanTooltip } from "../../src/components/Tooltip";

interface Bill {
  id: string;
  name: string;
  due: string;
}

const BILLS: Bill[] = Array.from({ length: 14 }, (_, i) => ({
  id: `bill-${i + 1}`,
  name: `Bill ${i + 1}`,
  due: `Day ${i + 1}`,
}));

const COLUMNS = [
  textCol<Bill>("name", "Name"),
  textCol<Bill>("due", "Due"),
];

const LINES = Array.from({ length: 8 }, (_, i) => `Line ${i + 1}`);

const Lines: Component = () => (
  <TightStack>
    <For each={LINES}>{(line) => <TextBody>{line}</TextBody>}</For>
  </TightStack>
);

type Open = "small" | "default" | null;

export const FixedOptionVariantsShowcase: Component = () => {
  const [open, setOpen] = createSignal<Open>(null);
  const [presses, setPresses] = createSignal(0);
  const close = () => setOpen(null);
  return (
    <div class="component-section component-section--full">
      <SpacedStack>
        <NarrowStack>
          <SectionTitle>SmallModal</SectionTitle>
          <MutedBody>Always 360px wide. The default Modal is as wide as its content.</MutedBody>
          <ClusterRow>
            <SmallButton onClick={() => setOpen("small")}>Open SmallModal</SmallButton>
            <SmallButton onClick={() => setOpen("default")}>Open Modal</SmallButton>
          </ClusterRow>
          <SmallModal open={open() === "small"} onClose={close} title="SmallModal">
            <TextBody>One field or one short list.</TextBody>
          </SmallModal>
          <Modal open={open() === "default"} onClose={close} title="Modal">
            <TextBody>The default size.</TextBody>
          </Modal>
        </NarrowStack>

        <NarrowStack>
          <SectionTitle>SmallIcon</SectionTitle>
          <MutedBody>Left: SmallIcon. Right: Icon at its default size.</MutedBody>
          <ClusterRow>
            <SmallIcon name="check" />
            <SmallIcon name="check" variant="solid" />
            <Icon name="check" />
            <Icon name="check" variant="solid" />
          </ClusterRow>
        </NarrowStack>

        <NarrowStack>
          <SectionTitle>SpanTooltip</SectionTitle>
          <MutedBody>Hover the button, then press it. The button still answers.</MutedBody>
          <ClusterRow>
            <SpanTooltip content="A tooltip around a button">
              <SmallButton onClick={() => setPresses((n) => n + 1)}>Press me</SmallButton>
            </SpanTooltip>
            <TextBody>Presses: {presses()}</TextBody>
          </ClusterRow>
        </NarrowStack>

        <NarrowStack>
          <SectionTitle>FillSimplePanel</SectionTitle>
          <MutedBody>Two cells of one height. Left: FillSimplePanel. Right: SimplePanel.</MutedBody>
          <div class="fixed-option-cells-demo">
            <div>
              <FillSimplePanel>
                <TextLabel>Fills its cell</TextLabel>
              </FillSimplePanel>
            </div>
            <div>
              <SimplePanel>
                <TextLabel>As tall as its text</TextLabel>
              </SimplePanel>
            </div>
          </div>
        </NarrowStack>

        <NarrowStack>
          <SectionTitle>DenseTable</SectionTitle>
          <MutedBody>14 rows. Left: DenseTable, full height. Right: CompactTable, capped at 300px.</MutedBody>
          <div class="fixed-option-tables-demo">
            <DenseTable data={BILLS} columns={COLUMNS} />
            <CompactTable data={BILLS} columns={COLUMNS} />
          </div>
        </NarrowStack>

        <NarrowStack>
          <SectionTitle>UnclippedProportionalItem</SectionTitle>
          <MutedBody>
            Eight lines in a short box. Left: ProportionalItem scrolls. Right:
            UnclippedProportionalItem does not, so its child must own the scroll.
          </MutedBody>
          <div class="fixed-option-cells-demo fixed-option-cells-demo--overflow">
            <div>
              <ProportionalStack>
                <ProportionalItem>
                  <Lines />
                </ProportionalItem>
              </ProportionalStack>
            </div>
            <div>
              <ProportionalStack>
                <UnclippedProportionalItem>
                  <Lines />
                </UnclippedProportionalItem>
              </ProportionalStack>
            </div>
          </div>
        </NarrowStack>

        <NarrowStack>
          <SectionTitle>YieldingBox</SectionTitle>
          <MutedBody>
            Narrow the window: the name gives way, and the label after it keeps
            its width.
          </MutedBody>
          <FlexRow>
            <YieldingBox>
              <EllipsisText tooltip="Heavy winter with a large customer stopping early, and two more crews from the spring on" />
            </YieldingBox>
            <HugClusterRow>
              <TextLabel>Unsaved</TextLabel>
            </HugClusterRow>
          </FlexRow>
        </NarrowStack>
      </SpacedStack>
    </div>
  );
};
