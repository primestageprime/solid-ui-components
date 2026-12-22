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

  it("the default one still opens on Confirm", async () => {
    mount(ConfirmationModal);
    await waitFor(() => expect(document.activeElement).toBe(button("Confirm")));
  });

  it("a field in the body wins over Cancel", async () => {
    mount(DangerConfirmationModal, { children: <ThemedInput label="Name" /> });
    await waitFor(() => expect(document.activeElement?.tagName).toBe("INPUT"));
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
});
