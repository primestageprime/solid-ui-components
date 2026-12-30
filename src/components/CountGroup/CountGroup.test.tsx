import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createCountGroup } from "./CountGroup";
import { CountGroup, PersistentCountGroup } from "./variants";

afterEach(cleanup);

const head = (c: HTMLElement) => c.querySelector<HTMLButtonElement>(".sui-count-group__head")!;
const reveal = (c: HTMLElement) => c.querySelector<HTMLElement>(".sui-height-reveal")!;
const isInert = (el: Element): boolean => (el as HTMLElement & { inert?: boolean }).inert === true;

describe("CountGroup", () => {
  it("is closed by default: aria-expanded false, the body kept mounted but inert", () => {
    const { container, queryByText } = render(() => (
      <CountGroup label="Done" count={2} onToggle={() => {}}>
        <ul>
          <li>apollo shipped the import</li>
          <li>borealis closed the audit</li>
        </ul>
      </CountGroup>
    ));
    expect(head(container).getAttribute("aria-expanded")).toBe("false");
    expect(head(container).getAttribute("aria-label")).toBe("Done (2)");
    expect(queryByText("apollo shipped the import")).toBeTruthy();
    expect(isInert(reveal(container))).toBe(true);
    expect(container.querySelector(".sui-count-group")?.getAttribute("data-open")).toBe("false");
  });

  it("names its body: aria-controls points at the revealed list", () => {
    const { container } = render(() => (
      <CountGroup label="Done" count={1} open onToggle={() => {}}>
        <span>row</span>
      </CountGroup>
    ));
    const id = head(container).getAttribute("aria-controls")!;
    expect(container.querySelector(`#${id}`)?.classList.contains("sui-count-group__body")).toBe(true);
  });

  it("is controlled: a press asks for the next state and changes nothing by itself", () => {
    const onToggle = vi.fn();
    const { container } = render(() => (
      <CountGroup label="Done" count={1} onToggle={onToggle}>
        <span>row</span>
      </CountGroup>
    ));
    fireEvent.click(head(container));
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(head(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("opens when the caller says so, un-inerting the body and turning the chevron", () => {
    const [open, setOpen] = createSignal(false);
    const { container } = render(() => (
      <CountGroup label="Done" count={1} open={open()} onToggle={setOpen}>
        <span>row</span>
      </CountGroup>
    ));
    fireEvent.click(head(container));
    expect(open()).toBe(true);
    expect(head(container).getAttribute("aria-expanded")).toBe("true");
    expect(isInert(reveal(container))).toBe(false);
    expect(container.querySelector(".sui-count-group__chevron")?.classList.contains("jtf-icon--flipped")).toBe(true);
    fireEvent.click(head(container));
    expect(open()).toBe(false);
  });

  it("keeps its open state across data changes: new items and a new count leave it as it was", () => {
    const [open, setOpen] = createSignal(true);
    const [items, setItems] = createSignal(["apollo: import", "borealis: audit"]);
    const { container, getByText } = render(() => (
      <CountGroup label="Done" count={items().length} open={open()} onToggle={setOpen}>
        <ul>
          <For each={items()}>{(t) => <li>{t}</li>}</For>
        </ul>
      </CountGroup>
    ));
    expect(head(container).getAttribute("aria-label")).toBe("Done (2)");
    setItems([...items(), "cirrus: release notes"]);
    expect(head(container).getAttribute("aria-label")).toBe("Done (3)");
    expect(head(container).getAttribute("aria-expanded")).toBe("true");
    expect(getByText("cirrus: release notes")).toBeTruthy();
    setOpen(false);
    setItems(["apollo: import"]);
    expect(head(container).getAttribute("aria-label")).toBe("Done (1)");
    expect(head(container).getAttribute("aria-expanded")).toBe("false");
  });

  it("renders nothing at count 0 by default; PersistentCountGroup stays as 'Done (0)'", () => {
    const gone = render(() => (
      <CountGroup label="Done" count={0} onToggle={() => {}}>
        <span>none</span>
      </CountGroup>
    ));
    expect(gone.container.querySelector(".sui-count-group")).toBeNull();
    const kept = render(() => (
      <PersistentCountGroup label="Done" count={0} onToggle={() => {}}>
        <span>none</span>
      </PersistentCountGroup>
    ));
    expect(head(kept.container).getAttribute("aria-label")).toBe("Done (0)");
  });

  it("state is never colour alone: open and closed differ in aria-expanded, data-open and the chevron class", () => {
    const [open, setOpen] = createSignal(false);
    const { container } = render(() => (
      <CountGroup label="Done" count={1} open={open()} onToggle={setOpen}>
        <span>row</span>
      </CountGroup>
    ));
    const before = {
      expanded: head(container).getAttribute("aria-expanded"),
      data: container.querySelector(".sui-count-group")?.getAttribute("data-open"),
      chevron: container.querySelector(".sui-count-group__chevron")?.className,
    };
    setOpen(true);
    expect(head(container).getAttribute("aria-expanded")).not.toBe(before.expanded);
    expect(container.querySelector(".sui-count-group")?.getAttribute("data-open")).not.toBe(before.data);
    expect(container.querySelector(".sui-count-group__chevron")?.className).not.toBe(before.chevron);
  });

  it("the header is a native button, so Enter and Space toggle via the keyboard", () => {
    const { container } = render(() => (
      <CountGroup label="Done" count={1} onToggle={() => {}}>
        <span>row</span>
      </CountGroup>
    ));
    expect(head(container).tagName).toBe("BUTTON");
    expect(head(container).getAttribute("type")).toBe("button");
  });

  it("createCountGroup bakes the icon", () => {
    const Pending = createCountGroup({ icon: "clock" });
    const { container } = render(() => (
      <Pending label="Waiting" count={1} onToggle={() => {}}>
        <span>row</span>
      </Pending>
    ));
    expect(container.querySelector(".sui-count-group__icon")?.innerHTML).toContain("svg");
    expect(head(container).getAttribute("aria-label")).toBe("Waiting (1)");
  });
});
