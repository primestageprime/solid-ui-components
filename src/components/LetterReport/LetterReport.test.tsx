import { readFileSync } from "node:fs";
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import {
  LetterAddUp,
  LetterChangeTable,
  LetterFigureCard,
  LetterFigureRow,
  type LetterFontFace,
  LetterHeadline,
  LetterLowPointCard,
  type LetterMix,
  LetterMixPair,
  LetterPage,
  LetterPages,
  LetterPairRow,
  LetterReadingCard,
  LetterSection,
  LetterTablePage,
  LetterTitle,
} from "./index";

afterEach(cleanup);
const css = readFileSync(
  "src/components/LetterReport/LetterReport.css",
  "utf8",
);
const words = (el: Element | null): string =>
  (el?.textContent ?? "").replace(/\s+/g, " ");
const part = (root: Element, name: string): HTMLElement | null =>
  root.querySelector(`[data-letter="${name}"]`);

const FONTS: readonly LetterFontFace[] = [
  { use: "text", weight: 400, src: "/fonts/text-400.ttf" },
  { use: "figures", weight: 600, src: "/fonts/figures-600.ttf" },
];
const PAGE = {
  kind: "Cash report",
  name: "Maple Street Bakery",
  facts: [{ label: "As of", value: "2026-11-16" }],
  note: "A forecast.",
  count: "Page 1 of 1",
};

