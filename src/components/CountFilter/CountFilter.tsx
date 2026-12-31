// ============================================
// CountFilter — Composed (Depth 2)
// Tags: shows:list, shows:count, shows:icon, does:filter, does:select, data:list, role:rail
// Pick one of a few named groups, each with an icon and a count: a column in a
// side rail, and a row of pills that scrolls sideways when it is given more
// width than a rail (over 240px of its own). One is always selected; "All" is
// an ordinary item. Owns CountFilter.css: the two forms of one list are the
// component, and no Layout piece turns a column into a scrolling row.
//
// Not BucketQueue: that shows the grouped rows themselves. Not ListItem: no
// count. Not SegmentedControl: no counts, no icons, no scrolling.
//
// NO curried variant — every prop is data or a callback.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { Icon, type IconName } from "../Icon";
import "./CountFilter.css";

export interface CountFilterItem {
  readonly key: string;
  readonly label: string;
  readonly count: number;
  readonly icon?: IconName;
}

export interface CountFilterProps {
  /** Accessible name of the group. */
  label: string;
  items: readonly CountFilterItem[];
  /** The selected item's key. */
  value: string;
  onChange: (key: string) => void;
}

export const CountFilter: Component<CountFilterProps> = (props) => (
  <fieldset class="sui-count-filter" aria-label={attrValue(props.label)}>
    <ul>
      <For each={props.items}>
        {(item) => (
          <li>
            <button
              type="button"
              aria-pressed={attrValue(item.key === props.value)}
              aria-label={`${item.label}, ${item.count}`}
              onClick={() => props.onChange(item.key)}
            >
              <Show when={item.icon}>
                {(name) => <Icon name={name()} size="sm" aria-hidden="true" />}
              </Show>
              <span class="sui-count-filter__label">{item.label}</span>
              <span class="sui-count-filter__count">{item.count}</span>
            </button>
          </li>
        )}
      </For>
    </ul>
  </fieldset>
);
