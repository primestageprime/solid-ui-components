// AssetCard — one asset on the CapEx builder: title, in-use switch, the
// quantity dial (left arrow: the month before; thumb: from the month on) and
// the total. More opens AssetDetails, the full editor.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { AssetCard, AssetDetails, type AssetTerm } from "../../src/components/AssetCard";
import { ShrinkCardRow } from "../../src/components/Layout";
import { SectionTitle, MutedBody } from "../../src/components/Text";

interface Asset {
  id: string;
  name: string;
  vendor: string;
  on: boolean;
  qty: number;
  prior: number;
  price: number;
  way: string;
  usedBy: string[];
  terms: AssetTerm[];
}

const short = (cents: number): string => `$${Math.round(cents / 100_000)}k`;
const full = (cents: number): string => `$${Math.round(cents / 100).toLocaleString("en-US")}`;

const WAYS = [
  { value: "buy", label: "Buy" },
  { value: "loan", label: "Loan" },
  { value: "lease", label: "Lease" },
  { value: "rent", label: "Rent" },
];
const TYPES = [
  { value: "roof", label: "Roofing" },
  { value: "ext", label: "Exterior" },
];
const termsOf = (way: string): AssetTerm[] =>
  way === "buy"
    ? []
    : [
        { id: "deposit", label: "Deposit", kind: "money", value: 200_000, hint: "Due at signing for each unit" },
        { id: "payment", label: "Payment", kind: "money", value: 45_000, hint: "Monthly payment for each unit" },
        { id: "months", label: "Months", kind: "count", value: 36, hint: "Length of the term" },
      ];

const SEED: Asset[] = [
  { id: "exc", name: "Excavator", vendor: "CAT", on: true, qty: 4, prior: 2, price: 1_200_000, way: "loan", usedBy: ["roof"], terms: termsOf("loan") },
  { id: "van", name: "Crew van", vendor: "Ford", on: false, qty: 1, prior: 1, price: 4_500_000, way: "buy", usedBy: [], terms: [] },
];

export const AssetCardShowcase: Component = () => {
  const [assets, setAssets] = createSignal<Asset[]>(SEED);
  const set = (id: string, patch: Partial<Asset>) => setAssets(assets().map((a) => (a.id === id ? { ...a, ...patch } : a)));
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>AssetCard · AssetDetails</SectionTitle>
        <MutedBody>Drag the quantity. Switch the van on. More opens the full editor.</MutedBody>
        <div class="asset-card-demo">
          <ShrinkCardRow>
            <For each={assets()}>
              {(a, i) => (
                <AssetCard
                  title={`${i() + 1}. ${a.name}`}
                  name={a.name}
                  inUse={a.on}
                  monthLabel="Mar 2027"
                  quantity={a.qty}
                  prior={a.prior}
                  priceCents={a.price}
                  totalOf={(qty) => a.price * qty}
                  format={short}
                  formatExact={full}
                  onInUse={(on) => set(a.id, { on })}
                  onQuantity={(qty) => set(a.id, { qty })}
                  details={
                    <AssetDetails
                      id={a.id}
                      name={a.name}
                      vendor={a.vendor}
                      inUse={a.on}
                      monthLabel="Mar 2027"
                      priceCents={a.price}
                      quantity={a.qty}
                      totalCents={a.price * a.qty}
                      format={full}
                      usedByOptions={TYPES}
                      usedBy={a.usedBy}
                      acquisitions={WAYS}
                      acquisition={a.way}
                      terms={a.terms}
                      onName={(name) => set(a.id, { name })}
                      onVendor={(vendor) => set(a.id, { vendor })}
                      onInUse={(on) => set(a.id, { on })}
                      onPrice={(price) => set(a.id, { price })}
                      onQuantity={(qty) => set(a.id, { qty })}
                      onUsedBy={(usedBy) => set(a.id, { usedBy })}
                      onAcquisition={(way) => set(a.id, { way, terms: termsOf(way) })}
                      onTerm={(id, value) => set(a.id, { terms: a.terms.map((t) => (t.id === id ? { ...t, value } : t)) })}
                      onRemove={() => setAssets(assets().filter((x) => x.id !== a.id))}
                    />
                  }
                />
              )}
            </For>
          </ShrinkCardRow>
        </div>
      </div>
    </div>
  );
};
