// LetterReport — a document of two US Letter pages with every part on it.
// Sample figures of a made-up bakery.
import type { Component } from "solid-js";
import {
  LetterAddUp,
  LetterChangeTable,
  type LetterChartPoint,
  LetterFigureCard,
  LetterFigureRow,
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
} from "../../src/components/LetterReport";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const PAGE = {
  kind: "Cash report",
  name: "Maple Street Bakery",
  facts: [
    { label: "As of", value: "2026-11-16" },
    { label: "Looking ahead", value: "12 months, to 2027-11-16" },
    { label: "Scenario", value: "Second oven, compared with Baseline" },
  ],
  note: "A forecast from the Second oven scenario, not a statement of account.",
};

const LINE: readonly LetterChartPoint[] = Array.from(
  { length: 366 },
  (_, i): LetterChartPoint => [
    `day-${i}`,
    20 + i / 10 + 12 * Math.sin(i / 24) - (i > 90 && i < 130 ? 10 : 0),
  ],
);
const LOW = LINE.reduce((a, b) => (b[1] < a[1] ? b : a));

const INCOME: LetterMix = {
  title: "Annual revenue mix",
  aside: "Baseline: $280,000",
  total: "$313,000",
  unit: "cash in",
  note: "Customer payments due in the 12 months.",
  ringLabel: "Annual revenue mix: Bread 58 percent, Cakes 42 percent",
  slices: [
    {
      label: "Bread",
      value: 58,
      amount: "$181,540",
      share: "58.0%",
      detail: "$120,000 booked, $61,540 expected",
    },
    { label: "Cakes", value: 42, amount: "$131,460", share: "42.0%" },
  ],
};
const EXPENSE: LetterMix = {
  title: "Annual expense mix",
  total: "$269,000",
  unit: "cash out",
  note: "Other: 2 smaller categories.",
  ringLabel: "Annual expense mix: Pay 60 percent, Flour 30, Other 10",
  slices: [
    { label: "Staff pay", value: 60, amount: "$161,400", share: "60.0%" },
    { label: "Flour", value: 30, amount: "$80,700", share: "30.0%" },
    {
      label: "Other",
      value: 10,
      amount: "$26,900",
      share: "10.0%",
      rest: true,
    },
  ],
};

export const LetterReportShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>LetterReport</SectionTitle>
      <MutedBody>
        A printed document: fixed Letter pages that look the same in every
        theme. No font file is loaded here, so the letters are the browser's.
      </MutedBody>
      <LetterPages fonts={[]}>
        <LetterPage {...PAGE} count="Page 1 of 2">
          <LetterHeadline text="Cash stays above zero all year and ends $44,000 higher, at $66,000." />
          <LetterSection title="Ending balance after 1 year">
            <LetterFigureRow>
              <LetterFigureCard
                label="Ending balance ($)"
                value="$66,000"
                note="on 2027-11-16"
                compare="Baseline: $41,000"
              />
              <LetterFigureCard
                label="Change (Δ)"
                value="+$44,000"
                note="from $22,000 today"
              />
              <LetterFigureCard
                label="Growth (%)"
                value="+200%"
                note="3.0 times today"
              />
              <LetterFigureCard
                label="Net share of revenue"
                value="14.1%"
                note="$44,000 of $313,000"
              />
            </LetterFigureRow>
          </LetterSection>
          <LetterSection title="Lowest balance">
            <LetterLowPointCard
              value="$3,000"
              day="on 2027-03-02"
              note="$3,000 above the cash floor of $0"
              points={LINE}
              floor={0}
              lowDate={LOW[0]}
              chartLabel="Balance over the next 12 months: lowest $3,000, ends at $66,000"
              lowLabel="Low $3,000"
              endLabel="$66,000"
              floorLabel="$0 floor"
              axis={["Nov 2026", "Balance, next 12 months", "Nov 2027"]}
            />
          </LetterSection>
          <LetterMixPair income={INCOME} expense={EXPENSE} />
          <LetterPairRow>
            <LetterSection title="Solvency">
              <LetterReadingCard
                label="Runway"
                value="SOLVENT over 1y"
                tone="good"
                note="Cash does not run out within the forecast."
              />
            </LetterSection>
            <LetterSection title="Runway goal">
              <LetterReadingCard
                label="Runway goal (12 mo)"
                value="9 months"
                tone="warn"
                note="The goal is met in 9 months."
              />
            </LetterSection>
          </LetterPairRow>
        </LetterPage>
        <LetterTablePage {...PAGE} count="Page 2 of 2">
          <LetterTitle
            title="What is different from the Baseline"
            intro="Two changes separate this scenario from the Baseline."
          />
          <LetterChangeTable
            columns={["Change", "From", "Effect on ending balance"]}
            lines={[
              {
                kind: "group",
                title: "Payroll",
                total: "−$18,000",
                first: true,
              },
              {
                kind: "change",
                title: "New baker hired at $40,000 a year",
                detail: "Paid in the 12 months: $18,000.",
                from: "2027-06-03",
                effect: "−$18,000",
              },
              { kind: "group", title: "Other", total: "$0", first: false },
              { kind: "empty", text: "No other changes." },
            ]}
          />
          <LetterSection title="How the changes add up">
            <LetterAddUp
              steps={[
                { label: "Baseline ending balance", value: "$84,000" },
                { label: "Payroll changes", value: "−$18,000" },
              ]}
              total={{ label: "Second oven ending balance", value: "$66,000" }}
              after={{ label: "Difference", value: "−$18,000 (−21%)" }}
            />
          </LetterSection>
        </LetterTablePage>
      </LetterPages>
    </div>
  </div>
);
