import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, fireEvent } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { ScenarioComboBox } from "./variants";
import { map } from "../../fn";
import { createDirtyComboBox } from "./DirtyComboBox";
import {
  DIRTY_COMBO_NONE_ID,
  dirtyComboCreate,
  dirtyComboRename,
  dirtyComboReset,
  dirtyComboSelect,
  dirtyComboViewOf,
  type DirtyComboStore,
} from "./dirtyComboModel";
import { PAYROLL_STORE, type PayrollConfig } from "./dirtyComboFixtures";

afterEach(cleanup);

const tick = () => new Promise((r) => queueMicrotask(() => r(null)));
const isInert = (el: Element | null | undefined): boolean =>
  (el as (HTMLElement & { inert?: boolean }) | null)?.inert === true;

function mount(store: DirtyComboStore<PayrollConfig>) {
  const deleted: string[] = [];
  const calls: string[] = [];
  const { container } = render(() => (
    <ScenarioComboBox
      items={store.items}
      selectedId={store.selectedId}
      view={dirtyComboViewOf(store)}
      onSelect={(id) => calls.push(`select:${id}`)}
      onSave={() => calls.push("save")}
      onReset={() => calls.push("reset")}
      onDelete={(id) => deleted.push(id)}
    />
  ));
  const saveReveal = () =>
    container
      .querySelector('[aria-label="Save"]')
      ?.closest(".sui-slide-reveal");
  const resetReveal = () =>
    container
      .querySelector('[aria-label="Reset to saved"]')
      ?.closest(".sui-slide-reveal");
  const open = async () => {
    container
      .querySelector<HTMLButtonElement>(".sui-dropdown__trigger button")!
      .click();
    await tick();
  };
  return { container, deleted, calls, saveReveal, resetReveal, open };
}

const dirtyStore = {
  ...PAYROLL_STORE,
  draft: { ...PAYROLL_STORE.draft, engineer: 999 },
};

describe("DirtyComboBox (as ScenarioComboBox)", () => {
  it("speaks the curried words: pill, versus, save, reset", () => {
    const { container } = mount(PAYROLL_STORE);
    expect(container.textContent).toContain("Baseline");
    expect(container.textContent).toContain("vs");
    expect(container.querySelector('[aria-label="Save"]')).toBeTruthy();
    expect(
      container.querySelector('[aria-label="Reset to saved"]'),
    ).toBeTruthy();
  });

  it("pristine: save and reset are collapsed and inert", () => {
    const { saveReveal, resetReveal } = mount(PAYROLL_STORE);
    expect(isInert(saveReveal())).toBe(true);
    expect(isInert(resetReveal())).toBe(true);
  });

  it("dirty: save and reset slide out and fire their commands", () => {
    const { container, calls, saveReveal, resetReveal } = mount(dirtyStore);
    expect(isInert(saveReveal())).toBe(false);
    expect(isInert(resetReveal())).toBe(false);
    container.querySelector<HTMLButtonElement>('[aria-label="Save"]')!.click();
    container
      .querySelector<HTMLButtonElement>('[aria-label="Reset to saved"]')!
      .click();
    expect(calls).toEqual(["save", "reset"]);
  });

  it("shows the selected label in the combo", () => {
    const { container } = mount(PAYROLL_STORE);
    expect(
      container.querySelector(".sui-dropdown-fit__label")?.textContent,
    ).toBe("S-2026-09-24");
  });

  it("puts a trash on every row but the selected one", async () => {
    const { container, deleted, open } = mount(PAYROLL_STORE);
    await open();
    const trashes = container.querySelectorAll('[aria-label^="Delete "]');
    expect(trashes).toHaveLength(PAYROLL_STORE.items.length - 1);
    expect(
      container.querySelector('[aria-label="Delete S-2026-09-24"]'),
    ).toBeNull();
    (trashes[0] as HTMLButtonElement).click();
    expect(deleted).toEqual(["s2"]);
  });

  it("Delete on a focused row deletes it, but never the selected row", async () => {
    const { container, deleted, open } = mount(PAYROLL_STORE);
    await open();
    const options = container.querySelectorAll('[role="option"]');
    const press = (el: Element) =>
      el.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Delete", bubbles: true }),
      );
    // options[0] is "Baseline" (ScenarioComboBox's none row), which is no item.
    press(options[0]!);
    press(options[1]!); // the selected row
    press(options[3]!);
    expect(deleted).toEqual(["s3"]);
  });

  it("selecting a row reports it", async () => {
    const [store] = createSignal(PAYROLL_STORE);
    const { container, calls, open } = mount(store());
    await open();
    // [0] is "Baseline" (the none row), [1] the selected row.
    (container.querySelectorAll('[role="option"]')[2] as HTMLElement).click();
    expect(calls).toEqual(["select:s2"]);
  });
});

