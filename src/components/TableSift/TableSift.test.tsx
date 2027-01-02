import { fireEvent, render } from "@solidjs/testing-library";
import { createRoot, createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { BaseTable } from "../Table/BaseTable";
import { SiftedAssemblyTree, SiftedTable, SiftedTreeTable } from "./TableSift";
import { SiftFrame } from "./TableSiftParts";
import { createSift } from "./createSift";
import { type Sifting, hitOf, keeps, kindsOf, nothingAsked, ordered } from "./sift";

interface Plan { readonly id: string; readonly name: string; readonly team: string; readonly cost: number; readonly parts?: readonly Plan[] }
const plan = (name: string, team: string, cost: number, parts: readonly Plan[] = []): Plan => ({ id: name, name, team, cost, parts });
const PLANS: readonly Plan[] = [plan("Busy summer", "North", 30, [plan("Hire two people", "North", 20)]), plan("Quiet winter", "South", 10), plan("$40 plan", "North", 20)];
const BY: Sifting<Plan, "cost" | "name"> = {
  name: (p) => p.name,
  inside: (p) => (p.parts ?? []).map((x) => x.name),
  facets: [{ id: "team", label: "Team", several: (n) => `${n} teams`, choices: ["North", "South", "West"].map((v) => ({ value: v, label: v, tag: v })), of: (p) => [p.team] }],
  sorts: [{ id: "cost", label: "Cost", compare: (a, b) => a.cost - b.cost }, { id: "name", label: "Name", compare: (a, b) => a.name.localeCompare(b.name) }],
};
const names = (rows: readonly Plan[]) => rows.map((p) => p.name);

describe("sift", () => {
  it("finds a row by its name, with or without a sign, and by what is inside", () => {
    expect(hitOf(BY, "40")(PLANS[2])).toEqual({ by: "name" });
    expect(hitOf(BY, "$40 pl")(PLANS[2])).toEqual({ by: "name" });
    expect(hitOf(BY, "hire")(PLANS[0])).toEqual({ by: "inside", text: "Hire two people" });
    expect(hitOf(BY, "ummer")(PLANS[0])).toBeNull();
  });
  it("needs every facet, and any pick within one", () => {
    const north = { ...nothingAsked<"cost">(null), picked: { team: ["North"] } };
    expect(names(PLANS.filter(keeps(BY, north)))).toEqual(["Busy summer", "$40 plan"]);
    expect(PLANS.filter(keeps(BY, { ...north, picked: { team: ["North", "South"] } }))).toHaveLength(3);
    expect(PLANS.filter(keeps(BY, { ...north, words: "quiet" }))).toHaveLength(0);
  });
  it("offers only values that a row has, and keeps a picked one", () => {
    const offered = (picked: readonly string[]) => kindsOf(BY, { ...nothingAsked(null), picked: { team: picked } }, PLANS)[0].choices.map((c) => c.value);
    expect(offered([])).toEqual(["North", "South"]);
    expect(offered(["West"])).toEqual(["North", "South", "West"]);
  });
  it("sorts without touching the data, and leaves its order with no sort", () => {
    expect(names(ordered(BY, "cost")(PLANS))).toEqual(["Quiet winter", "$40 plan", "Busy summer"]);
    expect(ordered(BY, null)(PLANS)).toBe(PLANS);
  });
});

describe("createSift", () => {
  it("holds the order until it is told, and keeps what the page keeps", () => {
    createRoot((dispose) => {
      const [rows, setRows] = createSignal(PLANS);
      const [turn, setTurn] = createSignal(0);
      const sift = createSift({ rows, by: () => BY, keep: (p) => p.id === "Quiet winter", held: { until: turn, idOf: (p) => p.id } });
      setRows((all) => all.map((p) => (p.id === "Quiet winter" ? { ...p, cost: 99 } : p)));
      expect(names(sift.all())).toEqual(["Quiet winter", "$40 plan", "Busy summer"]);
      expect(sift.all()[0].cost).toBe(99);
      setTurn(1);
      expect(names(sift.all())).toEqual(["$40 plan", "Busy summer", "Quiet winter"]);
      sift.tools.filter.onWords("summer");
      expect(names(sift.rows())).toEqual(["Busy summer", "Quiet winter"]);
      sift.tools.sort?.onPick("name");
      expect(names(sift.all())).toEqual(["$40 plan", "Busy summer", "Quiet winter"]);
      dispose();
    });
  });
});

const COLUMNS = [{ id: "name", header: "Plan", accessor: (p: Plan) => p.name }];
const bodyOf = (root: HTMLElement) => [...root.querySelectorAll("tbody tr")].map((tr) => tr.textContent?.trim());

describe("the tables", () => {
  it("filters any table by words, counts what is left, and says when nothing is", () => {
    const view = render(() => <SiftedTable what="plans" rows={PLANS} by={BY}>{(rows, empty) => <BaseTable data={rows()} columns={COLUMNS} emptyMessage={empty()} />}</SiftedTable>);
    const box = view.getByLabelText("Filter plans");
    fireEvent.input(box, { target: { value: "winter" } });
    expect(bodyOf(view.container)).toEqual(["Quiet winter"]);
    expect(view.getByText("1 of 3")).toBeTruthy();
    fireEvent.input(box, { target: { value: "zzz" } });
    expect(view.getByText("No plans match your filter.")).toBeTruthy();
  });
  it("has no sort menu without ways to sort", () => {
    const view = render(() => <SiftedTable what="plans" rows={PLANS} by={{ ...BY, sorts: [] }}>{(rows) => <BaseTable data={rows()} columns={COLUMNS} />}</SiftedTable>);
    expect(view.container.querySelector('button[aria-label="Sort plans by"]')).toBeNull();
    expect(bodyOf(view.container)[0]).toBe("Busy summer");
  });
  it("counts what is left in the label of an assembly tree, and sorts it by the menu's first way", () => {
    const view = render(() => {
      const sift = createSift({ rows: () => PLANS, by: () => BY });
      return <SiftedAssemblyTree what="plans" label="Plans" tools={sift.tools} rows={sift.rows().map((p) => ({ id: p.id, name: p.name, actions: {} }))} expanded={new Set()} onToggle={() => {}} />;
    });
    expect(bodyOf(view.container)[0]).toContain("Quiet winter");
    fireEvent.input(view.getByLabelText("Filter plans"), { target: { value: "winter" } });
    expect(view.getByText("Plans, 1 of 3")).toBeTruthy();
    expect(bodyOf(view.container)).toHaveLength(1);
  });
  it("puts the line before the table", () => {
    const view = render(() => <SiftFrame bar={<i>bar</i>}><b>table</b></SiftFrame>);
    expect(view.container.textContent).toBe("bartable");
  });
  it("opens a tree's root that the words found by something inside it, until a person closes it or the words go", () => {
    const view = render(() => <SiftedTreeTable what="plans" data={PLANS} by={BY} columns={COLUMNS} childrenOf={(p) => p.parts} getRowId={(p) => p.id} getRowLabel={(p) => p.name} expanded={new Set()} onToggle={() => { throw new Error("the page's own set is not touched"); }} />);
    const type = (value: string) => fireEvent.input(view.getByLabelText("Filter plans"), { target: { value } });
    type("hire");
    expect(bodyOf(view.container)).toEqual(["Busy summer", "Hire two people"]);
    fireEvent.click(view.container.querySelector("tbody button[aria-expanded]") as HTMLElement);
    expect(bodyOf(view.container)).toEqual(["Busy summer"]);
    type("");
    expect(bodyOf(view.container)).toHaveLength(3);
  });
});
