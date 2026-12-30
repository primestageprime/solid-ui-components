import { createSignal } from "../../internal/solid-compat";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { INTENT_DWELL_MS } from "./SlotCard";
import { createRecentStarredStore } from "../RecentStarred";
import {
  TitleStatus,
  TitleDotsMeta,
  TitleAssetMarks,
  DenseStatusRow,
  DenseStatusNote,
  TitleAssetProgress,
  PickCard,
  TitleNoteMetaRemovable,
  type SlotValues,
} from "./index";

describe("SlotCard", () => {
  it("renders a shell with a max-width cap that defaults to the baked 40ch", () => {
    const { container } = render(() => (
      <TitleStatus values={{ name: { text: "Pacific Trader" } }} />
    ));
    const shell = container.querySelector(".sui-slot-card__shell") as HTMLElement;
    expect(shell).toBeTruthy();
    expect(shell.style.maxWidth).toBe("40ch");
  });

  it("coerces a numeric maxWidth override to px", () => {
    const { container } = render(() => (
      <TitleStatus maxWidth={640} values={{ name: { text: "Pacific Trader" } }} />
    ));
    const shell = container.querySelector(".sui-slot-card__shell") as HTMLElement;
    expect(shell.style.maxWidth).toBe("640px");
  });

  it("renders only the slots present in values", () => {
    const { getByText, queryByText } = render(() => (
      <TitleStatus
        values={{
          name: { text: "Aframax Horizon" },
          status: { tone: "success", label: "complete" },
        }}
      />
    ));
    expect(getByText("complete")).toBeTruthy();
    expect(queryByText("xbox5-1")).toBeNull();
  });

  it("paints an accent icon slot by tone via a modifier class, not inline style", () => {
    const { container } = render(() => (
      <DenseStatusRow
        values={
          {
            icon: { name: "check", tone: "success" },
            name: { text: "Pacific Trader" },
          } as SlotValues
        }
      />
    ));
    const icon = container.querySelector(".sui-slot-card__slot-icon--success");
    expect(icon).toBeTruthy();
  });

  it("renders labeled indicator dots for the dots slot", () => {
    const { getByText } = render(() => (
      <TitleDotsMeta
        values={{
          name: { text: "Pacific Trader" },
          dots: [
            { label: "NOx", tone: "danger" },
            { label: "ROG", tone: "success" },
          ],
        }}
      />
    ));
    expect(getByText("NOx")).toBeTruthy();
    expect(getByText("ROG")).toBeTruthy();
  });

  it("shows the corner badge and remove affordance only when configured and wired", () => {
    let removed = false;
    const { container } = render(() => (
      <PickCard
        values={{ text: "job-42" }}
        corner="12"
        onRemove={() => {
          removed = true;
        }}
      />
    ));
    expect(container.querySelector(".sui-slot-card__corner")?.textContent).toBe("12");
    const remove = container.querySelector(".sui-slot-card__remove") as HTMLElement;
    expect(remove).toBeTruthy();
    remove.click();
    expect(removed).toBe(true);
  });

  it("TitleNoteMetaRemovable wires its action and remove apart from onSelect", () => {
    const hits: string[] = [];
    const { getByText, container } = render(() => (
      <TitleNoteMetaRemovable
        values={{ name: { text: "Themis Leader" }, text: "First 4h · all metrics", date: "2026-10-01", duration: "17.0h" }}
        onSelect={() => hits.push("select")}
        onRemove={() => hits.push("remove")}
        action={{ label: "Open", onClick: () => hits.push("open") }}
      />
    ));
    expect(getByText("First 4h · all metrics")).toBeTruthy();
    getByText("Open").click();
    const remove = container.querySelector(".sui-slot-card__remove") as HTMLElement;
    expect(remove.classList.contains("sui-slot-card__remove--shown")).toBe(true);
    remove.click();
    expect(hits).toEqual(["open", "remove"]);
  });

  it("TitleNoteMetaRemovable puts its ✕ at the end of the name row, with no strip reserved above it", () => {
    const { container, getByText } = render(() => (
      <TitleNoteMetaRemovable values={{ name: { text: "Morning Margareta" }, date: "2026-11-28" }} onRemove={() => {}} />
    ));
    const remove = container.querySelector(".sui-slot-card__remove") as HTMLElement;
    // The card's first row: the parent of the name's lead group.
    const nameRow = getByText("Morning Margareta").closest(".sui-slot-card__lead")?.parentElement as HTMLElement;
    expect(nameRow.contains(remove)).toBe(true);
    expect(remove.classList.contains("sui-slot-card__remove--inline")).toBe(true);
    expect(container.querySelector(".sui-slot-card__body--overlaid")).toBeNull();
  });

  it("renders the error slot as a danger line only when a failure is present", () => {
    const ok = render(() => (
      <DenseStatusNote
        values={{
          name: { text: "Pacific Trader" },
          status: { tone: "success", label: "completed" },
        }}
      />
    ));
    expect(ok.queryByText(/timeout/)).toBeNull();

    const failed = render(() => (
      <DenseStatusNote
        values={{
          name: { text: "Nordic Star" },
          status: { tone: "danger", label: "failed" },
          error: "Upstream timeout fetching FTIR series",
        }}
      />
    ));
    expect(failed.getByText("Upstream timeout fetching FTIR series")).toBeTruthy();
  });

  it("drops a row entirely when every slot in it is absent", () => {
    const { container } = render(() => (
      <DenseStatusNote values={{ name: { text: "Pacific Trader" } }} />
    ));
    // Header row only — the error row contributes no element (and so no gap).
    expect(container.querySelectorAll(".sui-slot-card__lead").length).toBe(1);
  });

  it("renders the trailing action only when the host wires it, and isolates its click", () => {
    let selected = 0;
    let cancelled = 0;
    const { getByText, queryByText } = render(() => (
      <>
        <TitleAssetProgress
          values={{ name: { text: "Aframax Horizon" }, string: "xbox1-1" }}
          onSelect={() => {
            selected += 1;
          }}
          action={{ label: "Cancel", onClick: () => {
            cancelled += 1;
          } }}
        />
        <TitleAssetProgress values={{ name: { text: "MSC Bellissima" }, string: "xbox3-2" }} />
      </>
    ));
    // Exactly one Cancel — the second card wired no action.
    expect(queryByText("Cancel")).toBeTruthy();
    (getByText("Cancel") as HTMLElement).click();
    expect(cancelled).toBe(1);
    expect(selected).toBe(0);
  });
  describe("TitleAssetMarks", () => {
    const values: SlotValues = {
      name: { text: "Eukor Morning Christina", icon: "⛴" },
      string: "3-1",
      date: "2026-10-01",
      duration: "17.0h",
      marks: [
        { label: "NOx", ok: true },
        { label: "ROG", ok: false },
        { label: "THC", ok: null },
      ],
    };

    it("puts name + asset on row 1 and date · duration + marks on row 2", () => {
      const { container } = render(() => <TitleAssetMarks values={values} />);
      const leads = container.querySelectorAll(".sui-slot-card__lead");
      const trails = container.querySelectorAll(".sui-slot-card__trail");
      expect(leads.length).toBe(2);
      expect(leads[0].textContent).toContain("Eukor Morning Christina");
      expect(trails[0].textContent).toBe("3-1");
      expect(leads[1].textContent).toBe("2026-10-01·17.0h");
      expect(trails[1].textContent).toContain("NOx");
    });

    it("renders each mark as a label over a tri-state glyph that reads without colour", () => {
      const { getByLabelText, getByText } = render(() => <TitleAssetMarks values={values} />);
      expect(getByText("NOx")).toBeTruthy();
      expect(getByLabelText("NOx: pass").classList.contains("sui-truth--true")).toBe(true);
      expect(getByLabelText("ROG: fail").classList.contains("sui-truth--false")).toBe(true);
      expect(getByLabelText("THC: no data").textContent).toBe("–");
    });

    it("treats an undefined ok as no data, never as a fail", () => {
      const { getByLabelText } = render(() => (
        <TitleAssetMarks
          values={{ name: { text: "Themis Leader" }, marks: [{ label: "NOx", ok: undefined as never }] }}
        />
      ));
      expect(getByLabelText("NOx: no data").textContent).toBe("–");
    });

    it("puts a status badge after the marks, in the bottom-right corner", () => {
      const { container } = render(() => (
        <TitleAssetMarks values={{ ...values, status: { tone: "warning", label: "No data" } }} />
      ));
      const trail = container.querySelectorAll(".sui-slot-card__trail")[1];
      expect(trail.textContent?.endsWith("No data")).toBe(true);
    });

    it("shows a slot that gets its value after mount", () => {
      const [status, setStatus] = createSignal<SlotValues["status"]>(undefined);
      const { queryByText } = render(() => <TitleAssetMarks values={{ ...values, status: status() }} />);
      expect(queryByText("No data")).toBeNull();
      setStatus({ tone: "warning", label: "No data" });
      expect(queryByText("No data")).toBeTruthy();
    });

    it("draws a neutral status as the grey neutral badge", () => {
      const { getByText } = render(() => (
        <TitleAssetMarks values={{ name: { text: "Themis Leader" }, status: { tone: "neutral", label: "Not cached" } }} />
      ));
      expect(getByText("Not cached").closest(".status-badge--neutral")).toBeTruthy();
    });

    it("lets row 2 wrap whole groups, so a chip moves to its own line; row 1 never wraps", () => {
      const { container } = render(() => (
        <TitleAssetMarks values={{ ...values, status: { tone: "neutral", label: "Not cached" } }} />
      ));
      const rows = [...container.querySelectorAll(".sui-slot-card__lead")].map((l) => l.parentElement);
      expect(rows[0]?.classList.contains("row--wrap")).toBe(false);
      expect(rows[1]?.classList.contains("row--wrap")).toBe(true);
    });

    it("omits the separator when only one of date / duration is present", () => {
      const { container } = render(() => (
        <TitleAssetMarks values={{ name: { text: "Themis Leader" }, duration: "17.0h" }} />
      ));
      const leads = container.querySelectorAll(".sui-slot-card__lead");
      expect(leads[1].textContent).toBe("17.0h");
    });

    it("draws a star toggle at the end of row 1 when given one, and a press stars without selecting", () => {
      const store = createRecentStarredStore({ storageKey: "slotcard.test.star" });
      store.clearAll();
      let selected = 0;
      const { container, getByLabelText } = render(() => (
        <TitleAssetMarks
          values={values}
          onSelect={() => selected++}
          star={{ store, item: { id: "vc-1", label: "Eukor Morning Christina" }, ariaLabel: (on) => (on ? "Unpin" : "Pin") }}
        />
      ));
      const trail = container.querySelectorAll(".sui-slot-card__trail")[0];
      expect(trail.textContent).toBe("3-1");
      expect(trail.querySelector(".sui-star-toggle")).toBeTruthy();
      (getByLabelText("Pin") as HTMLElement).click();
      expect(store.isStarred("vc-1")).toBe(true);
      expect(getByLabelText("Unpin").getAttribute("aria-pressed")).toBe("true");
      expect(selected).toBe(0);
      store.clearAll();
    });

    it("draws no star without one", () => {
      const { container } = render(() => <TitleAssetMarks values={values} />);
      expect(container.querySelector(".sui-star-toggle")).toBeNull();
    });

    it("adds a caption third line only when a label is passed", () => {
      const two = render(() => <TitleAssetMarks values={values} />);
      expect(two.container.querySelectorAll(".sui-slot-card__lead").length).toBe(2);
      const three = render(() => <TitleAssetMarks values={{ ...values, label: "Pier T / T136" }} />);
      const leads = three.container.querySelectorAll(".sui-slot-card__lead");
      expect(leads.length).toBe(3);
      expect(leads[2].textContent).toBe("Pier T / T136");
      expect(leads[2].querySelector("[data-prio]")?.getAttribute("data-prio")).toBe("2");
    });

    it("sheds the asset before row 2 in a narrow rail", () => {
      const { container } = render(() => <TitleAssetMarks values={values} />);
      const asset = container.querySelectorAll(".sui-slot-card__trail [data-prio]")[0];
      expect(asset.getAttribute("data-prio")).toBe("3");
      const row2 = container.querySelectorAll(".sui-slot-card__lead")[1];
      const prios = Array.from(row2.querySelectorAll("[data-prio]"), (el) => el.getAttribute("data-prio"));
      expect(new Set(prios)).toEqual(new Set(["2"]));
    });
  });
});