describe("createDirtyComboBox", () => {
  it("curries a screen's own words", async () => {
    const PresetComboBox = createDirtyComboBox({
      labels: {
        reference: "Default",
        versus: "or",
        save: "Keep",
        reset: "Undo edits",
        deleteItem: (label) => `Remove preset ${label}`,
      },
    });
    const { container } = render(() => (
      <PresetComboBox
        items={PAYROLL_STORE.items}
        selectedId="s1"
        view={dirtyComboViewOf(PAYROLL_STORE)}
        onSelect={() => {}}
        onSave={() => {}}
        onReset={() => {}}
        onDelete={() => {}}
      />
    ));
    expect(container.textContent).toContain("Default");
    expect(container.querySelector('[aria-label="Keep"]')).toBeTruthy();
    expect(container.querySelector('[aria-label="Undo edits"]')).toBeTruthy();
    container
      .querySelector<HTMLButtonElement>(".sui-dropdown__trigger button")!
      .click();
    await tick();
    expect(
      container.querySelector('[aria-label="Remove preset Lean 2027"]'),
    ).toBeTruthy();
  });
});

// ── parity: [ reset | new ], click-to-rename, None, disabled, swatch ──────

function mountLive(initial: DirtyComboStore<PayrollConfig>) {
  const [store, setStore] = createSignal(initial);
  let n = 0;
  const { container } = render(() => (
    <ScenarioComboBox
      items={store().items}
      selectedId={store().selectedId}
      view={dirtyComboViewOf(store())}
      onSelect={(id) => setStore((s) => dirtyComboSelect(s, id))}
      onSave={() => {}}
      onReset={() => setStore(dirtyComboReset)}
      onDelete={() => {}}
      onCreate={() =>
        setStore((s) =>
          dirtyComboCreate(s, { id: `n${++n}`, label: "New scenario" }),
        )
      }
      onRename={(name) => setStore((s) => dirtyComboRename(s, name))}
    />
  ));
  // The live control, not the invisible widest-state reservation.
  const live = () => container.querySelector(".sui-reserved-width__live")!;
  const button = (label: string) =>
    live().querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
  const field = () => live().querySelector<HTMLInputElement>("input");
  return { container, store, live, button, field };
}

describe("the caret's tip", () => {
  // The tip hangs under the caret, where the open list draws its first row.
  const tip = () => document.querySelector(".sui-tooltip__content");
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
  const hover = (el: Element) => {
    const trigger = el.closest(".sui-tooltip__trigger")!;
    fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
    fireEvent.pointerMove(trigger, { pointerType: "mouse" });
  };

  it("shows on hover, and goes when the caret opens the list", async () => {
    const { button, live } = mountLive(PAYROLL_STORE);
    const caret = button("Choose a scenario");
    hover(caret);
    await wait(150);
    expect(tip()?.textContent).toBe("Choose a scenario");
    caret.click();
    await wait(150);
    expect(live().textContent).toContain("Lean 2027");
    expect(tip()).toBeNull();
  });

  it("stays away while the list is open and the pointer moves on the caret", async () => {
    const { button } = mountLive(PAYROLL_STORE);
    const caret = button("Choose a scenario");
    caret.click();
    hover(caret);
    await wait(200);
    expect(tip()).toBeNull();
    // The list closes: the tip does not jump up by itself.
    caret.click();
    await wait(200);
    expect(tip()).toBeNull();
  });
});

