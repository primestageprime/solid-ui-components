import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { ListItem } from "../../src/components/List";
import { List } from "../../src/components/List/List";

const SYSTEMS = ["Dashboard", "System Diagnostics", "Navigation", "Settings"];

export const ListShowcase: Component = () => {
  const [system, setSystem] = createSignal(SYSTEMS[1]);
  const rows = () => (
    <For each={SYSTEMS}>
      {(name) => (
        <ListItem
          interactive
          selected={system() === name}
          onClick={() => setSystem(name)}
        >
          {name}
        </ListItem>
      )}
    </For>
  );
  return (
    <div class="component-section">
      <h2>List + ListItem — Primitive (Depth 0)</h2>
      <p class="text-meta">
        Owns CSS (HUD.css), no component imports. Status/menu list with
        dividers.
      </p>
      <div class="depth2-layout">
        <div class="depth2-composed">
          <h3>Composed — Status List</h3>
          <List variant="status" dividers>
            <ListItem status="active" secondary="Nominal">
              Primary Systems
            </ListItem>
            <ListItem status="success" secondary="100%">
              Shield Generator
            </ListItem>
            <ListItem status="warning" secondary="72%">
              Fuel Reserves
            </ListItem>
            <ListItem status="error" secondary="Offline">
              Communications
            </ListItem>
          </List>

          <h3 class="showcase-heading-gap">Composed — Menu List</h3>
          <List variant="menu">
            {rows()}
          </List>

          <h3 class="showcase-heading-gap">Composed — Selectable rows</h3>
          <List dividers>{rows()}</List>

          <h3 class="showcase-heading-gap">Composed — Compact</h3>
          <List compact dividers>
            <ListItem>Item one</ListItem>
            <ListItem>Item two</ListItem>
            <ListItem>Item three</ListItem>
          </List>
        </div>
        <div class="depth2-atoms">
          <h3>Props — List</h3>
          <div class="depth2-atom-group">
            <div class="depth2-atom-group__label">Variant</div>
            <div class="depth2-atom">
              <div class="depth2-atom__label">
                default / numbered / status / menu
              </div>
            </div>
          </div>
          <h3>Props — Item</h3>
          <div class="depth2-atom-group">
            <div class="depth2-atom-group__label">Status</div>
            <div class="depth2-atom">
              <div class="depth2-atom__label">
                active / inactive / warning / error / success
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
