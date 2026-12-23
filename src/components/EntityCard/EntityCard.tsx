// ============================================
// EntityCard — the unified sidebar/list card (Composite, Depth 2, owns CSS)
// Tags: shows:card, shows:status, shows:text, shows:date, shows:progress, does:select, does:click, data:scalar, role:row
// ============================================
//
// A region-slot card: SUI owns the layout, grid, selection affordance, and the
// hover-remove control; the CLIENT fills each named region with its own content
// (a domain identifier, a status badge or indicator dots, a timing string, a
// progress bar…). This is the SUI/client boundary Peter described — "reference
// slots by region name; the client maps its local data into them." Because a
// region can hold arbitrary domain content, the card carries no typed value
// renderers of its own; it is pure layout.
//
// A fixed 3-column grid, so a 2-field card and a 6-field card read the same:
//
//   ┌─────────────────────────────────────────────┐
//   │ identifier                          status   │  top-left / top-right
//   │ detail                                       │  middle (optional)
//   │ timing          progress          counts     │  bottom: left / center / right
//   └─────────────────────────────────────────────┘
//
// Every region is optional except `identifier`; unused rows collapse. Selection
// uses the standard accent affordance (3px left border + accent wash) baked
// here so call sites never hand-roll it. `onRemove` adds a ✕ at the end of the
// top row, right of the status. It is faint until the card is hovered
// (internal/style/rowDelete.css).
import { type JSX, Show, createMemo } from "solid-js";
import { map } from "../../fn";
import type { DragSource, DropTarget } from "../../hooks/createDragTransfer";
import "./EntityCard.css";
import "../../internal/style/dropTarget.css";
import "../../internal/style/rowDelete.css";

export interface EntityCardProps {
  /** Top-left — name / asset / abbreviated range. Required. */
  identifier: JSX.Element | string;
  /** Top-right — status badge / indicator dots / colored label. Empty if absent. */
  status?: JSX.Element | string;
  /** Middle — optional detail line (e.g. asset). */
  detail?: JSX.Element | string;
  /** Bottom-left — timing (date or abbreviated range). */
  timing?: JSX.Element | string;
  /** Bottom-center — optional progress (bar / % / sparkline). */
  progress?: JSX.Element;
  /** Bottom-right — optional terse count. */
  counts?: JSX.Element | string;
  selected?: boolean;
  /** Fades the card while others are chosen and this one isn't. It stays
   *  readable, it still takes a click, and it keeps its size. */
  muted?: boolean;
  /** The page points at this card, such as from its name on a chart. It gets a
   *  stronger wash and full strength, also while `muted`, and keeps its size. */
  lit?: boolean;
  onClick?: () => void;
  /** Adds a remove control (✕), faint until the card is hovered. */
  onRemove?: () => void;
  /** Lets the card be picked up: `drag.source(item, item.name)`, with `drag`
   *  from `createDragTransfer`. Give the drop's action a button too. */
  drag?: DragSource;
  /** Lets the card take a drop: `drag.target({ takes, onDrop })`. While the
   *  pointer carries something it takes, the card gets a line around it and
   *  keeps its size. A card that refuses the load fades. */
  drop?: DropTarget;
  class?: string;
}

const ISO_DATE = /(\d{4}-\d{2}-\d{2})/;

/** The text, with each ISO date in one piece: a browser may break a line after
 *  a hyphen, and "2027-02-" at the end of a line doesn't read as a date. */
const wholeDates = (text: string): JSX.Element =>
  map(
    (part: string) =>
      ISO_DATE.test(part) ? (
        <span class="sui-entity-card__date">{part}</span>
      ) : (
        part
      ),
    text.split(ISO_DATE),
  );

export function EntityCard(props: EntityCardProps): JSX.Element {
  // Held once: `drop={drag.target(…)}` makes a new target on each read, and a
  // new target doesn't know that the pointer is over the old one.
  const drop = createMemo(() => props.drop);
  const timing = createMemo(() => {
    const given = props.timing;
    return typeof given === "string" ? wholeDates(given) : given;
  });
  const hasBottom = () =>
    props.timing !== undefined ||
    props.progress !== undefined ||
    props.counts !== undefined;
  return (
    // Conditionally interactive: `role`/`tabIndex`/`aria-pressed`/keydown are
    // wired together or not at all, so whenever `aria-pressed` is present the
    // element genuinely IS `role="button"` and Enter/Space activate it (see the
    // keyboard test). Biome evaluates each attribute independently and cannot
    // see that correlation, hence the two suppressions below.
    //
    // This deliberately stays a <div role="button"> rather than a real
    // <button>: the card hosts the `onRemove` ✕ button, and nesting a button
    // inside a button is invalid HTML that browsers reparent — which would
    // break the remove control outright.
    // biome-ignore lint/a11y/noStaticElementInteractions: see above — the click handler ships together with role="button", tabIndex and an Enter/Space keydown handler; the div is interactive exactly when the handlers exist.
    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: see above — `aria-pressed` is only ever emitted on the same condition that emits role="button", where it is a supported attribute.
    <div
      class={`sui-entity-card sui-delete-row${props.class ? ` ${props.class}` : ""}`}
      classList={{
        "sui-entity-card--selected": !!props.selected,
        "sui-entity-card--muted": !!props.muted,
        "sui-entity-card--lit": !!props.lit,
        "sui-entity-card--removable": !!props.onRemove,
      }}
      role={props.onClick ? "button" : undefined}
      tabIndex={props.onClick ? 0 : undefined}
      aria-pressed={props.onClick ? !!props.selected : undefined}
      draggable={props.drag ? true : undefined}
      onDragStart={(e) => props.drag?.onDragStart(e)}
      onDragEnd={(e) => props.drag?.onDragEnd(e)}
      data-drop={drop()?.state()}
      onDragOver={(e) => drop()?.onDragOver(e)}
      onDragLeave={(e) => drop()?.onDragLeave(e)}
      onDrop={(e) => drop()?.onDrop(e)}
      onClick={() => props.onClick?.()}
      onKeyDown={(e) => {
        // A button inside the card keeps its own keys.
        if (e.target !== e.currentTarget) return;
        if (props.onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          props.onClick();
        }
      }}
    >
      <div class="sui-entity-card__id">{props.identifier}</div>
      <Show when={props.status !== undefined && props.status !== ""}>
        <div class="sui-entity-card__status">{props.status}</div>
      </Show>
      <Show when={props.detail !== undefined && props.detail !== ""}>
        <div class="sui-entity-card__detail">{props.detail}</div>
      </Show>
      <Show when={hasBottom()}>
        <div class="sui-entity-card__bottom">
          <div class="sui-entity-card__timing">{timing()}</div>
          <div class="sui-entity-card__progress">{props.progress}</div>
          <div class="sui-entity-card__counts">{props.counts}</div>
        </div>
      </Show>
      <Show when={props.onRemove}>
        <button
          type="button"
          class="sui-entity-card__remove sui-delete-mark"
          title="Remove"
          aria-label="Remove"
          onClick={(e) => {
            e.stopPropagation();
            props.onRemove?.();
          }}
        >
          ✕
        </button>
      </Show>
    </div>
  );
}
