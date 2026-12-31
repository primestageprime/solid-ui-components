import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { RolePeopleDialog } from "./RolePeopleDialog";
import { RowPersonField } from "./RowNameField";
import { RowPeople } from "./RowPeople";

describe("RowPeople", () => {
  it("names the people, with every full name in the title", () => {
    render(() => <RowPeople people={["Bob Ruiz", "Cal Meyer"]} heads={3} />);
    expect(screen.getByTitle("Bob Ruiz, Cal Meyer").textContent).toBe("Bob, Cal +1");
  });
  it("draws nothing for a role with no names", () => {
    const { container } = render(() => <RowPeople people={[]} heads={3} />);
    expect(container.childElementCount).toBe(0);
  });
});

describe("RowPeople with onRename", () => {
  it("makes each name a button that says whose it is, on the same text", () => {
    const onRename = vi.fn();
    const { container } = render(() => <RowPeople people={["Bob Ruiz", "Bob Ruiz", "Cal Meyer"]} heads={4} onRename={onRename} />);
    expect(container.textContent).toBe("Bob R., Bob R., Cal +1");
    fireEvent.click(screen.getAllByRole("button", { name: "Rename Bob Ruiz" })[1]);
    expect(onRename.mock.calls).toEqual([[1]]);
  });
  it("shows the editor in the names' place", () => {
    const onSave = vi.fn();
    render(() => <RowPeople people={["Bob Ruiz"]} heads={1} onRename={() => {}} editor={<RowPersonField name="Bob Ruiz" onSave={onSave} onCancel={() => {}} />} />);
    expect(screen.queryByRole("button")).toBeNull();
    const field = screen.getByLabelText("New name for Bob Ruiz");
    fireEvent.input(field, { target: { value: "Rob Ruiz" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSave.mock.calls).toEqual([["Rob Ruiz"]]);
  });
});

describe("RolePeopleDialog", () => {
  it("has a field for each head, takes an empty one, and answers with the trimmed names", async () => {
    const onSubmit = vi.fn(async () => ({ kind: "done" }) as const);
    render(() => <RolePeopleDialog open role="Helper" names={["Gus Holt", ""]} onClose={() => {}} onSubmit={onSubmit} />);
    fireEvent.input(screen.getByLabelText("Person 2"), { target: { value: " Ivy Chen " } });
    fireEvent.input(screen.getByLabelText("Person 1"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledWith(["", "Ivy Chen"]);
  });
  it("starts from the names of now each time it opens", () => {
    const [open, setOpen] = createSignal(true);
    render(() => <RolePeopleDialog open={open()} role="CEO" names={["Peter"]} onClose={() => setOpen(false)} onSubmit={async () => ({ kind: "done" })} />);
    fireEvent.input(screen.getByLabelText("Name"), { target: { value: "X" } });
    setOpen(false);
    setOpen(true);
    expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe("Peter");
  });
});
