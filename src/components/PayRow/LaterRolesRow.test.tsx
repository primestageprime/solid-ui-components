import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { LaterRolesRow } from "./index";

const ROLES = [
  { id: "lead", name: "Crew lead", start: "Starts 1 March" },
  { id: "buyer", name: "Buyer", start: "Starts 15 April" },
];

describe("LaterRolesRow", () => {
  it("says how many roles start later", () => {
    const { getByRole, unmount } = render(() => <LaterRolesRow roles={ROLES} onPick={() => {}} />);
    expect(getByRole("button").textContent).toBe("2 roles start later");
    unmount();
    const one = render(() => <LaterRolesRow roles={ROLES.slice(0, 1)} onPick={() => {}} />);
    expect(one.getByRole("button").textContent).toBe("1 role starts later");
  });

  it("lists each role with its start day, and hands back the picked role's id", () => {
    const onPick = vi.fn();
    const { getByRole } = render(() => <LaterRolesRow roles={ROLES} onPick={onPick} />);
    fireEvent.click(getByRole("button"));
    const items = screen.getAllByRole("menuitem");
    expect(items.map((i) => i.textContent)).toEqual(["Crew leadStarts 1 March", "BuyerStarts 15 April"]);
    fireEvent.click(items[1]!);
    expect(onPick).toHaveBeenCalledWith("buyer");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("draws nothing when no role starts later", () => {
    const { container } = render(() => <LaterRolesRow roles={[]} onPick={() => {}} />);
    expect(container.childElementCount).toBe(0);
  });
});
