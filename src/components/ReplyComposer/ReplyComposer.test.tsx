import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import layoutCss from "../Layout/Layout.css?raw";
import { CompactReplyComposer, ReplyComposer } from "./variants";

function mount(extra: Partial<Parameters<typeof ReplyComposer>[0]> = {}) {
  const onSend = vi.fn();
  const onSkip = vi.fn();
  const onDiscard = vi.fn();
  const r = render(() => (
    <ReplyComposer
      verb="Send answer"
      placeholder="Your answer…"
      sendHint="⌘↵"
      skipHint="Esc"
      onSend={onSend}
      onSkip={onSkip}
      onDiscard={onDiscard}
      {...extra}
    />
  ));
  const root = () => r.container.querySelector(".sui-reply-composer") as HTMLElement;
  const textarea = () => r.container.querySelector("textarea") as HTMLTextAreaElement;
  const button = (label: string) =>
    Array.from(r.container.querySelectorAll("button")).find((b) =>
      (b.textContent ?? "").startsWith(label),
    ) as HTMLButtonElement;
  const confirm = () => r.container.querySelector('[role="alertdialog"]') as HTMLElement;
  /** The Collapsible around an element: inert + aria-hidden when shut. */
  const reveal = (el: Element) => el.closest(".sui-height-reveal") as HTMLElement;
  const shut = (el: Element) => reveal(el).getAttribute("aria-hidden") === "true";
  return { ...r, root, textarea, button, confirm, shut, onSend, onSkip, onDiscard };
}

