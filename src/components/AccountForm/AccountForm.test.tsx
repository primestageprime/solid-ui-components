import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { AccountForm, type AccountFormProps, type EditedAccount } from "./AccountForm";

const KINDS = [
  { id: "cash", label: "Cash" },
  { id: "card", label: "Card" },
];
const CASH: EditedAccount = { id: "1", name: "Cash", kind: "cash" };
const DONE: SubmitOutcome = { kind: "done" };

const draw = (more: Partial<AccountFormProps> = {}) => {
  const props = {
    account: null,
    onCancel: vi.fn(),
    onSave: vi.fn(async (_: object): Promise<SubmitOutcome> => DONE),
    ...more,
  };
  render(() => <AccountForm kinds={KINDS} {...props} />);
  return props;
};
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name" });
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const type = (value: string) => fireEvent.input(field(), { target: { value } });
const enter = () => fireEvent.keyDown(field(), { key: "Enter" });
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(cleanup);

describe("AccountForm", () => {
  it("adds a new account with a trimmed name and the first kind", async () => {
    const { onSave } = draw();
    expect(screen.getByRole("group", { name: "New account" })).toBeTruthy();
    expect(document.activeElement).toBe(field());
    enter();
    expect(onSave).not.toHaveBeenCalled();
    type("  Till  ");
    enter();
    enter();
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: "Till", kind: "cash" });
  });

  it("saves only a change, and can change the kind alone", async () => {
    const { onSave } = draw({ account: CASH });
    expect(button("Save").disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Card" }));
    fireEvent.click(button("Save"));
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: "Cash", kind: "card" });
  });

  it("says why a name can't be used, and does not send it", () => {
    const { onSave } = draw({
      nameProblem: (name) => (name === "Cash" ? "An account is already called Cash." : undefined),
    });
    const region = screen.getByRole("status");
    type("Cash");
    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("An account is already called Cash.");
    expect(field().getAttribute("aria-invalid")).toBe("true");
    enter();
    expect(onSave).not.toHaveBeenCalled();
    type("Cash 2");
    expect(region.textContent).toBe("");
    expect(button("Add").disabled).toBe(false);
  });

  it("shows a refusal and keeps the draft", async () => {
    draw({ onSave: async () => ({ kind: "refused", reason: "Only one account for now." }) });
    type("Till");
    enter();
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("Only one account for now.");
    expect(field().value).toBe("Till");
    expect(button("Add").disabled).toBe(false);
  });

  it("keeps the draft when data arrives, and starts another for another account", () => {
    const [account, setAccount] = createSignal<EditedAccount>(CASH);
    render(() => (
      <AccountForm account={account()} kinds={KINDS} onCancel={() => {}} onSave={async () => DONE} />
    ));
    type("Cash at bank");
    setAccount({ ...CASH, name: "Cash (synced)" });
    expect(field().value).toBe("Cash at bank");
    setAccount({ id: "2", name: "Card", kind: "card" });
    expect(field().value).toBe("Card");
    expect(screen.getByRole("radio", { name: "Card" }).getAttribute("aria-checked")).toBe("true");
  });
});
