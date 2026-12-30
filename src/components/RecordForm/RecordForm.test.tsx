import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, expect, it, vi } from "vitest";
import { CodeNote, FormSection, RecordForm, ResultLine } from "./index";

afterEach(cleanup);

it("puts the name, the badges, the state and the actions on the first line", () => {
  const { container } = render(() => (
    <RecordForm
      name="Rent"
      onRename={vi.fn()}
      badges={[{ label: "Expense", tip: "Money out" }, { label: "Monthly" }]}
      state="edited"
      actions={<button type="button">Save</button>}
      side={<p>side</p>}
    >
      <ResultLine lead="$1,850.00" rest=" every month" data-result-line />
      <FormSection title="Window">start</FormSection>
    </RecordForm>
  ));
  expect(container.textContent!.replace(/\n\s*/g, "")).toBe(
    "RentExpenseMonthlyeditedSave$1,850.00 every monthWINDOWstartside",
  );
  expect(container.querySelector("[data-result-line]")!.textContent).toBe(
    "$1,850.00 every month",
  );
});

it("renames from the pencil, and is plain text without onRename", () => {
  const onRename = vi.fn();
  const { container, getByRole, unmount } = render(() => (
    <RecordForm name="Rent" onRename={onRename}>
      fields
    </RecordForm>
  ));
  fireEvent.click(
    getByRole("button", { name: "Rename Rent" }).querySelector("svg")!,
  );
  const input = container.querySelector("input")!;
  fireEvent.input(input, { target: { value: "Office rent" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(onRename).toHaveBeenCalledWith("Office rent");
  unmount();
  const plain = render(() => <RecordForm name="Rent">fields</RecordForm>);
  expect(plain.container.querySelector("svg")).toBeNull();
});

it("opens the name for typing when renameNow turns true after the mount", () => {
  const [now, setNow] = createSignal(false);
  const { container } = render(() => (
    <RecordForm name="New item" onRename={vi.fn()} renameNow={now()}>
      fields
    </RecordForm>
  ));
  expect(container.querySelector("input")).toBeNull();
  setNow(true);
  expect(container.querySelector("input")!.value).toBe("New item");
});

it("keeps the fields mounted while the state and the badges change", () => {
  const [state, setState] = createSignal<string | undefined>(undefined);
  const { container } = render(() => (
    <RecordForm
      name="Rent"
      state={state()}
      badges={state() ? [] : [{ label: "Monthly" }]}
    >
      <input data-amount />
    </RecordForm>
  ));
  const field = container.querySelector("[data-amount]");
  setState("edited");
  expect(container.querySelector("[data-amount]")).toBe(field);
});

it("builds the side block once", () => {
  const build = vi.fn();
  const Side = () => {
    build();
    return <p>side</p>;
  };
  render(() => (
    <RecordForm name="Rent" side={<Side />}>
      fields
    </RecordForm>
  ));
  expect(build).toHaveBeenCalledTimes(1);
});

it("CodeNote says why, then shows the code as written", () => {
  const code = '{\n  "a": 1\n}';
  const { container } = render(() => (
    <CodeNote note="No form yet" code={code} />
  ));
  expect(container.querySelector("pre")!.textContent).toBe(code);
  expect(container.textContent).toContain("No form yet");
});
