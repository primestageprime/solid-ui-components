import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import type { Component } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { ThemedInput } from "../Inputs/ThemedInput";
import type { ConfirmationModalDataProps } from "./ConfirmationModal";
import {
  ConfirmationModal,
  DangerConfirmationModal,
  SmallConfirmationModal,
  SmallDangerConfirmationModal,
} from "./variants";

const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });

/** A promise the test settles itself. */
const deferred = () => {
  let settle = () => {};
  const promise = new Promise<void>((done) => {
    settle = done;
  });
  return { promise, settle: () => settle() };
};

const mount = (
  Dialog: Component<ConfirmationModalDataProps>,
  props: Partial<ConfirmationModalDataProps> = {},
) => {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  render(() => (
    <Dialog open onClose={onClose} onConfirm={onConfirm} title="Delete it?" {...props} />
  ));
  return { onConfirm, onClose };
};

describe("ConfirmationModal: where focus opens", () => {
  it.each([
    ["DangerConfirmationModal", DangerConfirmationModal],
    ["SmallDangerConfirmationModal", SmallDangerConfirmationModal],
    ["SmallConfirmationModal", SmallConfirmationModal],
  ])("%s opens on Cancel", async (_name, Dialog) => {
    mount(Dialog);
    await waitFor(() => expect(document.activeElement).toBe(button("Cancel")));
  });

  it("draws no ×: Cancel says it in a word", () => {
    mount(ConfirmationModal);
    expect(screen.queryByRole("button", { name: "Close modal" })).toBeNull();
  });

  it("the default one still opens on Confirm", async () => {
    mount(ConfirmationModal);
    await waitFor(() => expect(document.activeElement).toBe(button("Confirm")));
  });

  it("a field in the body wins over Cancel", async () => {
    mount(DangerConfirmationModal, { children: <ThemedInput label="Name" /> });
    await waitFor(() => expect(document.activeElement?.tagName).toBe("INPUT"));
  });
});

describe("ConfirmationModal: wide enough for its buttons on one line", () => {
  const more = (count: number) =>
    Array.from({ length: count }, (_, i) => ({ label: `Answer ${i}`, onSelect: () => {} }));
  const size = () => /sui-modal--(sm|md|lg|xl)/.exec(screen.getByRole("dialog").className)?.[1];

  it.each([
    [0, SmallConfirmationModal, "sm"],
    [1, SmallConfirmationModal, "md"],
    [2, SmallConfirmationModal, "lg"],
    [1, ConfirmationModal, "lg"],
  ] as const)("%i more answers", (count, Dialog, wanted) => {
    mount(Dialog, { alternatives: more(count) });
    expect(size()).toBe(wanted);
  });
});

describe("ConfirmationModal: one answer at a time", () => {
  it("two presses send one confirm, and every button is off until it settles", async () => {
    const work = deferred();
    const onConfirm = vi.fn(() => work.promise);
    const other = vi.fn();
    mount(SmallDangerConfirmationModal, {
      onConfirm,
      alternatives: [{ label: "Keep it", onSelect: other }],
    });
    fireEvent.click(button("Confirm"));
    fireEvent.submit(document.querySelector("form") as HTMLFormElement);
    fireEvent.click(button("Keep it"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(other).not.toHaveBeenCalled();
    expect(button("Cancel").disabled).toBe(true);
    work.settle();
    await waitFor(() => expect(button("Cancel").disabled).toBe(false));
  });

  it("an alternative runs its own answer, not the confirm", () => {
    const onSelect = vi.fn();
    const { onConfirm, onClose } = mount(SmallConfirmationModal, {
      alternatives: [
        { label: "Discard all", onSelect, destructive: true },
        { label: "Not now", onSelect: () => {}, disabled: true },
      ],
    });
    fireEvent.click(button("Discard all"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(button("Discard all").type).toBe("button");
    expect(button("Discard all").className).toContain("danger");
    expect(button("Not now").disabled).toBe(true);
  });

  const spins = (name: string) => button(name).querySelector(".sui-btn__spinner") !== null;

  it("only the pressed button spins", async () => {
    const work = deferred();
    mount(SmallConfirmationModal, {
      confirmLabel: "Ignore",
      loadingLabel: "Ignoring",
      alternatives: [
        { label: "Keep them", onSelect: () => work.promise },
        { label: "Later", onSelect: () => {} },
      ],
    });
    fireEvent.click(button("Keep them"));
    expect(["Keep them", "Later", "Ignore"].map(spins)).toEqual([true, false, false]);
    expect(button("Ignore").disabled).toBe(true);
    expect(button("Later").disabled).toBe(true);
    work.settle();
    await waitFor(() => expect(button("Ignore").disabled).toBe(false));
    expect(spins("Keep them")).toBe(false);
  });

  it("Escape, the overlay and Cancel do not close it under a running answer", async () => {
    const work = deferred();
    const { onClose } = mount(SmallDangerConfirmationModal, { onConfirm: () => work.promise });
    const closeAll = () => {
      fireEvent.keyDown(document.body, { key: "Escape" });
      fireEvent.click(document.querySelector(".sui-modal-overlay") as HTMLElement);
      fireEvent.click(button("Cancel"));
    };
    fireEvent.click(button("Confirm"));
    closeAll();
    expect(onClose).not.toHaveBeenCalled();
    work.settle();
    await waitFor(() => expect(button("Cancel").disabled).toBe(false));
    closeAll();
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("a rejected answer turns the buttons back on, and its error reports once", async () => {
    const reported: unknown[] = [];
    const runners = process.listeners("unhandledRejection");
    process.removeAllListeners("unhandledRejection");
    process.on("unhandledRejection", (error) => reported.push(error));
    try {
      const refused = new Error("the server refused");
      mount(SmallDangerConfirmationModal, { onConfirm: () => Promise.reject(refused) });
      fireEvent.click(button("Confirm"));
      await waitFor(() => expect(button("Confirm").disabled).toBe(false));
      await waitFor(() => expect(reported).toEqual([refused]));
    } finally {
      process.removeAllListeners("unhandledRejection");
      for (const listener of runners) process.on("unhandledRejection", listener);
    }
  });
});
