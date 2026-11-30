// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// PivotGrid — Atomic (Depth 1). Owns PivotGrid.css; composes no library components.
// Tags: shows:grid, shows:table, does:view, data:matrix, role:panel
import { createMemo, For, type JSX, Show } from "solid-js";
import "./PivotGrid.css";

/**
 * Per-cell treatment for {@link PivotGridProps.cellTone}. Generic states, not
 * calendar ones — the caller decides what each means in its domain:
 *
 * - `"muted"` — de-emphasised (a dimmed wash and muted text), e.g. a cell in
 *   the past, a closed period, a row that no longer counts.
 * - `"current"` — a cell that is "now" or "here" (one or several, e.g. a
 *   whole row): a thin accent ring. Not a selection; `isCellSelected` stays
 *   the selection marker (a thicker ring that wins when both apply).
 * - `"unavailable"` — not available for its row × column: a diagonal hatch,
 *   a dashed inset edge and small uppercase muted text.
 */
export type PivotGridCellTone = "muted" | "current" | "unavailable";

export interface PivotGridProps<
  RowKey extends string,
  ColKey extends string,
  Cell,
> {
  /** Row identities, top-to-bottom. Caller sorts. */
  rows: readonly RowKey[];
  /** Column identities, left-to-right. Caller sorts. */
  columns: readonly ColKey[];
  /** Display label for a row's sticky-left header cell. */
  rowLabel: (row: RowKey) => string | JSX.Element;
  /** Display label for a column's sticky-top header cell. */
  colLabel: (col: ColKey) => string | JSX.Element;
  /** Cell value lookup. Return `null` for "no data" (rendered via `emptyCell`). */
  cell: (row: RowKey, col: ColKey) => Cell | null;
  /**
   * Render the cell payload to JSX. Caller owns formatting.
   *
   * Accessibility: for ambiguous glyphs like `✓` or blank flag-matrix
   * cells, embed accessible text (e.g. `<span aria-label="enabled">✓</span>`)
   * — the grid passes the rendered JSX directly into the cell wrapper
   * and does not synthesize an aria-label.
   */
  renderCell: (cell: Cell, row: RowKey, col: ColKey) => JSX.Element;
  /**
   * Optional: navigate on click. If present, the cell wraps in an `<a>`.
   * Solid Router intercepts in-app `<a>` hrefs automatically. For
   * external URLs, return a string that includes `target` / `rel` via
   * the consumer's own wrapper component — the grid does not set them.
   */
  cellHref?: (
    row: RowKey,
    col: ColKey,
    cell: Cell | null,
  ) => string | undefined;
  /** Optional: imperative click handler. Ignored when `cellHref` returns a string. */
  onCellClick?: (row: RowKey, col: ColKey, cell: Cell | null) => void;
  /** Optional: continuous heat 0..1 → translucent background. Return `null` to skip. */
  getCellHeat?: (cell: Cell, row: RowKey, col: ColKey) => number | null;
  /**
   * Optional: mark a single cell as the current selection (e.g. the cell a
   * drill-down panel below the grid is showing detail for). Independent of
   * `getCellHeat` — heat encodes magnitude across every cell, selection
   * marks exactly one. Adds `sui-pivot-grid__cell--selected` to the `<td>`
   * and `aria-current="true"` to the cell's interactive wrapper (button or
   * link), so the marker survives whichever `renderCell` output is inside.
   */
  isCellSelected?: (row: RowKey, col: ColKey) => boolean;
  /**
   * Optional: a per-cell treatment (see {@link PivotGridCellTone}). Return
   * `undefined` for a plain cell. Called for empty (`null`) cells too, so an
   * empty cell can be muted or marked unavailable. Adds
   * `sui-pivot-grid__cell--<tone>` to the `<td>`, so the treatment fills the
   * whole cell (compact included) whichever wrapper — link, button or plain —
   * is inside. Composes with `getCellHeat` (the heat stays the background;
   * `muted` lays a translucent wash over it) and with `isCellSelected`.
   *
   * Accessibility: every tone has a non-colour cue (dimming, a ring, a
   * hatch + dashed edge + uppercase), but as with `renderCell` the grid
   * synthesizes no text — when the state matters to a screen-reader user,
   * say it in the rendered cell (e.g. `"Review · now"`, `"Out"`).
   */
  cellTone?: (
    row: RowKey,
    col: ColKey,
    cell: Cell | null,
  ) => PivotGridCellTone | undefined;
  /** Optional: shape the 0..1 heat value before alpha mapping. Default `Math.sqrt`. */
  heatRamp?: (v: number) => number;
  /** Optional: hue for heat ramp. Default `var(--sui-pivot-heat-rgb, 248, 113, 113)`. */
  heatRgb?: string;
  /** Corner cell (top-left) label. Default `""`. */
  cornerLabel?: string;
  /** Rendered in body cells where `cell()` returns `null`. Default `"—"`. */
  emptyCell?: JSX.Element;
  /** Optional title (native `title` attr) for a cell. */
  cellTitle?: (
    row: RowKey,
    col: ColKey,
    cell: Cell | null,
  ) => string | undefined;
  /** Tight rows (12px padding) vs default (16px). */
  compact?: boolean;
  class?: string;
}

