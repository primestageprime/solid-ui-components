import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { TooltipTable } from "./TooltipTable";

const mount = () =>
  render(() => (
    <TooltipTable
      title="Baseline updates Lean did not take"
      sentence="The Baseline changed these configs."
      columns={["Config", "Baseline was", "Baseline now", "Lean uses"]}
      rows={[
        { name: "Rent", cells: ["$4,000", "$4,200", { text: "$3,900", color: "rgb(1, 2, 3)" }] },
        { name: "Payroll", cells: ["$9", "$10", { text: "$8", color: "rgb(1, 2, 3)" }] },
      ]}
    />
  ));

describe("TooltipTable", () => {
  it("draws the title, the sentence, the headings and one row per item", () => {
    const { container } = mount();
    expect(container.textContent).toContain("Baseline updates Lean did not take");
    expect(container.textContent).toContain("The Baseline changed these configs.");
    const heads = Array.from(container.querySelectorAll("th")).map((th) => th.textContent);
    expect(heads).toEqual(["Config", "Baseline was", "Baseline now", "Lean uses"]);
    const rows = container.querySelectorAll("tbody tr");
    expect(rows.length).toBe(2);
    expect(rows[0]!.querySelectorAll("td").length).toBe(4);
    expect(rows[0]!.querySelector("td")!.textContent).toBe("Rent");
  });

  it("paints a cell in the colour its data gives", () => {
    const { container } = mount();
    const last = container.querySelector("tbody tr td:last-child") as HTMLElement;
    expect(last.textContent).toBe("$3,900");
    expect(last.style.color).toBe("rgb(1, 2, 3)");
    const plain = container.querySelector("tbody tr td:nth-child(2)") as HTMLElement;
    expect(plain.style.color).toBe("");
  });
});