describe("SlotCard onIntent", () => {
  const values: SlotValues = { name: { text: "Liberty King" }, string: "4-2" };
  const card = (c: HTMLElement) => c.querySelector(".sui-slot-card") as HTMLElement;

  it("fires when the pointer rests on the card", () => {
    vi.useFakeTimers();
    const onIntent = vi.fn();
    const { container } = render(() => <TitleAssetMarks values={values} onIntent={onIntent} />);
    fireEvent.pointerEnter(card(container));
    vi.advanceTimersByTime(INTENT_DWELL_MS - 1);
    expect(onIntent).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onIntent).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("does not fire for a pointer that only sweeps across", () => {
    vi.useFakeTimers();
    const onIntent = vi.fn();
    const { container } = render(() => <TitleAssetMarks values={values} onIntent={onIntent} />);
    fireEvent.pointerEnter(card(container));
    fireEvent.pointerLeave(card(container));
    vi.advanceTimersByTime(INTENT_DWELL_MS * 2);
    expect(onIntent).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("fires at once when focus enters the card", () => {
    const onIntent = vi.fn();
    const { container } = render(() => <TitleAssetMarks values={values} onIntent={onIntent} />);
    fireEvent.focusIn(card(container));
    expect(onIntent).toHaveBeenCalledTimes(1);
  });
});

describe("SlotCard maxWidth", () => {
  const values: SlotValues = { name: { text: "Liberty King" }, string: "4-2" };
  const shell = (c: HTMLElement) => c.querySelector(".sui-slot-card__shell") as HTMLElement;

  it("caps the card at 40ch by default, at a px number, and not at all with none", () => {
    expect(shell(render(() => <TitleAssetMarks values={values} />).container).style.maxWidth).toBe("40ch");
    expect(shell(render(() => <TitleAssetMarks values={values} maxWidth={300} />).container).style.maxWidth).toBe("300px");
    expect(shell(render(() => <TitleAssetMarks values={values} maxWidth="none" />).container).style.maxWidth).toBe("none");
  });
});
