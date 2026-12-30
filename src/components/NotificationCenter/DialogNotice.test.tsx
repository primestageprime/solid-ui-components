import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "../Modal";
import { DialogNotice } from "./DialogNotice";
import { NotificationCenter, type NotificationItem, dismissAction } from "./index";

afterEach(cleanup);

const SAVED: NotificationItem = { id: "1", title: "Runway floor saved", detail: "9 months" };

const draw = (item: NotificationItem = SAVED, arriving = true) => {
  const [open, setOpen] = createSignal(false);
  const [dialog, setDialog] = createSignal(true);
  const [second, setSecond] = createSignal(false);
  const onClose = vi.fn(() => setDialog(false));
  render(() => (
    <>
      <NotificationCenter items={[item]} open={open()} arriving={arriving} onOpenChange={setOpen} />
      <Modal open={dialog()} onClose={onClose} title="Settings">
        <input aria-label="Runway floor" />
        <Show when={second()}>
          <Modal open onClose={() => setSecond(false)} title="Sure?" />
        </Show>
      </Modal>
    </>
  ));
  return { open, setOpen, onClose, setSecond };
};
const settings = () => screen.getByRole("dialog", { name: "Settings" });
const layerOf = (name: string) => screen.getByRole("dialog", { name }).parentElement;
const notice = () => screen.queryByRole("region", { name: "Notifications" });
const field = () => screen.getByRole("textbox", { name: "Runway floor" });
const pressEscape = () => fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

describe("a notification that arrives over a dialog", () => {
  it("stands in the dialog's layer, and the dialog owns and says it", () => {
    const { setOpen } = draw();
    field().focus();
    setOpen(true);
    expect(layerOf("Settings")?.contains(notice())).toBe(true);
    expect(settings().contains(notice())).toBe(false);
    expect(settings().getAttribute("aria-owns")).toBe(notice()?.id);
    expect(settings().querySelector("[aria-live]")?.textContent).toBe("Runway floor saved. 9 months");
    expect(document.activeElement).toBe(field());
  });

  it("takes the first Escape, and the dialog takes the next", () => {
    const { open, setOpen, onClose } = draw();
    field().focus();
    setOpen(true);
    pressEscape();
    expect(open()).toBe(false);
    expect(notice()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(settings().hasAttribute("aria-owns")).toBe(false);
    pressEscape();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on its own button, keeps the dialog, and gives the focus back", () => {
    const { open, setOpen, onClose } = draw();
    field().focus();
    setOpen(true);
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    dismiss.focus();
    fireEvent.click(dismiss);
    expect(open()).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field());
  });

  it("draws no second Dismiss, and a press on it keeps the focus where it is", () => {
    const run = vi.fn();
    const { setOpen } = draw({ ...SAVED, actions: [dismissAction(run)] });
    setOpen(true);
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    expect(fireEvent.mouseDown(dismiss)).toBe(false);
    fireEvent.click(dismiss);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("stays while a person works in the dialog", () => {
    const { open, setOpen } = draw({ ...SAVED, tone: "warning" });
    setOpen(true);
    fireEvent.mouseDown(field());
    fireEvent.click(field());
    expect(open()).toBe(true);
  });

  it("moves to the dialog on top, and back", () => {
    const { setOpen, setSecond } = draw();
    setOpen(true);
    setSecond(true);
    expect(layerOf("Sure?")?.contains(notice())).toBe(true);
    setSecond(false);
    expect(layerOf("Settings")?.contains(notice())).toBe(true);
  });

  it("goes back to the bell when the dialog closes", () => {
    const { setOpen, onClose } = draw();
    setOpen(true);
    onClose();
    expect(notice()).not.toBeNull();
    expect(notice()?.closest(".sui-modal-overlay")).toBeNull();
  });

  it("leaves the bell's own list behind the dialog", () => {
    const { setOpen } = draw(SAVED, false);
    setOpen(true);
    expect(layerOf("Settings")?.contains(notice())).toBe(false);
  });
});

describe("DialogNotice", () => {
  it("tells the dialog what it holds, and takes that back when it goes", () => {
    const layer = document.body.appendChild(document.createElement("div"));
    const hold = vi.fn();
    const onDismiss = vi.fn();
    const { unmount } = render(() => (
      <DialogNotice
        host={{ layer, hold }}
        label="Notifications"
        item={{ ...SAVED, action: { label: "Open", href: "/runway" } }}
        onActivateAction={vi.fn()}
        onDismiss={onDismiss}
      />
    ));
    expect(hold.mock.calls[0][0].id).toBe(notice()?.id);
    // A link alone is no way to close it, so it has its own Dismiss.
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    unmount();
    expect(hold).toHaveBeenLastCalledWith(undefined);
    layer.remove();
  });
});
