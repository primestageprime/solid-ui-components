import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { ListHeader } from "./ListHeader";

describe("ListHeader", () => {
  it("shows the label, and a named button that adds", () => {
    const onAdd = vi.fn();
    const { getByText, getByRole } = render(() => (
      <ListHeader label="Parts" add={{ label: "New part", onAdd }} />
    ));
    expect(getByText("Parts")).toBeTruthy();
    fireEvent.click(getByRole("button", { name: "New part" }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("has no button for a list a person can't add to", () => {
    const { queryByRole } = render(() => <ListHeader label="Parts" />);
    expect(queryByRole("button")).toBeNull();
  });
});
