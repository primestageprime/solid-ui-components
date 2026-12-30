import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { RolePeopleDialog } from "./RolePeopleDialog";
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
