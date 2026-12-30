// ContractTypeCard — one projected contract type: the name, three vertical
// dials (Avg amount, Avg duration, Cost share), reset, remove and Details.
// NewContractTypeCard — the "+ New type" card beside them. Remove a type and
// RemovedContractTypesCard offers it back.
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  ContractTypeCard,
  ContractTypeCardRow,
  ContractTypeDials,
  NewContractTypeCard,
  RemovedContractTypesCard,
  type ContractTypeRanges,
} from "../../src/components/ContractTypeCard";
import { SectionTitle, MutedBody } from "../../src/components/Text";

interface Type {
  id: string;
  name: string;
  cents: number;
  savedCents: number;
  days: number;
  savedDays: number;
  cost: number;
  savedCost: number;
}

const RANGES: ContractTypeRanges = { amountMaxCents: 5_000_000, amountStepCents: 10_000, daysMax: 60 };

const SEED: readonly Type[] = [
  { id: "roof", name: "Roofing", cents: 1_250_000, savedCents: 1_000_000, days: 12, savedDays: 12, cost: 60, savedCost: 60 },
  { id: "ext", name: "Exterior", cents: 2_400_000, savedCents: 2_400_000, days: 21, savedDays: 21, cost: 55, savedCost: 55 },
];

const touched = (t: Type): boolean => t.cents !== t.savedCents || t.days !== t.savedDays || t.cost !== t.savedCost;
const reset = (t: Type): Type => ({ ...t, cents: t.savedCents, days: t.savedDays, cost: t.savedCost });

export const ContractTypeCardShowcase: Component = () => {
  const [types, setTypes] = createSignal<readonly Type[]>(SEED);
  const [removed, setRemoved] = createSignal<readonly Type[]>([]);
  const [dials, setDials] = createSignal({ cents: 900_000, days: 10 });
  const [draft, setDraft] = createSignal({ name: "", cents: 0, days: 0 });
  const set = (id: string, patch: Partial<Type>) =>
    setTypes(types().map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const add = () => {
    const d = draft();
    const name = d.name.trim();
    if (name === "" || d.cents <= 0) return;
    setTypes([...types(), { id: name.toLowerCase(), name, cents: d.cents, savedCents: d.cents, days: d.days, savedDays: d.days, cost: 0, savedCost: 0 }]);
    setDraft({ name: "", cents: 0, days: 0 });
  };
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>ContractTypeCard · NewContractTypeCard</SectionTitle>
        <MutedBody>
          Drag or type a dial. Reset is live once a figure moves. Roofing shows a warning and a note.
          Name a new type, set its amount, then press New contract type.
        </MutedBody>
        <div class="contract-type-card-demo">
          <ContractTypeCardRow>
          <For each={types()}>
            {(t) => (
              <ContractTypeCard
                id={t.id}
                name={t.name}
                amountCents={t.cents}
                savedAmountCents={t.savedCents}
                days={t.days}
                savedDays={t.savedDays}
                ranges={RANGES}
                costPct={t.cost}
                savedCostPct={t.savedCost}
                touched={touched(t)}
                {...(t.id === "roof"
                  ? {
                      warning: { title: "Roofing has two lines", description: "This card edits the first line only." },
                      notes: ["Forecast defaults: 30/70 split"],
                    }
                  : {})}
                onName={(name) => set(t.id, { name })}
                onAmount={(cents) => set(t.id, { cents })}
                onDays={(days) => set(t.id, { days })}
                onCostPct={(cost) => set(t.id, { cost })}
                onReset={() => setTypes(types().map((x) => (x.id === t.id ? reset(x) : x)))}
                onRemove={() => {
                  setRemoved([...removed(), t]);
                  setTypes(types().filter((x) => x.id !== t.id));
                }}
                onDetails={() => {}}
              />
            )}
          </For>
          <Show when={removed().length > 0}>
            <RemovedContractTypesCard
              types={removed()}
              onPutBack={(id) => {
                setTypes([...types(), ...removed().filter((x) => x.id === id)]);
                setRemoved(removed().filter((x) => x.id !== id));
              }}
            />
          </Show>
          <NewContractTypeCard
            name={draft().name}
            amountCents={draft().cents}
            days={draft().days}
            ranges={RANGES}
            onName={(name) => setDraft({ ...draft(), name })}
            onAmount={(cents) => setDraft({ ...draft(), cents })}
            onDays={(days) => setDraft({ ...draft(), days })}
            onAdd={add}
          />
          </ContractTypeCardRow>
        </div>
      </div>
      <div class="example-group">
        <SectionTitle>ContractTypeDials</SectionTitle>
        <MutedBody>The dials alone, fresh (no prior, they read "New"), with no cost dial.</MutedBody>
        <div class="contract-type-dials-demo">
          <ContractTypeDials
            id="alone"
            fresh
            amountCents={dials().cents}
            savedAmountCents={null}
            days={dials().days}
            savedDays={null}
            ranges={RANGES}
            onAmount={(cents) => setDials({ ...dials(), cents })}
            onDays={(days) => setDials({ ...dials(), days })}
          />
        </div>
      </div>
    </div>
  );
};
