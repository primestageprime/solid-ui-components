import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { HintedBadges, HintedTitle, MonthBadgeCards, MonthBadgeTable, type MonthBadgeRow } from ".";

const MONTHS = [{ id: "2027-01", label: "Jan 2027" }, { id: "2027-02", label: "Feb 2027" }];
const ROWS: readonly MonthBadgeRow[] = [
  { id: "l", name: "laborer", badges: [{ label: "Fits", tone: "compliant", tip: "40 of 80 hours" }, null] },
  { id: "c", name: "Cash in", hint: "Cash that lands", seriesColor: null, badges: [null, { label: "+$2k", tone: "info", tip: "$2,000" }] },
];

/** The words the pointer reveals over `el`. */
const tipOver = async (el: Element): Promise<string> => {
  fireEvent.pointerEnter(el.closest(".sui-tooltip__trigger")!);
  await new Promise((done) => setTimeout(done, 150));
  return document.querySelector("[role=tooltip]")?.textContent ?? "";
};

describe("MonthBadgeTable", () => {
  it("draws a column per month, names in the body font, and a dash without a badge", () => {
    const { container } = render(() => <MonthBadgeTable nameHeader="Role" months={MONTHS} rows={ROWS} />);
    expect(container.querySelector(".hud-table--label-first")).not.toBeNull();
    expect([...container.querySelectorAll("th")].map((th) => th.textContent)).toEqual(["Role", "Jan 2027", "Feb 2027"]);
    expect([...container.querySelectorAll("td")].map((td) => td.textContent)).toEqual(["laborer", "Fits", "—", "Cash in", "—", "+$2k"]);
  });
  it("explains a badge in its tooltip", async () => {
    const { getByText } = render(() => <MonthBadgeTable nameHeader="" months={MONTHS} rows={ROWS} />);
    expect(await tipOver(getByText("Fits"))).toContain("40 of 80 hours");
  });
});

describe("MonthBadgeCards", () => {
  it("draws a card per row with the same cells, and a mark where the row has a colour", () => {
    const { container, getByText } = render(() => <MonthBadgeCards months={MONTHS} rows={ROWS} />);
    const cards = [...container.querySelectorAll("[data-control-card]")];
    expect(container.querySelector("table")).toBeNull();
    expect(cards.map((card) => card.textContent)).toEqual(["laborerJan 2027FitsFeb 2027—", "Cash inJan 2027—Feb 2027+$2k"]);
    expect(cards.map((card) => card.querySelector(".scenario-glyph") !== null)).toEqual([false, true]);
    expect(getByText("Cash in").title).toBe("Cash that lands");
  });
});

describe("HintedTitle and HintedBadges", () => {
  it("explain a title and a run of badges", async () => {
    const title = render(() => <HintedTitle title="Subs per month" hint="Hours subs can take" />);
    expect(await tipOver(title.getByText("Subs per month"))).toContain("Hours subs can take");
    title.unmount();
    const run = render(() => <HintedBadges badges={[{ label: "2 weeks sooner", tone: "compliant" }, { label: "-$3k", tone: "warning" }]} hint="Against staff only" />);
    expect(run.container.querySelectorAll(".status-badge")).toHaveLength(2);
    expect(await tipOver(run.getByText("-$3k"))).toContain("Against staff only");
  });
});