const HEAT_ALPHA_MIN = 0.1;
const HEAT_ALPHA_MAX = 0.6;
const DEFAULT_HEAT_RGB_VAR = "var(--sui-pivot-heat-rgb, 248, 113, 113)";

const heatBackground = (rampedHeat: number, rgb: string): string => {
  const alpha = HEAT_ALPHA_MIN + rampedHeat * (HEAT_ALPHA_MAX - HEAT_ALPHA_MIN);
  return `rgba(${rgb}, ${alpha})`;
};

export function PivotGrid<RowKey extends string, ColKey extends string, Cell>(
  props: PivotGridProps<RowKey, ColKey, Cell>,
): JSX.Element {
  const heatRamp = (v: number): number => (props.heatRamp ?? Math.sqrt)(v);
  const heatRgb = (): string => props.heatRgb ?? DEFAULT_HEAT_RGB_VAR;

  const wrapperClass = (): string => {
    const parts = ["sui-pivot-grid"];
    if (props.compact) parts.push("sui-pivot-grid--compact");
    if (props.class) parts.push(props.class);
    return parts.join(" ");
  };

  return (
    <div class={wrapperClass()}>
      <table class="sui-pivot-grid__table">
        <thead>
          <tr>
            <th class="sui-pivot-grid__corner">{props.cornerLabel ?? ""}</th>
            <For each={props.columns}>
              {(col) => (
                <th class="sui-pivot-grid__col-header" scope="col">
                  {props.colLabel(col)}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows}>
            {(row) => (
              <tr>
                <th class="sui-pivot-grid__row-header" scope="row">
                  {props.rowLabel(row)}
                </th>
                <For each={props.columns}>
                  {(col) => {
                    // Memoized so `props.cell(row, col)` runs exactly once per
                    // cell render — heat math, href, title, and renderCell all
                    // see the same snapshot, and consumers can put logging or
                    // expensive lookups in `cell` without surprise multiplicity.
                    const cellValue = createMemo<Cell | null>(() =>
                      props.cell(row, col),
                    );
                    const href = (): string | undefined =>
                      props.cellHref?.(row, col, cellValue());
                    const title = (): string | undefined =>
                      props.cellTitle?.(row, col, cellValue());

                    const heat = (): number | null => {
                      const v = cellValue();
                      if (v === null) return null;
                      const raw = props.getCellHeat?.(v, row, col);
                      if (raw === null || raw === undefined) return null;
                      return heatRamp(raw);
                    };

                    const cellStyle = (): JSX.CSSProperties | undefined => {
                      const h = heat();
                      if (h === null) return undefined;
                      return {
                        "background-color": heatBackground(h, heatRgb()),
                      };
                    };

                    const renderInner = (): JSX.Element => {
                      const v = cellValue();
                      if (v === null) return props.emptyCell ?? "—";
                      return props.renderCell(v, row, col);
                    };

                    const selected = (): boolean =>
                      props.isCellSelected?.(row, col) ?? false;

                    const tone = (): PivotGridCellTone | undefined =>
                      props.cellTone?.(row, col, cellValue());

                    return (
                      <td
                        class="sui-pivot-grid__cell"
                        classList={{
                          "sui-pivot-grid__cell--selected": selected(),
                          "sui-pivot-grid__cell--muted": tone() === "muted",
                          "sui-pivot-grid__cell--current": tone() === "current",
                          "sui-pivot-grid__cell--unavailable":
                            tone() === "unavailable",
                        }}
                        style={cellStyle()}
                      >
                        <Show
                          when={href() !== undefined}
                          fallback={
                            <Show
                              when={props.onCellClick !== undefined}
                              fallback={renderInner()}
                            >
                              <button
                                type="button"
                                class="sui-pivot-grid__cell-button"
                                title={title()}
                                aria-current={selected() ? "true" : undefined}
                                onClick={() =>
                                  props.onCellClick?.(row, col, cellValue())
                                }
                              >
                                {renderInner()}
                              </button>
                            </Show>
                          }
                        >
                          <a
                            class="sui-pivot-grid__cell-link"
                            href={href()}
                            title={title()}
                            aria-current={selected() ? "true" : undefined}
                          >
                            {renderInner()}
                          </a>
                        </Show>
                      </td>
                    );
                  }}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
