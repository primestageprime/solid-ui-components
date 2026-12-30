// BucketQueue — selection & select mode. Split from
// BucketQueue.test.tsx (2026-07-24) to stay under the repo's 500-line
// file limit; substance unchanged from the original tests, see git history
// for prior home.
import { describe, it, expect, afterEach } from "vitest";
import { createSignal } from "../../internal/solid-compat";
import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { BucketQueue, type Bucket } from "./BucketQueue";
import {
  renderQueue,
  renderSelectable,
  renderVeto,
  vetoOne,
  rowFor,
  renderBuckets,
  toggleButton,
  SELECTABLE,
  type Item,
} from "./testHelpers";

afterEach(cleanup);

describe("BucketQueue — selection & select mode", () => {
  it("fires onSelect with the item key and marks the row interactive", () => {
    let picked: string | undefined;
    const { container } = renderQueue([{ id: "row-1", bucket: "a" }], {
      onSelect: (k: string) => (picked = k),
    });
    const row = container.querySelector(".bucket-queue__row--interactive") as HTMLElement;
    expect(row).toBeTruthy();
    fireEvent.click(row);
    expect(picked).toBe("row-1");
  });

  it("marks the selected row", () => {
    const { container } = renderQueue([{ id: "row-1", bucket: "a" }], {
      onSelect: () => {},
      selectedKey: "row-1",
    });
    expect(container.querySelector(".bucket-queue__row--selected")).toBeTruthy();
  });

  it("renders no check affordance when checkedKeys is absent", () => {
    const { container } = renderSelectable({ onSelect: () => {} });
    expect(container.querySelector(".bucket-queue__checkbox")).toBeNull();
  });

  it("renders the check affordance only in selectable buckets when checkedKeys is present", () => {
    const { container } = renderSelectable({
      onSelect: () => {},
      checkedKeys: new Set<string>(),
      onToggleCheck: () => {},
    });
    expect(rowFor(container, "check").querySelector(".bucket-queue__checkbox")).toBeTruthy();
    expect(rowFor(container, "plain").querySelector(".bucket-queue__checkbox")).toBeNull();
  });

  it("marks a row checked when its key is in checkedKeys", () => {
    const { container } = renderSelectable({
      onSelect: () => {},
      checkedKeys: new Set(["check"]),
      onToggleCheck: () => {},
    });
    expect(rowFor(container, "check").classList.contains("bucket-queue__row--checked")).toBe(true);
  });

  it("toggles instead of selecting when a selectable row is clicked in select mode", () => {
    let selected: string | undefined;
    let toggled: [string, { shift: boolean; meta: boolean }] | undefined;
    const { container } = renderSelectable({
      onSelect: (k: string) => (selected = k),
      checkedKeys: new Set<string>(),
      onToggleCheck: (k: string, mods: { shift: boolean; meta: boolean }) => (toggled = [k, mods]),
    });
    fireEvent.click(rowFor(container, "check"), { shiftKey: true, metaKey: false });
    expect(toggled?.[0]).toBe("check");
    expect(toggled?.[1]).toEqual({ shift: true, meta: false });
    expect(selected).toBeUndefined();
  });

  it("still selects a NON-selectable bucket's row while select mode is on", () => {
    let selected: string | undefined;
    let toggled: string | undefined;
    const { container } = renderSelectable({
      onSelect: (k: string) => (selected = k),
      checkedKeys: new Set<string>(),
      onToggleCheck: (k: string) => (toggled = k),
    });
    fireEvent.click(rowFor(container, "plain"));
    expect(selected).toBe("plain");
    expect(toggled).toBeUndefined();
  });

  it("treats ctrl-click as meta", () => {
    let mods: { shift: boolean; meta: boolean } | undefined;
    const { container } = renderSelectable({
      onSelect: () => {},
      checkedKeys: new Set<string>(),
      onToggleCheck: (_k: string, m: { shift: boolean; meta: boolean }) => (mods = m),
    });
    fireEvent.click(rowFor(container, "check"), { ctrlKey: true });
    expect(mods).toEqual({ shift: false, meta: true });
  });

  // Collapsing hides rows; it does not move the selection. Firing onSelect(null)
  // here would break the contract that `null` ONLY ever comes from the triage
  // advance (see README), and whether a hidden selection still merits a detail
  // panel is the consumer's call.
  it("fires nothing when a bucket holding the selection is collapsed", () => {
    const calls: (string | null)[] = [];
    const buckets: Bucket[] = [
      { key: "a", label: "Alpha", tone: "success" },
      { key: "b", label: "Discard", tone: "muted", collapsible: true },
    ];
    const { container } = renderBuckets(
      buckets,
      [
        { id: "keep", bucket: "a" },
        { id: "sel", bucket: "b" },
      ],
      { selectedKey: "sel", onSelect: (k: string | null) => calls.push(k) },
    );

    fireEvent.click(toggleButton(container)!); // collapse it
    expect(container.querySelector('[data-bq-key="sel"]')).toBeNull();
    expect(calls).toEqual([]);
  });
});

