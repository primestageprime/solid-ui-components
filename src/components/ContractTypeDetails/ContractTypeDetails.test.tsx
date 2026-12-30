import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { type FakeSizer, installFakeSizer } from "../../test-utils";
import { ContractTypeDetails, type ContractTypeDetailsProps } from "./ContractTypeDetails";
import { RoleHoursFields, type RoleHours } from "./RoleHoursFields";
import { SplitInput } from "./SplitInput";

let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const field = (root: HTMLElement, name: string): HTMLInputElement =>
  root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
    .closest(".sui-number-input")!
    .querySelector<HTMLInputElement>(".sui-number-input__input")!;
const settle = (input: HTMLInputElement, text: string): void => {
  fireEvent.input(input, { target: { value: text } });
  fireEvent.change(input);
};

const props = (over: Partial<ContractTypeDetailsProps> = {}): ContractTypeDetailsProps => ({
  name: "Garden",
  amount: 12_500,
  days: 14,
  split: {
    label: "Split",
    choices: [{ id: "30", label: "30/70" }, { id: "custom", label: "Custom" }],
    choice: "30",
    percent: null,
    onChoice: () => {},
    onPercent: () => {},
  },
  costShare: "60",
  notes: ["A split pays the deposit first."],
  months: MONTHS.map((label, i) => ({ label, count: i })),
  onName: () => {},
  onAmount: () => {},
  onDays: () => {},
  onCostShare: () => {},
  onMonth: () => {},
  ...over,
});

describe("ContractTypeDetails", () => {
  it("shows every figure of the type, and the hours only when they are given", () => {
    const { container, getByText, queryByText } = render(() => <ContractTypeDetails {...props({ monthsNote: "Dated counts add 3." })} />);
    expect(field(container, "type-amount").value).toBe("$12,500.00");
    expect(field(container, "type-days").value).toBe("14");
    expect(MONTHS.map((_, i) => field(container, `type-month-${i}`).value)).toEqual(MONTHS.map((_, i) => String(i)));
    expect(getByText("A split pays the deposit first.")).toBeTruthy();
    expect(getByText("Dated counts add 3.")).toBeTruthy();
    expect(queryByText("Hours per contract, by role")).toBeNull();
  });
  it("answers each edit with the figure of its field", () => {
    const onAmount = vi.fn();
    const onDays = vi.fn();
    const onMonth = vi.fn();
    const onCostShare = vi.fn();
    const onName = vi.fn();
    const { container, getByLabelText } = render(() => <ContractTypeDetails {...props({ onAmount, onDays, onMonth, onCostShare, onName })} />);
    settle(field(container, "type-amount"), "900");
    settle(field(container, "type-days"), "3");
    settle(field(container, "type-month-7"), "4");
    fireEvent.change(getByLabelText("Cost share %"), { target: { value: "" } });
    fireEvent.change(getByLabelText("Name"), { target: { value: "Roof" } });
    expect(onAmount).toHaveBeenLastCalledWith(900);
    expect(onDays).toHaveBeenLastCalledWith(3);
    expect(onMonth).toHaveBeenLastCalledWith(7, 4);
    expect(onCostShare).toHaveBeenLastCalledWith("");
    expect(onName).toHaveBeenLastCalledWith("Roof");
  });
  it("keeps a month's field while its count moves", () => {
    const [count, setCount] = createSignal(1);
    const { container } = render(() => <ContractTypeDetails {...props()} months={MONTHS.map((label) => ({ label, count: count() }))} />);
    const before = field(container, "type-month-0");
    setCount(5);
    expect(field(container, "type-month-0")).toBe(before);
    expect(before.value).toBe("5");
  });
});

describe("SplitInput", () => {
  it("opens the percent while it is given, and answers both", () => {
    const [custom, setCustom] = createSignal(false);
    const onPercent = vi.fn();
    const { container, getByText } = render(() => (
      <SplitInput
        label="Split"
        choices={[{ id: "30", label: "30/70" }, { id: "custom", label: "Custom" }]}
        choice={custom() ? "custom" : "30"}
        percent={custom() ? { label: "Deposit %", value: 25 } : null}
        onChoice={(id) => setCustom(id === "custom")}
        onPercent={onPercent}
      />
    ));
    expect(container.querySelector("input[name=split-percent]")).toBeNull();
    fireEvent.click(getByText("Custom"));
    settle(field(container, "split-percent"), "45");
    expect(onPercent).toHaveBeenLastCalledWith(45);
  });
});

describe("RoleHoursFields", () => {
  const draw = (start: readonly RoleHours[]) => {
    const [roles, setRoles] = createSignal(start);
    const onHours = vi.fn((role: string, end: "low" | "high", hours: number | undefined) =>
      setRoles((rows) => rows.map((row) => (row.role === role ? { ...row, [end]: hours ?? 0 } : row))),
    );
    const view = render(() => (
      <RoleHoursFields
        roles={roles()}
        onHours={onHours}
        onRemove={(role) => setRoles((rows) => rows.filter((row) => row.role !== role))}
        onAdd={(role) => setRoles((rows) => [...rows, { role, low: 0, high: 0 }])}
        canAdd={(role) => role !== "" && !roles().some((row) => row.role === role)}
      />
    ));
    return { ...view, onHours };
  };
  it("adds a role once it has a new name, and clears the field", () => {
    const { getByText, getByLabelText, container } = draw([]);
    const add = getByText("Add role").closest("button")!;
    expect(getByText(/No roles yet/)).toBeTruthy();
    expect(add.disabled).toBe(true);
    expect(add.title).toBe("Type a role this type doesn't list yet");
    const name = getByLabelText("New role") as HTMLInputElement;
    fireEvent.input(name, { target: { value: "painter" } });
    fireEvent.click(add);
    expect(field(container, "role-painter-low").value).toBe("0");
    expect(name.value).toBe("");
  });
  it("keeps the row's fields while its hours move, and removes a row", () => {
    const { container, getByLabelText, onHours } = draw([{ role: "laborer", low: 40, high: 60 }]);
    const low = field(container, "role-laborer-low");
    settle(low, "45");
    expect(onHours).toHaveBeenLastCalledWith("laborer", "low", 45);
    expect(field(container, "role-laborer-low")).toBe(low);
    fireEvent.click(getByLabelText("Remove laborer"));
    expect(container.querySelector("input[name=role-laborer-low]")).toBeNull();
  });
});
