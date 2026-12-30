import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup, fireEvent } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { EditableTitle } from "./index";

afterEach(cleanup);

describe("EditableTitle", () => {
  it("renders the title text", () => {
    const { getByText } = render(() => <EditableTitle title="hello" />);
    expect(getByText("hello")).toBeTruthy();
  });

  it("is inert (no edit button role) without onChange", () => {
    const { getByText } = render(() => <EditableTitle title="hello" />);
    const btn = getByText("hello") as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });

  it("commits a rename on Enter", () => {
    const onChange = vi.fn();
    const { getByText, container } = render(() => (
      <EditableTitle title="hello" onChange={onChange} />
    ));
    fireEvent.click(getByText("hello"));
    const input = container.querySelector("input")! as HTMLInputElement;
    input.value = "world";
    fireEvent.input(input, { target: { value: "world" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("world");
  });

  it("uses up the Enter that commits, so a page's Enter does not act as well", () => {
    const { getByText, container } = render(() => (
      <EditableTitle title="hello" onChange={vi.fn()} />
    ));
    fireEvent.click(getByText("hello"));
    // fireEvent answers false when the handler prevented the default.
    expect(
      fireEvent.keyDown(container.querySelector("input")!, { key: "Enter" }),
    ).toBe(false);
  });

  it("a mark sits in the click target, and the name is still the whole label", () => {
    const { getByRole, container } = render(() => (
      <EditableTitle title="hello" onChange={vi.fn()} mark={<i data-mark />} />
    ));
    const button = getByRole("button", { name: "Rename hello" });
    expect(button.querySelector("[data-mark]")).not.toBeNull();
    fireEvent.click(container.querySelector("[data-mark]")!);
    expect(container.querySelector("input")!.value).toBe("hello");
  });

  it("autoEdit opens the editor on mount; an inert title never does", () => {
    const onChange = vi.fn();
    const live = render(() => (
      <EditableTitle title="New scenario" onChange={onChange} autoEdit />
    ));
    const input = live.container.querySelector("input") as HTMLInputElement;
    expect(input.value).toBe("New scenario");
    fireEvent.input(input, { target: { value: "Lean 2027" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith("Lean 2027");
    const inert = render(() => <EditableTitle title="x" autoEdit />);
    expect(inert.container.querySelector("input")).toBeNull();
  });

  it("fill: the whole slot is the click target; default callers are unchanged", () => {
    const filled = render(() => (
      <EditableTitle title="Lean" onChange={vi.fn()} fill />
    ));
    const root = filled.container.querySelector(".sui-editable-title")!;
    expect(root.classList.contains("sui-editable-title--fill")).toBe(true);
    // The target is the flex item that spans the slot — a click anywhere in
    // it (here, far right of the text) opens the editor.
    const target = root.querySelector(".sui-editable-title__text")!;
    expect(target.parentElement).toBe(root);
    fireEvent.click(target, { clientX: 999 });
    expect(filled.container.querySelector("input")).toBeTruthy();
    const plain = render(() => <EditableTitle title="x" onChange={vi.fn()} />);
    expect(
      plain.container
        .querySelector(".sui-editable-title")!
        .classList.contains("sui-editable-title--fill"),
    ).toBe(false);
  });

  it("fill: the field's affordance is drawn INSIDE it, so the clipping host cannot hide it", async () => {
    const { readFileSync } = await import("node:fs");
    const { dirname, join } = await import("node:path");
    const { fileURLToPath } = await import("node:url");
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "EditableTitle.css"),
      "utf8",
    );
    const at = css.indexOf(
      ".sui-editable-title--fill .sui-editable-title__input {",
    );
    expect(at).toBeGreaterThan(-1);
    const rule = css.slice(at, css.indexOf("}", at));
    // The base field now draws its border as an inset box-shadow (never clipped); fill keeps the inset field look.
    expect(rule).not.toMatch(/outline-offset:\s*1px/);
    expect(rule).toMatch(/background:/);
    expect(rule).toMatch(/caret-color:/);
  });

  it("after Enter the NEW name shows at once, with no frame of the old one, while the parent round-trips", async () => {
    // A parent that takes the rename a moment later, as a store or server does.
    const [title, setTitle] = createSignal("Lean 2027");
    const onChange = (next: string) => {
      setTimeout(() => setTitle(next), 20);
    };
    const { container, getByText } = render(() => (
      <EditableTitle title={title()} onChange={onChange} />
    ));
    fireEvent.click(getByText("Lean 2027"));
    const input = container.querySelector("input") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "Lean 2028" } });
    // Every text the title shows from here on, in order.
    const seen: string[] = [];
    const root = container.querySelector(".sui-editable-title")!;
    const observer = new MutationObserver(() => {
      const text = root.querySelector(".sui-editable-title__text")?.textContent;
      if (text) seen.push(text);
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    fireEvent.keyDown(input, { key: "Enter" });
    // Same tick: already the new name.
    expect(root.querySelector(".sui-editable-title__text")?.textContent).toBe(
      "Lean 2028",
    );
    await new Promise((r) => setTimeout(r, 40));
    observer.disconnect();
    expect(title()).toBe("Lean 2028");
    expect(seen).not.toContain("Lean 2027");
    expect(root.querySelector(".sui-editable-title__text")?.textContent).toBe(
      "Lean 2028",
    );
  });

  it("a rename the parent never takes falls back to its title", async () => {
    vi.useFakeTimers();
    try {
      const { container, getByText } = render(() => (
        <EditableTitle title="Kept" onChange={() => {}} />
      ));
      fireEvent.click(getByText("Kept"));
      const input = container.querySelector("input") as HTMLInputElement;
      fireEvent.input(input, { target: { value: "Refused" } });
      fireEvent.keyDown(input, { key: "Enter" });
      const text = () =>
        container.querySelector(".sui-editable-title__text")?.textContent;
      expect(text()).toBe("Refused");
      vi.advanceTimersByTime(2100);
      expect(text()).toBe("Kept");
    } finally {
      vi.useRealTimers();
    }
  });

  it("Escape cancels without committing", () => {
    const onChange = vi.fn();
    const { getByText, container } = render(() => (
      <EditableTitle title="hello" onChange={onChange} />
    ));
    fireEvent.click(getByText("hello"));
    const input = container.querySelector("input")! as HTMLInputElement;
    input.value = "world";
    fireEvent.input(input, { target: { value: "world" } });
    fireEvent.keyDown(input, { key: "Escape" });
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("doubleClick mode: renders a non-button title so a single click can fall through", () => {
    const { getByText } = render(() => (
      <EditableTitle
        title="hello"
        onChange={vi.fn()}
        editTrigger="doubleClick"
      />
    ));
    expect(getByText("hello").tagName).toBe("SPAN");
  });

  it("doubleClick mode: a single click does NOT open the editor", () => {
    const { getByText, container } = render(() => (
      <EditableTitle
        title="hello"
        onChange={vi.fn()}
        editTrigger="doubleClick"
      />
    ));
    fireEvent.click(getByText("hello"));
    expect(container.querySelector("input")).toBeNull();
  });

  it("doubleClick mode: a double click opens the editor and commits on Enter", () => {
    const onChange = vi.fn();
    const { getByText, container } = render(() => (
      <EditableTitle
        title="hello"
        onChange={onChange}
        editTrigger="doubleClick"
      />
    ));
    fireEvent.dblClick(getByText("hello"));
    const input = container.querySelector("input")! as HTMLInputElement;
    expect(input).toBeTruthy();
    fireEvent.input(input, { target: { value: "world" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("world");
  });

  it("clickSelected mode: a click on an UNSELECTED row does NOT open the editor", () => {
    const { getByText, container } = render(() => (
      <EditableTitle
        title="hello"
        onChange={vi.fn()}
        editTrigger="clickSelected"
        rowSelected={false}
      />
    ));
    fireEvent.click(getByText("hello"));
    expect(container.querySelector("input")).toBeNull();
  });

  it("clickSelected mode: a click on the ALREADY-SELECTED row opens the editor", () => {
    const onChange = vi.fn();
    const { getByText, container } = render(() => (
      <EditableTitle
        title="hello"
        onChange={onChange}
        editTrigger="clickSelected"
        rowSelected={true}
      />
    ));
    fireEvent.click(getByText("hello"));
    const input = container.querySelector("input")! as HTMLInputElement;
    expect(input).toBeTruthy();
    fireEvent.input(input, { target: { value: "world" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("world");
  });

  it("clickSelected mode: a modifier click on a selected row does NOT edit (stays a selection gesture)", () => {
    const { getByText, container } = render(() => (
      <EditableTitle
        title="hello"
        onChange={vi.fn()}
        editTrigger="clickSelected"
        rowSelected={true}
      />
    ));
    fireEvent.click(getByText("hello"), { shiftKey: true });
    expect(container.querySelector("input")).toBeNull();
  });
});

describe("EditableTitle field border", () => {
  it("draws a full inset border and keeps the text where the title draws it (padding offset by margin)", async () => {
    const { readFileSync } = await import("node:fs");
    const { dirname, join } = await import("node:path");
    const { fileURLToPath } = await import("node:url");
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "EditableTitle.css"),
      "utf8",
    );
    const at = css.indexOf(".sui-editable-title__input {");
    const rule = css.slice(at, css.indexOf("}", at));
    expect(rule).toMatch(/box-shadow:\s*inset 0 0 0 1px/);
    expect(rule).toMatch(
      /padding: var\(--sui-editable-pad-y\) var\(--sui-editable-pad-x\)/,
    );
    expect(rule).toMatch(
      /margin: calc\(-1 \* var\(--sui-editable-pad-y\)\) calc\(-1 \* var\(--sui-editable-pad-x\)\)/,
    );
    const { container } = render(() => (
      <EditableTitle title="x" autoEdit onChange={() => {}} />
    ));
    expect(
      container.querySelector(".sui-editable-title--editing"),
    ).not.toBeNull();
  });
});

describe("EditableTitle onDraft", () => {
  it("reports every keystroke while editing, and onChange only on commit", () => {
    const onDraft = vi.fn();
    const onChange = vi.fn();
    const { container } = render(() => (
      <EditableTitle title="" autoEdit onChange={onChange} onDraft={onDraft} />
    ));
    const input = container.querySelector("input") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "Th" } });
    fireEvent.input(input, { target: { value: "This" } });
    expect(onDraft.mock.calls.map((c) => c[0])).toEqual(["Th", "This"]);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("This");
  });
});
