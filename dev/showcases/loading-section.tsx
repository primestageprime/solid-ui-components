// LoadingSection — a page of three sections, each with its own data. Load it in
// 0.3 s and no bar shows; load it one section after another and each one fills
// by itself, with nothing below it moving.
import { type Component, For, Show, createSignal, onCleanup } from "solid-js";
import {
  SmallGhostButton,
  CardSkeleton,
  CardSurface,
  ClusterRow,
  DenseLabelTable,
  FieldTable,
  FieldTableSkeleton,
  FillLoadingSection,
  LoadingSection,
  LooseCardGrid,
  MutedBody,
  NarrowStack,
  RowSkeleton,
  BaselineSpreadRow,
  SectionTitle,
  SpacedStack,
  type TableColumn,
  TableSkeleton,
  TextBody,
  TextTitle,
  fields,
  intCol,
  textCol,
} from "../../src";

interface Yard {
  name: string;
  orders: number;
}

const YARDS: Yard[] = [
  { name: "North Yard", orders: 42 },
  { name: "River Dock", orders: 17 },
  { name: "Hill Store", orders: 8 },
];

const SAMPLE: Yard = { name: "Long Yard", orders: 20 };

const COLUMNS: TableColumn<Yard>[] = [
  textCol<Yard>("name", "Yard", { data: YARDS }),
  intCol<Yard>("orders", "Orders", { data: YARDS }),
];

const REGISTRY = {
  name: fields.nameCol<Yard>("name"),
  orders: fields.intCol<Yard>("orders"),
};

const MANY = Array.from({ length: 30 }, (_, i) => ({ name: `Yard ${i + 1}`, orders: i * 3 }));

/** When each section's data arrives, in ms. */
interface Pace {
  cards: number;
  table: number;
  rows: number;
  panel: number;
}

const QUICK: Pace = { cards: 300, table: 300, rows: 300, panel: 300 };
const IN_TURN: Pace = { cards: 2000, table: 3000, rows: 4000, panel: 5000 };

/** `value`, once `ms` have passed. */
const after = <T,>(ms: number, value: T) => {
  const [data, setData] = createSignal<T>();
  const timer = setTimeout(() => setData(() => value), ms);
  onCleanup(() => clearTimeout(timer));
  return data;
};

const DemoPage: Component<{ pace: Pace }> = (props) => {
  const cards = after(props.pace.cards, YARDS);
  const table = after(props.pace.table, YARDS);
  const rows = after(props.pace.rows, YARDS);
  const panel = after(props.pace.panel, MANY);
  return (
    <SpacedStack data-loading-demo="">
      <LoadingSection
        label="Yards"
        data={cards()}
        skeleton={
          <LooseCardGrid>
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
          </LooseCardGrid>
        }
      >
        {(yards) => (
          <LooseCardGrid>
            <For each={yards()}>
              {(yard) => (
                <CardSurface>
                  <NarrowStack>
                    <TextTitle>{yard.name}</TextTitle>
                    <TextBody>{yard.orders} orders are open.</TextBody>
                  </NarrowStack>
                </CardSurface>
              )}
            </For>
          </LooseCardGrid>
        )}
      </LoadingSection>
      <LoadingSection
        label="Orders by yard"
        data={table()}
        skeleton={<TableSkeleton table={DenseLabelTable} columns={COLUMNS} rows={3} sample={SAMPLE} />}
      >
        {(yards) => <DenseLabelTable columns={COLUMNS} data={yards()} />}
      </LoadingSection>
      <LoadingSection
        label="Today"
        data={rows()}
        skeleton={
          <NarrowStack>
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </NarrowStack>
        }
      >
        {(yards) => (
          <NarrowStack>
            <For each={yards()}>
              {(yard) => (
                <BaselineSpreadRow>
                  <TextBody>{yard.name}</TextBody>
                  <TextBody>{yard.orders}</TextBody>
                </BaselineSpreadRow>
              )}
            </For>
          </NarrowStack>
        )}
      </LoadingSection>
      <div class="loading-section-fill-demo">
        <FillLoadingSection
          label="All yards"
          data={panel()}
          skeleton={
            <FieldTableSkeleton fields={["name", "orders"]} registry={REGISTRY} rows={12} sample={SAMPLE} />
          }
        >
          {(yards) => <FieldTable fields={["name", "orders"]} registry={REGISTRY} data={yards()} />}
        </FillLoadingSection>
      </div>
      <MutedBody data-loading-foot="">The line under the page never moves.</MutedBody>
    </SpacedStack>
  );
};

export const LoadingSectionShowcase: Component = () => {
  // A new object on each click, so the same pace can run again.
  const [pace, setPace] = createSignal<Pace>({ ...IN_TURN });
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>LoadingSection</SectionTitle>
        <ClusterRow>
          <SmallGhostButton onClick={() => setPace({ ...QUICK })}>Load in 0.3 s</SmallGhostButton>
          <SmallGhostButton onClick={() => setPace({ ...IN_TURN })}>Load one after another</SmallGhostButton>
        </ClusterRow>
        <Show when={pace()} keyed>
          {(now) => <DemoPage pace={now} />}
        </Show>
      </div>
    </div>
  );
};