describe("DirtyComboBox parity (onCreate + onRename)", () => {
  it("pristine: the split is collapsed and inert — new is unreachable", () => {
    // ↺ and + are two independent SlideReveals (canReset/canCreate gate them
    // separately — DirtyComboBox split: ↺ independent of + below), both
    // pristine-collapsed here since the model gives PRISTINE neither flag.
    const { button } = mountLive(PAYROLL_STORE);
    const createReveal = button("New scenario").closest(".sui-slide-reveal");
    const resetReveal = button("Reset to saved").closest(".sui-slide-reveal");
    expect(isInert(createReveal)).toBe(true);
    expect(createReveal?.classList.contains("sui-slide-reveal--open")).toBe(
      false,
    );
    expect(isInert(resetReveal)).toBe(true);
    expect(resetReveal?.classList.contains("sui-slide-reveal--open")).toBe(
      false,
    );
  });

  it("dirty: the split slides out; reset resets and hides it again", () => {
    const { button, store } = mountLive(dirtyStore);
    const split = () => button("New scenario").closest(".sui-slide-reveal");
    expect(isInert(split())).toBe(false);
    button("Reset to saved").click();
    expect(dirtyComboViewOf(store()).dirty).toBe(false);
    expect(isInert(split())).toBe(true);
  });

  it("new creates, selects, and opens the name field; Enter names it", async () => {
    const { button, field, store } = mountLive(dirtyStore);
    button("New scenario").click();
    await tick();
    expect(store().selectedId).toBe("n1");
    expect(store().draft.engineer).toBe(999); // it kept the edit
    const input = field()!;
    expect(input.value).toBe("New scenario");
    fireEvent.input(input, { target: { value: "Lean 2028" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(dirtyComboViewOf(store()).selectedLabel).toBe("Lean 2028");
  });

  it("clicking the name renames on blur; Esc cancels", async () => {
    const { live, field, store } = mountLive(PAYROLL_STORE);
    const name = () =>
      live().querySelector<HTMLButtonElement>(".sui-editable-title__text")!;
    name().click();
    await tick();
    fireEvent.input(field()!, { target: { value: "Renamed" } });
    fireEvent.blur(field()!);
    expect(dirtyComboViewOf(store()).selectedLabel).toBe("Renamed");
    name().click();
    await tick();
    fireEvent.input(field()!, { target: { value: "Nope" } });
    fireEvent.keyDown(field()!, { key: "Escape" });
    expect(dirtyComboViewOf(store()).selectedLabel).toBe("Renamed");
  });

  it("a click on the blank space right of the name enters edit mode", async () => {
    const { live, field } = mountLive(PAYROLL_STORE);
    // The rename target is the FILL title: it spans the name slot up to the
    // caret, so the blank space after the text is part of it.
    const title = live().querySelector(".sui-editable-title--fill")!;
    const target = title.querySelector<HTMLElement>(
      ".sui-editable-title__text",
    )!;
    expect(target.parentElement).toBe(title);
    fireEvent.click(target, { clientX: 999, clientY: 0 });
    await tick();
    expect(field()).toBeTruthy();
    // …and the field fills the same slot.
    expect(field()!.closest(".sui-editable-title--fill")).toBe(title);
  });

  it("the none row (Baseline) leads the menu, carries no trash, and makes the name inert", async () => {
    const { live, button, store } = mountLive(PAYROLL_STORE);
    button("Choose a scenario").click();
    await tick();
    const options = live().querySelectorAll('[role="option"]');
    expect(options[0]?.textContent).toContain("Baseline");
    expect(options[0]?.querySelector('[aria-label^="Delete"]')).toBeNull();
    (options[0] as HTMLElement).click();
    await tick();
    expect(store().selectedId).toBe(DIRTY_COMBO_NONE_ID);
    const name = live().querySelector<HTMLButtonElement>(
      ".sui-editable-title__text",
    )!;
    expect(name.textContent).toBe("Baseline");
    expect(name.disabled).toBe(true);
  });

  it("a disabled row states its reason and cannot be picked; swatches draw", async () => {
    const refused = {
      ...PAYROLL_STORE,
      items: map(
        (item: (typeof PAYROLL_STORE.items)[number], i: number) =>
          i === 1
            ? {
                ...item,
                color: "red",
                disabled: true,
                reason: "Other baseline",
              }
            : { ...item, color: "blue" },
        PAYROLL_STORE.items,
      ),
    };
    const { live, button, store } = mountLive(refused);
    expect(live().querySelector(".sui-scenario-glyph, svg")).toBeTruthy();
    button("Choose a scenario").click();
    await tick();
    const row = live().querySelectorAll<HTMLElement>('[role="option"]')[2]!;
    expect(row.getAttribute("aria-disabled")).toBe("true");
    // Dropdown states the reason in a Tooltip and to a screen reader, never
    // as a native `title`.
    expect(row.hasAttribute("title")).toBe(false);
    const describedBy = row.getAttribute("aria-describedby")!;
    expect(document.getElementById(describedBy)?.textContent).toBe(
      "Other baseline",
    );
    row.click();
    expect(store().selectedId).toBe(PAYROLL_STORE.selectedId);
  });
});

// ── ↺ follows canReset independently of + (Peter, 2026-09-28) ─────────────
//
// Before this fix the split's SlideReveal was gated on `canCreate` alone, so
// a caller that wanted "no ↺, but keep +" (thorcasting's ScenarioChips, a
// builder with nothing of its own to drop) had no way to say so: hiding
// canCreate hid BOTH halves. The four combinations below are the whole truth
// table for the split; a caller may now set either flag without touching the
// other.
describe("DirtyComboBox split: ↺ (canReset) independent of + (canCreate)", () => {
  const mountSplit = (canReset: boolean, canCreate: boolean) => {
    const view = { ...dirtyComboViewOf(dirtyStore), canReset, canCreate };
    const { container } = render(() => (
      <ScenarioComboBox
        items={dirtyStore.items}
        selectedId={dirtyStore.selectedId}
        view={view}
        onSelect={() => {}}
        onSave={() => {}}
        onReset={() => {}}
        onDelete={() => {}}
        onCreate={() => {}}
      />
    ));
    const live = () => container.querySelector(".sui-reserved-width__live")!;
    const revealOpen = (label: string) => {
      const reveal = live()
        .querySelector(`[aria-label="${label}"]`)
        ?.closest(".sui-slide-reveal");
      return reveal?.classList.contains("sui-slide-reveal--open") === true;
    };
    return {
      resetShown: () => revealOpen("Reset to saved"),
      createShown: () => revealOpen("New scenario"),
    };
  };

  it("both true: the whole split shows", () => {
    const { resetShown, createShown } = mountSplit(true, true);
    expect(resetShown()).toBe(true);
    expect(createShown()).toBe(true);
  });

  it("canReset only: ↺ shows, + stays hidden", () => {
    const { resetShown, createShown } = mountSplit(true, false);
    expect(resetShown()).toBe(true);
    expect(createShown()).toBe(false);
  });

  it("canCreate only: + shows, ↺ stays hidden — the ScenarioChips case", () => {
    const { resetShown, createShown } = mountSplit(false, true);
    expect(resetShown()).toBe(false);
    expect(createShown()).toBe(true);
  });

  it("neither: the split draws nothing", () => {
    const { resetShown, createShown } = mountSplit(false, false);
    expect(resetShown()).toBe(false);
    expect(createShown()).toBe(false);
  });
});

// Pending save (Peter, 2026-09-25): ✓ for the first 200ms, then a spinner
// labelled "Saving…" until the promise settles; clicks ignored meanwhile.
describe("DirtyComboBox pending save", () => {
  const mountSaving = (onSave: () => unknown) => {
    const { container } = render(() => (
      <ScenarioComboBox
        onCreate={() => {}}
        items={dirtyStore.items}
        selectedId={dirtyStore.selectedId}
        view={dirtyComboViewOf(dirtyStore)}
        onSelect={() => {}}
        onSave={onSave}
        onReset={() => {}}
        onDelete={() => {}}
      />
    ));
    const live = () => container.querySelector(".sui-reserved-width__live")!;
    const saveButton = () =>
      live().querySelector<HTMLButtonElement>(
        '[aria-label="Save"], [aria-label="Saving…"]',
      )!;
    const spinning = () =>
      saveButton().getAttribute("aria-label") === "Saving…";
    /** The [ ↺ │ + ] split is shown (its SlideReveal open, not inert). */
    const splitShown = () => {
      const reveal = live()
        .querySelector('[aria-label="New scenario"]')
        ?.closest(".sui-slide-reveal");
      return reveal?.classList.contains("sui-slide-reveal--open") === true;
    };
    return { saveButton, spinning, splitShown };
  };
  const deferred = () => {
    let resolve!: () => void;
    let reject!: (e: unknown) => void;
    const promise = new Promise<void>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
  const flush = () => Promise.resolve().then(() => Promise.resolve());

  it("a 100ms save never shows the spinner", async () => {
    vi.useFakeTimers();
    try {
      const d = deferred();
      const { saveButton, spinning } = mountSaving(() => d.promise);
      saveButton().click();
      vi.advanceTimersByTime(100);
      expect(spinning()).toBe(false);
      d.resolve();
      await flush();
      vi.advanceTimersByTime(200);
      expect(spinning()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("an 800ms save shows the spinner at 200ms, ignores clicks, and clears on resolve", async () => {
    vi.useFakeTimers();
    try {
      const d = deferred();
      const onSave = vi.fn(() => d.promise);
      const { saveButton, spinning, splitShown } = mountSaving(onSave);
      expect(splitShown()).toBe(true);
      saveButton().click();
      vi.advanceTimersByTime(199);
      expect(spinning()).toBe(false);
      expect(splitShown()).toBe(true);
      vi.advanceTimersByTime(1);
      expect(spinning()).toBe(true);
      expect(splitShown()).toBe(false);
      saveButton().click();
      expect(onSave).toHaveBeenCalledTimes(1);
      vi.advanceTimersByTime(600);
      d.resolve();
      await flush();
      expect(spinning()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("a rejected save restores ✓ and accepts the next click", async () => {
    vi.useFakeTimers();
    try {
      const d = deferred();
      const onSave = vi.fn(() => d.promise);
      const { saveButton, spinning, splitShown } = mountSaving(onSave);
      saveButton().click();
      vi.advanceTimersByTime(500);
      expect(spinning()).toBe(true);
      expect(splitShown()).toBe(false);
      d.reject(new Error("offline"));
      await flush();
      expect(spinning()).toBe(false);
      expect(splitShown()).toBe(true);
      saveButton().click();
      expect(onSave).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("DirtyComboBox hideReference", () => {
  it("leaves out the reference pill and the versus word", () => {
    const { container } = render(() => (
      <ScenarioComboBox
        items={PAYROLL_STORE.items}
        selectedId={PAYROLL_STORE.selectedId}
        view={dirtyComboViewOf(PAYROLL_STORE)}
        onSelect={() => {}}
        onSave={() => {}}
        onReset={() => {}}
        onDelete={() => {}}
        hideReference
      />
    ));
    expect(container.textContent).not.toContain("vs");
    // The reference pill is gone. ("Baseline" still names the none row.)
    expect(container.querySelector(".sui-tag-pill")).toBeNull();
  });
});

describe("DirtyComboBox hug", () => {
  const draw = (hug: boolean) =>
    render(() => (
      <ScenarioComboBox
        items={PAYROLL_STORE.items}
        selectedId={PAYROLL_STORE.selectedId}
        view={dirtyComboViewOf(PAYROLL_STORE)}
        onSelect={() => {}}
        onSave={() => {}}
        onReset={() => {}}
        onDelete={() => {}}
        hug={hug}
      />
    )).container;

  it("holds no invisible room for the dirty state's buttons", () => {
    const held = draw(false).querySelectorAll(".sui-reserved-width__widest").length;
    const hugged = draw(true).querySelectorAll(".sui-reserved-width__widest").length;
    expect(hugged).toBe(held - 1);
  });

  it("draws no empty reset slot while pristine, so nothing holds a gap", () => {
    // Without hug the slot is mounted (hidden by SlideReveal), so the query finds it.
    expect(draw(false).querySelector('[aria-label="Reset to saved"]')).not.toBeNull();
    expect(draw(true).querySelector('[aria-label="Reset to saved"]')).toBeNull();
  });

  it("sizes the name to the shown label, not the longest one", () => {
    const sizers = (c: HTMLElement) => c.querySelectorAll(".sui-dropdown-fit__sizer").length;
    expect(sizers(draw(false))).toBeGreaterThan(1);
    expect(sizers(draw(true))).toBe(1);
  });
});

describe("DirtyComboBox size", () => {
  const draw = (size: "md" | "title" | undefined, rename = false) =>
    render(() => (
      <ScenarioComboBox
        items={PAYROLL_STORE.items}
        selectedId={PAYROLL_STORE.selectedId}
        view={dirtyComboViewOf(PAYROLL_STORE)}
        onSelect={() => {}}
        onSave={() => {}}
        onReset={() => {}}
        onDelete={() => {}}
        onRename={rename ? () => {} : undefined}
        size={size}
      />
    )).container;
  // The live control only: ReservedWidth also draws an inert widest copy.
  const liveTrigger = (c: HTMLElement) =>
    [...c.querySelectorAll(".sui-dropdown")].find(
      (el) => !el.closest(".sui-reserved-width__widest"),
    )!;

  it("puts the name in the title type and the frame in the title size", () => {
    const dropdown = liveTrigger(draw("title"));
    expect(dropdown.classList).toContain("sui-dropdown--title");
    const name = dropdown.querySelector(".text--title")!;
    expect(name).not.toBeNull();
    expect((name as HTMLElement).style.fontSize).toBe("26px");
    expect((name as HTMLElement).style.fontWeight).toBe("800");
    expect(name.textContent).toContain(dirtyComboViewOf(PAYROLL_STORE).selectedLabel);
  });

  it("gives the rename field the same title type", () => {
    const dropdown = liveTrigger(draw("title", true));
    expect(dropdown.querySelector(".text--title .sui-editable-title")).not.toBeNull();
  });

  // THE TITLE SWATCH IS A 12px DOT (owner, 2026-12-09): no shape beside the
  // title; the md size keeps the 8px shaped mark.
  it("draws a 12px dot beside the title and the 8px shape at the md size", () => {
    const coloured = PAYROLL_STORE.items.map((item) =>
      item.id === PAYROLL_STORE.selectedId ? { ...item, color: "#ca8a04", shape: "pin" as const } : item,
    );
    const swatch = (size: "md" | "title") =>
      liveTrigger(
        render(() => (
          <ScenarioComboBox
            items={coloured}
            selectedId={PAYROLL_STORE.selectedId}
            view={dirtyComboViewOf(PAYROLL_STORE)}
            onSelect={() => {}}
            onSave={() => {}}
            onReset={() => {}}
            onDelete={() => {}}
            size={size}
          />
        )).container,
      )
        .querySelector(".sui-scenario-glyph");
    expect(swatch("title")?.getAttribute("width")).toBe("12");
    expect(swatch("title")?.querySelector("circle")).not.toBeNull();
    expect(swatch("md")?.getAttribute("width")).toBe("8");
    expect(swatch("md")?.querySelector("circle")).toBeNull();
  });

  it("keeps the md frame and no title type by default", () => {
    const dropdown = liveTrigger(draw(undefined));
    expect(dropdown.classList).toContain("sui-dropdown--sm");
    expect(dropdown.querySelector(".text--title")).toBeNull();
  });
  // TITLE SIZE (owner, 2026-12-09): the name is plain text with no frame, and
  // ✓ ↺ + stand beside it as three separate buttons, ✓ the primary one.
  const drawDirty = (size: "md" | "title") =>
    render(() => (
      <ScenarioComboBox
        items={PAYROLL_STORE.items}
        selectedId={PAYROLL_STORE.selectedId}
        view={{ ...dirtyComboViewOf(PAYROLL_STORE), dirty: true, canSave: true, canReset: true, canCreate: true }}
        onSelect={() => {}}
        onSave={() => {}}
        onReset={() => {}}
        onDelete={() => {}}
        onCreate={() => {}}
        hug
        size={size}
      />
    )).container;
  const button = (c: HTMLElement, label: string) =>
    c.querySelector<HTMLElement>(`[aria-label="${label}"]`);

  it("puts the unsaved badge, Reset and Save beside the title, outside its frame, Save the filled one", () => {
    const c = drawDirty("title");
    const save = button(c, "Save")!;
    expect(save).not.toBeNull();
    expect(save.closest(".sui-dropdown")).toBeNull();
    expect(save.classList).toContain("sui-btn--primary");
    expect(save.textContent).toBe("Save");
    const reset = button(c, "Reset to saved")!;
    expect(reset.closest(".sui-dropdown")).toBeNull();
    expect(reset.textContent).toContain("Reset");
    expect(c.textContent).toContain("Unsaved changes");
  });

  it("offers New in the name menu's footer at the title size, not beside the title", () => {
    const c = drawDirty("title");
    expect(button(c, "New scenario")).toBeNull();
    fireEvent.click(button(c, "Choose a scenario") ?? c.querySelector("button")!);
    const footer = document.querySelector(".sui-dropdown__footer");
    expect(footer?.querySelector('[aria-label="New scenario"]')).not.toBeNull();
  });

  it("keeps ✓ inside the frame at the md size", () => {
    const c = drawDirty("md");
    expect(button(c, "Save")!.closest(".sui-dropdown")).not.toBeNull();
  });
});
