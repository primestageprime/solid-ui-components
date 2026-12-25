import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { GoalLine, ScenarioOutcomeRow } from "./index";

const row = (more: object = {}) =>
  render(() => (
    <ScenarioOutcomeRow
      scenario={{ name: "Hire two", color: "red" }}
      facts={[
        { before: "May 4", figure: "$41,200" },
        { before: "lowest", figure: "$12.4k", after: "Mar 1" },
      ]}
      balances={[3, 1, 4]}
      {...more}
    />
  )).container;

describe("ScenarioOutcomeRow", () => {
  it("shows its name, then each fact with its figure in bold", () => {
    const container = row();
    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe(
      "Hire two",
    );
    expect(container.textContent).toContain("May 4 $41,200lowest $12.4k Mar 1");
    expect(
      [...container.querySelectorAll("strong")].map((el) => el.textContent),
    ).toEqual(["$41,200", "$12.4k"]);
  });

  it("says the verdict only when there is one", () => {
    expect(row().textContent).not.toContain("goal");
    expect(
      row({ verdict: { met: false, label: "$8.8k short of goal" } })
        .textContent,
    ).toContain("$8.8k short of goal");
  });

  it("draws a rule for each level it is given", () => {
    const lines = (more: object) =>
      row(more).querySelectorAll("svg line").length;
    expect([
      lines({}),
      lines({ floor: 1 }),
      lines({ floor: 1, goal: 4 }),
    ]).toEqual([0, 1, 2]);
  });
});

describe("GoalLine", () => {
  it("reads as one sentence, with a verdict after each part", () => {
    const { container } = render(() => (
      <GoalLine
        goals={[
          {
            before: "net",
            figure: "≥ $0",
            after: "a month",
            verdict: { met: true, label: "met" },
          },
        ]}
      />
    ));
    expect(container.textContent).toMatch(/^Goalnet ≥ \$0 a month .*met$/);
  });
});
