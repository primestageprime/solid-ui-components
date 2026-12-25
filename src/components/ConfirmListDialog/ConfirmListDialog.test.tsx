import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { ConfirmListDialog } from "./ConfirmListDialog";

const open = (answer: SubmitOutcome) => {
  const onClose = vi.fn();
  const onConfirm = vi.fn(async () => answer);
  render(() => (
    <ConfirmListDialog
      open
      title="2 more options go with it"
      groups={[
        { title: "Growth", lines: ["Second crew", "Second van"] },
        { title: "Hiring", lines: ["Crew lead"] },
      ]}
      action="Remove all 3"
      onClose={onClose}
      onConfirm={onConfirm}
    />
  ));
  return { onClose, onConfirm };
};
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const settle = () => new Promise((resolve) => setTimeout(resolve, 30));

afterEach(cleanup);

describe("ConfirmListDialog", () => {
  it("lists what goes under the name of its group, and opens on Cancel", async () => {
    const { onClose, onConfirm } = open({ kind: "done" });
    await settle();
    expect(document.activeElement).toBe(button("Cancel"));
    const growth = screen.getByRole("list", { name: "Growth" });
    expect([...growth.children].map((line) => line.textContent)).toEqual(["Second crew", "Second van"]);
    fireEvent.click(button("Cancel"));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("sends once, and shows why it was refused", async () => {
    const { onConfirm } = open({ kind: "refused", reason: "Growth changed." });
    fireEvent.click(button("Remove all 3"));
    fireEvent.click(button("Working…"));
    await settle();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert").textContent).toBe("Growth changed.");
    expect(button("Remove all 3").disabled).toBe(false);
  });
});
