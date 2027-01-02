import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { render, fireEvent } from "@solidjs/testing-library";
import {
  InfoAlert,
  WarningAlert,
  EmptyState,
  MutedEmptyState,
} from "./variants";
import { createAlertBox } from "./AlertBox";
import { createEmptyState } from "./EmptyState";
import { installFakeSizer, type FakeSizer } from "../../test-utils";

// Some composed Surface/Layout primitives observe size with ResizeObserver,
// which jsdom does not provide. Stub a no-op so components mount.
let sizer: FakeSizer;
beforeAll(() => {
  sizer = installFakeSizer();
});
afterAll(() => sizer.restore());

describe("AlertBox variants", () => {
  it("renders title, description and slotted children", () => {
    const { getByText } = render(() => (
      <InfoAlert title="Heads up" description="details here">
        <span>extra</span>
      </InfoAlert>
    ));
    expect(getByText("Heads up")).toBeTruthy();
    expect(getByText("details here")).toBeTruthy();
    expect(getByText("extra")).toBeTruthy();
  });

  it("renders an action slot whose control fires", () => {
    const onClick = vi.fn();
    const { getByText } = render(() => (
      <WarningAlert
        title="Careful"
        action={<button onClick={onClick}>Undo</button>}
      />
    ));
    fireEvent.click(getByText("Undo"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("a long description scrolls inside, and what the alert holds beside it does not", () => {
    const { getByText } = render(() => (
      <InfoAlert title="Heads up" description={"It changed. ".repeat(500)}>
        <button type="button">OK</button>
      </InfoAlert>
    ));
    expect(getByText(/^It changed/).classList).toContain("sui-clamped-text");
    expect(getByText("OK").closest(".sui-clamped-text")).toBeNull();
    expect(getByText("Heads up").closest(".sui-clamped-text")).toBeNull();
  });

  it("createAlertBox merges call-site props over baked defaults", () => {
    const Custom = createAlertBox({ variant: "success", title: "Baked" });
    const { getByText } = render(() => <Custom description="live" />);
    expect(getByText("Baked")).toBeTruthy();
    expect(getByText("live")).toBeTruthy();
  });
});

describe("EmptyState with a title and actions", () => {
  it("draws no title and no button unless asked", () => {
    const { container } = render(() => <EmptyState message="Nothing yet" />);
    expect(container.querySelector("button")).toBeNull();
    expect(container.textContent).toBe("Nothing yet");
  });

  it("puts the title first and the main action before the second", () => {
    const add = vi.fn();
    const sample = vi.fn();
    const { container, getAllByRole } = render(() => (
      <EmptyState
        title="No assets yet"
        message="Add one."
        actions={[
          { label: "Add asset", onPress: add },
          { label: "Add sample assets", onPress: sample },
        ]}
      />
    ));
    expect(container.textContent).toBe("No assets yetAdd one.Add assetAdd sample assets");
    const [first, second] = getAllByRole("button");
    expect(first.className).toContain("primary");
    expect(second.className).not.toContain("primary");
    fireEvent.click(first);
    expect([add.mock.calls.length, sample.mock.calls.length]).toEqual([1, 0]);
    fireEvent.click(second);
    expect(sample).toHaveBeenCalledTimes(1);
  });

  it("gives up its own room, not its buttons, in a short container", () => {
    const { container } = render(() => (
      <EmptyState message="Add one." actions={[{ label: "Add asset", onPress: () => {} }]} />
    ));
    const frame = container.firstElementChild as HTMLElement;
    const [above, words, below] = [...frame.children] as HTMLElement[];
    expect(frame.style.maxHeight).toBe("100%");
    expect([above.style.flex, below.style.flex]).toEqual(["1 1 32px", "1 1 32px"]);
    expect(words.textContent).toBe("Add one.Add asset");
  });

  it("takes one or two actions, and no more", () => {
    const go = { label: "Go", onPress: () => {} };
    // @ts-expect-error An empty list is no action: leave the prop out.
    const none: EmptyStateDataProps["actions"] = [];
    // @ts-expect-error Three ways out are a menu, not an empty board.
    const three: EmptyStateDataProps["actions"] = [go, go, go];
    expect([none, three]).toHaveLength(2);
  });
});

describe("EmptyState variants", () => {
  it("renders the message and an optional icon", () => {
    const { getByText } = render(() => (
      <EmptyState message="Nothing yet" icon={<span>ic</span>} />
    ));
    expect(getByText("Nothing yet")).toBeTruthy();
    expect(getByText("ic")).toBeTruthy();
  });

  it("prefers children over the message slot", () => {
    const { getByText, queryByText } = render(() => (
      <MutedEmptyState message="ignored">
        <span>custom body</span>
      </MutedEmptyState>
    ));
    expect(getByText("custom body")).toBeTruthy();
    expect(queryByText("ignored")).toBeNull();
  });

  it("createEmptyState bakes size/variant defaults", () => {
    const Big = createEmptyState({ size: "lg", variant: "accent" });
    const { getByText } = render(() => <Big message="Empty large" />);
    expect(getByText("Empty large")).toBeTruthy();
  });
});
