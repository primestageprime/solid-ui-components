import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { NamedPair, type NamedPairProps } from "./index";

const A = { id: "a", name: "Busy summer", color: "red" };
const B = { id: "b", name: "Quiet winter", color: "blue" };

const mount = (props: Partial<NamedPairProps>) =>
  render(() => (
    <NamedPair
      chosen={[]}
      emptyLabel="Nothing selected"
      onRename={() => {}}
      undo={{ canUndo: false, onUndo: () => {} }}
      {...props}
    />
  ));

describe("NamedPair", () => {
  it("shows the empty label, one name, or both with their badges", () => {
    mount({});
    expect(screen.getByText("Nothing selected")).toBeTruthy();
    expect(screen.queryByText("Primary")).toBeNull();
    mount({ chosen: [A, B] });
    expect(screen.getByText("Primary")).toBeTruthy();
    expect(screen.getByText("Secondary")).toBeTruthy();
  });

  it("renames the one that was edited", () => {
    const onRename = vi.fn();
    mount({ chosen: [A, B], onRename });
    fireEvent.click(screen.getByText("Quiet winter"));
    const field = screen.getByRole("textbox");
    fireEvent.input(field, { target: { value: "Slow winter" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onRename).toHaveBeenCalledWith("b", "Slow winter");
  });

  it("saves only when something waits, and has no Save without `save`", () => {
    const onSave = vi.fn();
    const { unmount } = mount({ save: { waiting: true, onSave } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledOnce();
    unmount();
    mount({ status: "Sara is here" });
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    expect(screen.getByText("Sara is here")).toBeTruthy();
  });
});