describe("ReplyComposer — at rest", () => {
  it("renders the textarea named by label, the verb, Skip and Cancel, with the confirm shut", () => {
    const { textarea, button, confirm, shut, root } = mount();
    expect(textarea().getAttribute("aria-label")).toBe("Reply");
    expect(textarea().getAttribute("placeholder")).toBe("Your answer…");
    expect(textarea().rows).toBe(3);
    expect(button("Send answer")).toBeTruthy();
    expect(button("Skip")).toBeTruthy();
    expect(button("Cancel")).toBeTruthy();
    expect(root().dataset.confirm).toBe("idle");
    expect(shut(confirm())).toBe(true);
    expect(shut(button("Send answer"))).toBe(false);
  });

  it("shows the key hints as <kbd>, display only", () => {
    const { button } = mount();
    expect(button("Send answer").querySelector("kbd")?.textContent).toBe("⌘↵");
    expect(button("Skip").querySelector("kbd")?.textContent).toBe("Esc");
  });

  it("is sticky to the bottom of its scroll container through StickyFooterBox", () => {
    const { root } = mount();
    expect(root().classList.contains("box--pin-bottom")).toBe(true);
    const rule = layoutCss.match(/\.box--pin-bottom\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toMatch(/position:\s*sticky/);
    expect(rule).toMatch(/bottom:\s*0/);
    expect(rule).not.toMatch(/\d+px/);
  });

  it("CompactReplyComposer bakes two rows", () => {
    const { container } = render(() => <CompactReplyComposer verb="Accept" />);
    expect(container.querySelector("textarea")?.rows).toBe(2);
  });
});

describe("ReplyComposer — discardLabel", () => {
  it("renames the button that opens the confirm, which behaves the same", () => {
    const { button, root, onSkip, onDiscard } = mount({ discardLabel: "Throw away" });
    expect(button("Cancel")).toBeUndefined();
    fireEvent.click(button("Throw away"));
    expect(root().dataset.confirm).toBe("confirming");
    expect(onSkip).not.toHaveBeenCalled();
    expect(onDiscard).not.toHaveBeenCalled();
  });
});

describe("ReplyComposer — send and skip", () => {
  it("the verb emits send with the draft; Skip emits skip with the draft; neither discards", () => {
    const { textarea, button, onSend, onSkip, onDiscard } = mount();
    fireEvent.input(textarea(), { target: { value: "ship it" } });
    fireEvent.click(button("Send answer"));
    expect(onSend).toHaveBeenCalledWith("ship it");
    fireEvent.click(button("Skip"));
    expect(onSkip).toHaveBeenCalledWith("ship it");
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it("controlled: onInput reports every keystroke and value is what the caller holds", () => {
    const [value, setValue] = createSignal("a");
    const onInput = vi.fn(setValue);
    const { textarea } = mount({ value: value(), onInput });
    fireEvent.input(textarea(), { target: { value: "ab" } });
    expect(onInput).toHaveBeenCalledWith("ab");
    expect(value()).toBe("ab");
  });

  it("disabled disables the textarea and every button", () => {
    const { textarea, button } = mount({ disabled: true });
    expect(textarea().disabled).toBe(true);
    for (const l of ["Send answer", "Skip", "Cancel"]) expect(button(l).disabled).toBe(true);
  });
});

describe("ReplyComposer — inline confirm", () => {
  it("Cancel opens the confirm: alertdialog with the question, danger Throw away, Keep it focused; the actions row shuts", () => {
    const { button, confirm, shut, root } = mount();
    fireEvent.click(button("Cancel"));
    expect(root().dataset.confirm).toBe("confirming");
    expect(shut(confirm())).toBe(false);
    expect(shut(button("Send answer"))).toBe(true);
    expect(confirm().textContent).toContain("Are you sure you want to throw this away?");
    expect(button("Throw away").className).toMatch(/danger/);
    expect(document.activeElement).toBe(button("Keep it"));
  });

  it("Keep it returns to idle with nothing emitted and focus back on the textarea", () => {
    const { button, textarea, root, onSend, onSkip, onDiscard, shut } = mount();
    fireEvent.click(button("Cancel"));
    fireEvent.click(button("Keep it"));
    expect(root().dataset.confirm).toBe("idle");
    expect(shut(button("Send answer"))).toBe(false);
    expect(document.activeElement).toBe(textarea());
    expect(onSend).not.toHaveBeenCalled();
    expect(onSkip).not.toHaveBeenCalled();
    expect(onDiscard).not.toHaveBeenCalled();
  });

  it("Throw away emits discard once and returns to idle", () => {
    const { button, root, onDiscard } = mount();
    fireEvent.click(button("Cancel"));
    fireEvent.click(button("Throw away"));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(root().dataset.confirm).toBe("idle");
  });

  it("Esc inside the confirm dismisses it and does not reach the document", () => {
    const seen = vi.fn();
    document.addEventListener("keydown", seen);
    try {
      const { button, root } = mount();
      fireEvent.click(button("Cancel"));
      fireEvent.keyDown(button("Keep it"), { key: "Escape", bubbles: true });
      expect(root().dataset.confirm).toBe("idle");
      expect(seen).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener("keydown", seen);
    }
  });

  it("owns no global keys: Esc at rest and Cmd+Enter bubble through untouched and emit nothing", () => {
    const seen = vi.fn();
    document.addEventListener("keydown", seen);
    try {
      const { textarea, root, onSend, onSkip } = mount();
      fireEvent.keyDown(textarea(), { key: "Escape", bubbles: true });
      fireEvent.keyDown(textarea(), { key: "Enter", metaKey: true, bubbles: true });
      fireEvent.keyDown(document, { key: "Enter", metaKey: true });
      expect(seen).toHaveBeenCalledTimes(3);
      expect(root().dataset.confirm).toBe("idle");
      expect(onSend).not.toHaveBeenCalled();
      expect(onSkip).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener("keydown", seen);
    }
  });

  it("the draft survives the confirm round trip", () => {
    const { textarea, button } = mount();
    fireEvent.input(textarea(), { target: { value: "keep me" } });
    fireEvent.click(button("Cancel"));
    fireEvent.click(button("Keep it"));
    expect(textarea().value).toBe("keep me");
  });
});

describe("ReplyComposer — extraAction (diddit #4685)", () => {
  it("renders between the verb and Skip with its hint, and a press calls onPress", () => {
    const onPress = vi.fn();
    const { container, button } = mount({ extraAction: { label: "Accept recommendation", hint: "⇧⌘↵", title: "Answers: Yes", onPress } });
    const labels = Array.from(container.querySelectorAll(".sui-reply-composer__actions button")).map((b) => b.textContent ?? "");
    expect(labels[0]).toContain("Send answer");
    expect(labels[1]).toContain("Accept recommendation");
    expect(labels[1]).toContain("⇧⌘↵");
    expect(labels[2]).toContain("Skip");
    fireEvent.click(button("Accept recommendation"));
    expect(onPress).toHaveBeenCalledOnce();
  });
  it("renders nothing without it", () => {
    const { button } = mount();
    expect(button("Accept recommendation")).toBeUndefined();
  });
});