describe("LetterPages", () => {
  it("names the document and each page, and keeps the app's own marks", () => {
    const { container } = render(() => (
      <LetterPages fonts={FONTS} data-record="r1">
        <LetterPage {...PAGE} data-record="r1">
          <LetterHeadline text="Cash stays above zero." />
          <LetterPairRow>pair</LetterPairRow>
        </LetterPage>
        <LetterTablePage {...PAGE}>
          <LetterTitle title="What changed" intro="Two changes." />
        </LetterTablePage>
      </LetterPages>
    ));
    expect(part(container, "document")?.dataset.record).toBe("r1");
    const pages = container.querySelectorAll('[data-letter="page"]');
    expect(pages).toHaveLength(2);
    expect((pages[0] as HTMLElement).dataset.record).toBe("r1");
    expect(words(pages[0] ?? null)).toBe(
      "Cash reportMaple Street BakeryAs of2026-11-16Cash stays above zero.pairA forecast.Page 1 of 1",
    );
    expect(words(pages[1] ?? null)).toContain("What changedTwo changes.");
  });

  it("loads the fonts it is given under its own names", () => {
    const { container } = render(() => <LetterPages fonts={FONTS} />);
    const rules = container.querySelector("style")?.textContent ?? "";
    expect(rules).toContain(
      '@font-face{font-family:"SUI Letter Text";font-weight:400',
    );
    expect(rules).toContain('url("/fonts/figures-600.ttf")');
  });

  it("sets the paper size of a print only while a document stands on the page", () => {
    const { container } = render(() => <LetterPages fonts={FONTS} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@page{size:Letter;margin:0}",
    );
    // In the stylesheet it would change every print of every app.
    expect(css).not.toContain("@page");
  });

  it("draws a US Letter page in its own ink, never in a theme's", () => {
    expect(css).toMatch(/width: 816px;\s*height: 1056px;/);
    const tokens = new Set(css.match(/var\(--sui-[a-z-]+/g));
    for (const token of tokens) expect(token).toContain("--sui-letter-");
  });

  it("makes a long name smaller, and cuts it at the room of one line", () => {
    const name = "Northern Lakes Carpentry and Cabinet Works";
    const { container } = render(() => <LetterPage {...PAGE} name={name} />);
    const title = container.querySelector("h1");
    expect(title?.textContent).toBe("Northern Lakes Carpentry…");
    expect(title?.classList).toContain("sui-letter__name--long");
  });
});

describe("the cards", () => {
  it("states a figure, and the same figure of another record when it differs", () => {
    const { container } = render(() => (
      <LetterSection title="After 1 year" aside="Two plans">
        <LetterFigureRow>
          <LetterFigureCard
            label="Ending"
            value="$1,000,000"
            note="on 2027-11-16, which is a year from now"
            compare="Plan A: $900"
          />
          <LetterFigureCard label="Growth" value="$10,000,000" note="up" />
        </LetterFigureRow>
      </LetterSection>
    ));
    expect(words(part(container, "section-aside"))).toBe("Two plans");
    expect(words(container)).toContain(
      "Ending$1,000,000on 2027-11-16, which is a yea…Plan A: $900",
    );
    const [long, longer] = [
      ...container.querySelectorAll('[data-letter="card-value"]'),
    ];
    expect(long?.className).toContain("figure--long");
    expect(longer?.className).toContain("figure--longer");
  });

  it("marks a good reading with a tick and any other with a bar", () => {
    const markOf = (tone: "good" | "bad") => {
      const { container } = render(() => (
        <LetterReadingCard label="Runway" value="NOW" tone={tone} note="Met." />
      ));
      return container.querySelector("path")?.getAttribute("d");
    };
    expect(markOf("good")).not.toBe(markOf("bad"));
  });

  it("draws the line with its low point, its end and its floor in words", () => {
    const { container } = render(() => (
      <LetterLowPointCard
        value="$5"
        day="on Tuesday"
        note="$5 above the floor"
        compare="Plan A: $4"
        points={[
          ["a", 20],
          ["b", 5],
          ["c", 30],
        ]}
        floor={0}
        lowDate="b"
        chartLabel="Lowest $5"
        lowLabel="Low $5"
        endLabel="$30"
        floorLabel="$0 floor"
        axis={["Nov", "Balance", "Dec"]}
      />
    ));
    expect(words(container)).toBe(
      "$5on Tuesday$5 above the floorPlan A: $4Low $5$30$0 floorNovBalanceDec",
    );
    expect(container.querySelectorAll("svg circle")).toHaveLength(2);
    expect(container.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Lowest $5",
    );
  });
});

const mix = (n: number, detail = false): LetterMix => ({
  title: "Mix",
  total: "$100",
  unit: "in",
  note: "Due this year.",
  ringLabel: "Mix",
  slices: Array.from({ length: n }, (_, i) => ({
    label: `Slice ${i}`,
    value: i + 1,
    amount: `$${i + 1}`,
    share: "1%",
    ...(detail ? { detail: "booked" } : {}),
    ...(i === n - 1 ? { rest: true } : {}),
  })),
});

describe("LetterMixPair", () => {
  it("names every slice in its legend, in the color of its arc", () => {
    const { container } = render(() => (
      <LetterMixPair income={mix(3, true)} expense={mix(4)} />
    ));
    const inks = (scope: string, sel: string) =>
      [
        ...(part(container, scope)?.querySelectorAll<HTMLElement>(sel) ?? []),
      ].map((el) => el.dataset.ink);
    expect(inks("mix-income", "path")).toEqual([
      "income-1",
      "income-2",
      "rest",
    ]);
    expect(inks("legend-income", "[data-ink]")).toEqual(
      inks("mix-income", "path"),
    );
    expect(words(part(container, "legend-expense"))).toContain("Slice 3$41%");
    for (const ink of ["income-9", "expense-9", "rest"])
      expect(css).toContain(`[data-ink="${ink}"]`);
  });

  it("makes both rings smaller when one legend has more than 8 lines", () => {
    const sizes = (income: LetterMix) => {
      const { container } = render(() => (
        <LetterMixPair income={income} expense={mix(2)} />
      ));
      return [...container.querySelectorAll("svg")].map((s) =>
        s.getAttribute("width"),
      );
    };
    expect(sizes(mix(4, true))).toEqual(["128", "128"]);
    expect(sizes(mix(5, true))).toEqual(["108", "108"]);
  });
});

describe("the tables", () => {
  it("lists groups, changes and empty groups, and cuts what has one line", () => {
    const { container } = render(() => (
      <LetterChangeTable
        columns={["Change", "From", "Effect"]}
        lines={[
          { kind: "group", title: "Payroll", total: "-$5", first: true },
          {
            kind: "change",
            title: "x".repeat(80),
            detail: "Paid monthly.",
            from: "June",
            effect: "-$5",
          },
          { kind: "group", title: "Other", total: "$0", first: false },
          { kind: "empty", text: "No other changes." },
        ]}
      />
    ));
    expect(words(container)).toBe(
      `ChangeFromEffectPayroll-$5${"x".repeat(71)}…Paid monthly.June-$5Other$0No other changes.`,
    );
    expect(container.querySelectorAll('[class*="--ruled"]')).toHaveLength(2);
  });

  it("shows the steps, the total and the line after it as they are stated", () => {
    const { container } = render(() => (
      <LetterAddUp
        steps={[
          { label: "Start", value: "$10" },
          { label: "Payroll", value: "-$5" },
        ]}
        total={{ label: "End", value: "$5" }}
        after={{ label: "Difference", value: "-$5" }}
      />
    ));
    expect(words(container)).toBe("Start$10Payroll-$5End$5Difference-$5");
  });
});
