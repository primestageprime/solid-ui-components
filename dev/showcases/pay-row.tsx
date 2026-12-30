// PayRow — one row of the payroll list: a group row (toggles open, a read-only
// bar at the mean) and its role rows (drag the pay, type the amount, step the
// heads, rename, ⋯).
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { GroupPayRow, PayRowIndent, PayRowList, RolePayRow } from "../../src/components/PayRow";
import { SectionTitle, MutedBody } from "../../src/components/Text";

const k = (v: number) => `$${Math.round(v / 1000)}k`;
const signedK = (d: number) => (d === 0 ? "" : `${d > 0 ? "+" : "−"}${Math.round(Math.abs(d) / 1000)}k`);

interface Role { id: string; name: string; pay: number; saved: number; range: [number, number]; heads: number; badges?: readonly string[] }

export const PayRowShowcase: Component = () => {
  const [open, setOpen] = createSignal(true);
  const [roles, setRoles] = createSignal<Role[]>([
    { id: "a", name: "Ana Torres", pay: 63_000, saved: 59_000, range: [55_000, 70_000], heads: 1 },
    { id: "s", name: "Senior tech", pay: 71_000, saved: 71_000, range: [65_000, 80_000], heads: 2 },
    { id: "n", name: "Estimator", pay: 60_000, saved: 60_000, range: [54_000, 66_000], heads: 1, badges: ["New"] },
  ]);
  const set = (id: string, patch: Partial<Role>) => setRoles(roles().map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const mean = () => roles().reduce((s, r) => s + r.pay * r.heads, 0) / roles().reduce((s, r) => s + r.heads, 0);
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>RolePayRow · GroupPayRow · PayRowList · PayRowIndent</SectionTitle>
        <MutedBody>A group, open, with its roles: drag a pay, type an amount, step the heads. The Estimator row carries a "New" badge.</MutedBody>
        <PayRowList class="pay-row-demo">
          <GroupPayRow name="Field Technicians" value={mean()} range={[55_000, 80_000]} format={k} amount={k(mean())} heads={roles().reduce((s, r) => s + r.heads, 0)} expanded={open()} onToggle={() => setOpen(!open())} />
          <Show when={open()}>
            <PayRowIndent>
            <For each={roles()}>
              {(r) => (
                <RolePayRow
                  name={r.name}
                  value={r.pay}
                  saved={r.saved}
                  range={r.range}
                  format={k}
                  step={1000}
                  amount={k(r.pay)}
                  delta={signedK(r.pay - r.saved)}
                  heads={r.heads}
                  {...(r.badges === undefined ? {} : { badges: r.badges })}
                  changed={r.pay !== r.saved}
                  menu={[{ id: "reset", label: "Reset" }]}
                  onMenu={() => set(r.id, { pay: r.saved })}
                  onMove={(pay) => set(r.id, { pay })}
                  onType={(t) => { const n = Number(t.replace(/[$,k]/g, "")) * (t.includes("k") ? 1000 : 1); if (Number.isFinite(n)) set(r.id, { pay: n }); }}
                  onHeads={(heads) => set(r.id, { heads: Math.max(1, heads) })}
                />
              )}
            </For>
            </PayRowIndent>
          </Show>
        </PayRowList>
      </div>
    </div>
  );
};
