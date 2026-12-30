// ContractTypeDetails — a field for every figure of one contract type, with
// its SplitInput and RoleHoursFields.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  ContractTypeDetails,
  type RoleHours,
} from "../../src/components/ContractTypeDetails";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CHOICES = [
  { id: "3000", label: "30/70" },
  { id: "4000", label: "40/60" },
  { id: "custom", label: "Custom" },
];

export const ContractTypeDetailsShowcase: Component = () => {
  const [name, setName] = createSignal("Roofing");
  const [amount, setAmount] = createSignal<number | undefined>(12_500);
  const [days, setDays] = createSignal<number | undefined>(14);
  const [cost, setCost] = createSignal("60");
  const [choice, setChoice] = createSignal("3000");
  const [percent, setPercent] = createSignal<number | undefined>(25);
  const [counts, setCounts] = createSignal<readonly number[]>(LABELS.map((_, i) => (i % 3) + 1));
  const [roles, setRoles] = createSignal<readonly RoleHours[]>([{ role: "laborer", low: 40, high: 60 }]);
  return (
    <div class="component-section">
      <SectionTitle>ContractTypeDetails</SectionTitle>
      <MutedBody>Pick Custom for the deposit field. Add a role for its hours.</MutedBody>
      <ContractTypeDetails
        name={name()}
        amount={amount()}
        days={days()}
        costShare={cost()}
        notes={["A split pays the deposit when the work starts and the rest when it ends."]}
        split={{
          label: "Split",
          choices: CHOICES,
          choice: choice(),
          percent: choice() === "custom" ? { label: "Deposit %", value: percent() } : null,
          onChoice: setChoice,
          onPercent: setPercent,
        }}
        months={LABELS.map((label, i) => ({ label, count: counts()[i] ?? 0 }))}
        roleHours={{
          roles: roles(),
          canAdd: (role) => role.trim() !== "" && !roles().some((row) => row.role === role.trim()),
          onAdd: (role) => setRoles((rows) => [...rows, { role: role.trim(), low: 0, high: 0 }]),
          onRemove: (role) => setRoles((rows) => rows.filter((row) => row.role !== role)),
          onHours: (role, end, hours) =>
            setRoles((rows) => rows.map((row) => (row.role === role ? { ...row, [end]: hours ?? 0 } : row))),
        }}
        onName={setName}
        onAmount={setAmount}
        onDays={setDays}
        onCostShare={setCost}
        onMonth={(month, count) => setCounts((all) => all.map((n, i) => (i === month ? (count ?? 0) : n)))}
      />
    </div>
  );
};
