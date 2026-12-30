import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { TightClusterRow } from "../../src/components/Layout";
import { NavLink } from "../../src/components/Navigation";

const PAGES = ["Dashboard", "Reports", "Alerts", "Settings"];

export const NavItemShowcase: Component = () => {
  const [page, setPage] = createSignal(PAGES[0]);
  return (
    <div class="component-section">
      <h2>NavLink — Primitive (Depth 0)</h2>
      <p class="text-meta">
        Owns CSS (NavLink.css), no component imports. Anchor link with active
        state, color variants, badge.
      </p>

      <div class="example-group">
        <h3>Select one — no link changes size</h3>
        <TightClusterRow>
          <For each={PAGES}>
            {(name) => (
              <NavLink
                href="#"
                active={page() === name}
                color={name === "Alerts" ? "warning" : undefined}
                onClick={(e: MouseEvent) => {
                  e.preventDefault();
                  setPage(name);
                }}
              >
                {name}
              </NavLink>
            )}
          </For>
        </TightClusterRow>
      </div>

      <div class="example-group">
        <h3>Inactive</h3>
        <NavLink href="#">Reports</NavLink>
      </div>

      <div class="example-group">
        <h3>Active</h3>
        <NavLink href="#" active>
          Dashboard
        </NavLink>
      </div>

      <div class="example-group">
        <h3>With Badge</h3>
        <NavLink href="#" color="warning" badge={3}>
          Alerts
        </NavLink>
      </div>
    </div>
  );
};
