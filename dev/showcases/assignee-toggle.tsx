// AssigneeToggle: one person on one piece of work, off, asked or accepted.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { type AssigneeState, AssigneeToggle, SectionTitle, TightClusterRow } from "../../src";

export const AssigneeToggleShowcase: Component = () => {
  const [state, setState] = createSignal<AssigneeState>("off");
  const still = () => {};
  return (
    <div class="component-section">
      <div class="example-group">
        <SectionTitle>AssigneeToggle</SectionTitle>
        <TightClusterRow>
          <AssigneeToggle name="Peter" state={state()} onChange={setState} />
        </TightClusterRow>
      </div>
      <div class="example-group">
        <SectionTitle>States: off, asked, accepted, disabled</SectionTitle>
        <TightClusterRow>
          <AssigneeToggle name="Sara" state="off" onChange={still} />
          <AssigneeToggle name="Adlai" state="asked" onChange={still} />
          <AssigneeToggle name="Peter" state="accepted" onChange={still} />
          <AssigneeToggle name="Sara" state="accepted" onChange={still} disabled />
        </TightClusterRow>
      </div>
    </div>
  );
};
