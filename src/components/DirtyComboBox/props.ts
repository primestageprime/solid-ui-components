// DirtyComboBox's prop interfaces: the words (labels) and the props.
import type { DirtyComboItem, DirtyComboView } from "./dirtyComboModel";

/** The words the control speaks. Presentational: a curry states them once
 *  (`createDirtyComboBox({ labels })`), never a call site. */
export interface DirtyComboBoxLabels {
  /** The fixed left-hand pill, e.g. "Baseline". */
  reference: string;
  /** The word between the pill and the combo, e.g. "vs". */
  versus: string;
  /** The save button's accessible name and tooltip. */
  save: string;
  /** The spinner's accessible name while a slow save is out. Default "Saving…". */
  saving?: string;
  /** The reset button's accessible name and tooltip. */
  reset: string;
  /** The title size's visible reset text, e.g. "Reset". Default `reset`. */
  resetButton?: string;
  /** The title size's badge while the draft is unsaved. Default
   *  "Unsaved changes". */
  unsaved?: string;
  /** A row trash's accessible name and tooltip, from the row's label. */
  deleteItem: (label: string) => string;
  /** The "new" half of the [ reset | new ] split's accessible name and
   *  tooltip. Read only when `onCreate` is given. */
  create?: string;
  /** The caret's accessible name and tooltip once the name is a rename
   *  target (with `onRename`), so the caret alone opens the menu. */
  choose?: string;
  /** Names the "compare against nothing" row, which then leads the menu
   *  (`DIRTY_COMBO_NONE_ID`). Absent: no such row. */
  none?: string;
}

export interface DirtyComboBoxProps {
  /** The words. See `DirtyComboBoxLabels`. */
  labels: DirtyComboBoxLabels;
  items: DirtyComboItem[];
  selectedId: string;
  /** From `dirtyComboModel` — the control draws only what this says. */
  view: DirtyComboView;
  onSelect: (id: string) => void;
  /**
   * Commit the draft. May return a promise (a save that round-trips): while
   * it is pending the control ignores further saves, and past
   * `DIRTY_COMBO_SAVE_SPINNER_DELAY_MS` the ✓ becomes a spinner ("Saving…").
   * Resolve → the usual dirty→pristine collapse follows from `view`; reject →
   * the ✓ comes back and the draft stays dirty.
   */
  // `unknown`, not `void | Promise<void>`: a `() => void` prop accepts any
  // return (`() => list.push(x)`), and narrowing it would break such callers.
  onSave: () => unknown;
  onReset: () => void;
  /** Delete a row. Never called for the selected row. */
  onDelete: (id: string) => void;
  /** Create an item and select it (`dirtyComboCreate`). Given, the reset
   *  becomes a split [ ↺ reset | + new ] that always stands — reset disabled
   *  while pristine — and "new" opens the name field on the new item. */
  onCreate?: () => void;
  /** Rename the selected item (`dirtyComboRename`). Given, clicking the name
   *  turns it into a text field: Enter or blur saves, Esc cancels. */
  onRename?: (name: string) => void;
  /** Leave out the `[reference] versus` lead, so the picker stands alone (a
   *  row that already says what the picker is for, e.g. "Payroll for"). The
   *  `reference` and `versus` labels are then not drawn. Default false. */
  hideReference?: boolean;
  /** Hug the visible control: hold NO invisible room for the dirty state's
   *  ✓ ↺ +, and size the name to the SHOWN label, not the longest one. What
   *  sits after the combo then touches it, and moves when the selection or
   *  the dirty state changes. Default false: the room is held, and nothing
   *  beside the control ever moves. */
  hug?: boolean;
  /** `title`: the selected name reads as the page title — plain text,
   *  26px, weight 800. The frame and the accent tint show only on hover
   *  (`TitleDropdown`, subtle). The rename field takes the same type, and
   *  the swatch is a 12px dot. ✓ ↺ + stand beside the title as separate
   *  28px buttons (`SmallPrimaryButton`, `SmallButton`), not in the frame.
   *  `hug` has no effect at this size: the md reset/create slot is not drawn.
   *  Default `md`. */
  size?: "md" | "title";
}
