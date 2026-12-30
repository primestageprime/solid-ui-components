import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { GroupAccordion } from "./GroupAccordion";
import type { GroupOpen } from "./groupOpen";

const sections = [
  { id: "questions", name: "Questions", count: 2 },
  { id: "consent", name: "Consent", count: 0 },
  { id: "late", name: "Late", count: 1 },
];

function mount() {
  const [state, setState] = createSignal<GroupOpen>({ selected: "questions", collapsed: false });
  const r = render(() => (
    <GroupAccordion sections={sections} state={state()} onChange={setState} label="Queue">
      {(s) => <p>{s.name} body</p>}
    </GroupAccordion>
  ));
  const header = (id: string) =>
    r.container.querySelector<HTMLButtonElement>(`[data-section-id="${id}"] .sui-accordion__header`)!;
  const expanded = () =>
    sections.map((s) => s.id).filter((id) => header(id).getAttribute("aria-expanded") === "true");
  const root = () => r.container.querySelector(".sui-accordion")!;
  return { state, header, expanded, root };
}

describe("GroupAccordion", () => {
  it("opens the selected group, pinned", () => {
    const m = mount();
    expect(m.expanded()).toEqual(["questions"]);
    expect(m.root().classList).toContain("sui-accordion--pinned");
  });
  it("opens the others when the selected group is collapsed, and restores on a second press", () => {
    const m = mount();
    fireEvent.click(m.header("questions"));
    expect(m.expanded()).toEqual(["late"]);
    expect(m.root().classList).toContain("sui-accordion--overview");
    fireEvent.click(m.header("questions"));
    expect(m.expanded()).toEqual(["questions"]);
  });
  it("selects the group whose header is pressed", () => {
    const m = mount();
    fireEvent.click(m.header("late"));
    expect(m.state()).toEqual({ selected: "late", collapsed: false });
    expect(m.expanded()).toEqual(["late"]);
  });
  it("ignores an empty group", () => {
    const m = mount();
    fireEvent.click(m.header("consent"));
    expect(m.expanded()).toEqual(["questions"]);
  });
});
