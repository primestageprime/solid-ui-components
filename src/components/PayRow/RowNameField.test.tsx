import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { Show } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { StackedRolePayRow } from "./PayRow";
import { RowNameField } from "./RowNameField";
import { renameOf } from "./rename";

const setup = (name = "Helper") => {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  render(() => <RowNameField name={name} onSave={onSave} onCancel={onCancel} />);
  const field = screen.getByLabelText<HTMLInputElement>(`New name for ${name}`);
  const type = (value: string) => fireEvent.input(field, { target: { value } });
  return { onSave, onCancel, field, type };
};

describe("renameOf", () => {
  it.each([
    ["Helper", " Lead ", "Lead"],
    ["Helper", "", null],
    ["Helper", "   ", null],
    ["Helper", " Helper ", null],
  ])("%s, typed %j, gives %j", (before, typed, name) => {
    expect(renameOf(before, typed)).toBe(name);
  });
});

describe("RowNameField", () => {
  it("takes focus with the name selected", () => {
    const { field } = setup();
    expect(document.activeElement).toBe(field);
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, 6]);
  });

  it("saves the trimmed name on Enter, once", () => {
    const { field, type, onSave, onCancel } = setup();
    type("  Lead helper ");
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.blur(field);
    expect(onSave.mock.calls).toEqual([["Lead helper"]]);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("saves on blur", () => {
    const { field, type, onSave } = setup();
    type("Lead");
    fireEvent.blur(field);
    expect(onSave.mock.calls).toEqual([["Lead"]]);
  });

  it("cancels on Escape, once, and keeps the key from what is round it", () => {
    const outside = vi.fn();
    document.addEventListener("keydown", outside);
    const { field, type, onSave, onCancel } = setup();
    type("Lead");
    fireEvent.keyDown(field, { key: "Escape" });
    fireEvent.blur(field);
    document.removeEventListener("keydown", outside);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
    expect(outside).not.toHaveBeenCalled();
  });

  it.each(["", "   ", "Helper"])("keeps the old name for %j", (value) => {
    const { field, type, onSave, onCancel } = setup();
    type(value);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSave).not.toHaveBeenCalled();
  });

  it("ignores the Enter that ends an input method's word", () => {
    const { field, onSave, onCancel } = setup();
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(onSave).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("reports once when the row takes it away", () => {
    const onSave = vi.fn();
    const Row = () => {
      const [name, setName] = createSignal("Helper");
      const [editing, setEditing] = createSignal(true);
      return (
        <StackedRolePayRow
          name={name()}
          value={1}
          range={null}
          axis={[0, 2]}
          format={String}
          amount="$1"
          heads={1}
          onRename={() => setEditing(true)}
          nameEditor={
            <Show when={editing()}>
              <RowNameField
                name={name()}
                onSave={(next) => {
                  onSave(next);
                  setName(next);
                  setEditing(false);
                }}
                onCancel={() => setEditing(false)}
              />
            </Show>
          }
        />
      );
    };
    render(() => <Row />);
    const field = screen.getByLabelText("New name for Helper");
    fireEvent.input(field, { target: { value: "Lead" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSave.mock.calls).toEqual([["Lead"]]);
    expect(screen.queryByLabelText("New name for Helper")).toBeNull();
  });
});