describe("BucketQueue — per-item checkability", () => {
  const selectModeProps = (extra: Record<string, unknown> = {}) => ({
    checkedKeys: new Set<string>(),
    ...extra,
  });

  it("fires NOTHING when a refused row is clicked — no toggle, no fall-through", () => {
    let selected: string | undefined;
    let toggled: string | undefined;
    const { container } = renderVeto(
      selectModeProps({
        onSelect: (k: string) => (selected = k),
        onToggleCheck: (k: string) => (toggled = k),
        isCheckable: vetoOne,
      }),
    );
    fireEvent.click(rowFor(container, "veto"));
    expect(toggled).toBeUndefined();
    // The important half: falling through to onSelect would swap the
    // consumer's detail pane on a click the user meant as a check.
    expect(selected).toBeUndefined();
  });

  it("fires nothing on Enter or Space either — one guard covers both paths", () => {
    const calls: string[] = [];
    const { container } = renderVeto(
      selectModeProps({
        onSelect: (k: string) => calls.push(`select:${k}`),
        onToggleCheck: (k: string) => calls.push(`toggle:${k}`),
        isCheckable: vetoOne,
      }),
    );
    fireEvent.keyDown(rowFor(container, "veto"), { key: "Enter" });
    fireEvent.keyDown(rowFor(container, "veto"), { key: " " });
    expect(calls).toEqual([]);
  });

  it("leaves the refused row's NEIGHBOUR checkable", () => {
    let toggled: string | undefined;
    const { container } = renderVeto(
      selectModeProps({
        onSelect: () => {},
        onToggleCheck: (k: string) => (toggled = k),
        isCheckable: vetoOne,
      }),
    );
    fireEvent.click(rowFor(container, "ok"));
    expect(toggled).toBe("ok");
  });

  it("is NOT consulted for a non-selectable bucket's row", () => {
    let selected: string | undefined;
    const { container } = renderVeto(
      selectModeProps({
        onSelect: (k: string) => (selected = k),
        onToggleCheck: () => {},
        isCheckable: () => false, // refuses everything it is asked about
      }),
    );
    fireEvent.click(rowFor(container, "plain"));
    expect(selected).toBe("plain");
  });

  it("is NOT consulted outside select mode", () => {
    let selected: string | undefined;
    // No checkedKeys ⇒ select mode off ⇒ the veto must be inert.
    const { container } = renderVeto({
      onSelect: (k: string) => (selected = k),
      isCheckable: () => false,
    });
    fireEvent.click(rowFor(container, "veto"));
    expect(selected).toBe("veto");
  });

  it("checks every row when isCheckable is omitted (fail-open regression guard)", () => {
    const toggled: string[] = [];
    const { container } = renderVeto(
      selectModeProps({
        onSelect: () => {},
        onToggleCheck: (k: string) => toggled.push(k),
      }),
    );
    fireEvent.click(rowFor(container, "ok"));
    fireEvent.click(rowFor(container, "veto"));
    expect(toggled).toEqual(["ok", "veto"]);
  });

  // Rendered inline rather than through renderVeto: the reset is a TRANSITION,
  // and a plain props object is evaluated once, so the veto would never change.
  // The signal is what makes the predicate re-run when the checked set changes.
  it("restores checkability when the checked set drains back to empty (the RESET path)", () => {
    const toggled: string[] = [];
    const [checked, setChecked] = createSignal<ReadonlySet<string>>(new Set());
    const { container } = render(() => (
      <BucketQueue<Item>
        buckets={SELECTABLE}
        items={[
          { id: "ok", bucket: "b" },
          { id: "veto", bucket: "b" },
        ]}
        bucketOf={(i) => i.bucket}
        keyOf={(i) => i.id}
        renderItem={(i) => <span>{i.id}</span>}
        height={600}
        checkedKeys={checked()}
        onToggleCheck={(k: string) => toggled.push(k)}
        // Stands in for a consumer whose rule only bites once something is
        // checked. Nothing checked ⇒ no constraint at all.
        isCheckable={(i) => checked().size === 0 || i.id !== "veto"}
      />
    ));

    // Something checked ⇒ "veto" is refused.
    setChecked(new Set(["ok"]));
    fireEvent.click(rowFor(container, "veto"));
    expect(toggled).toEqual([]);

    // Drained back to empty ⇒ checkable again, with nothing in the component
    // special-casing the empty set.
    setChecked(new Set<string>());
    fireEvent.click(rowFor(container, "veto"));
    expect(toggled).toEqual(["veto"]);
  });
});
