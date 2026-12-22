// ============================================
// createRowFold — a bar that becomes a menu when its row has no room for it.
//
// The DOM wiring for `fold.ts` (the decision) and `room.ts` (the measuring):
// what to watch, and when to decide again. The caller draws both forms and
// says how wide its bar is.
//
// It decides again when the row or a sibling resizes, when the row's children
// change, and once web fonts are ready. The caller calls `decide` when its
// own options change.
// ============================================
import { type Accessor, createSignal, onCleanup, onMount } from "solid-js";
import { isServer } from "solid-js/web";
import { map } from "../../fn";
import { observeSize } from "../dom/observeSize";
import { type FoldingForm, foldingForm } from "./fold";
import { measureRowRoom, rowSiblings } from "./room";

export interface RowFoldOptions {
  /** The control's own box: a direct child of the row. It can change with the form. */
  box: () => HTMLElement | undefined;
  /** The bar's natural width now, px; 0 when it is not known. */
  barWidth: (form: FoldingForm) => number;
  /** Runs once web fonts are ready. Default: decide again. */
  onFonts?: () => void;
}

export interface RowFold {
  form: Accessor<FoldingForm>;
  setForm: (form: FoldingForm) => void;
  decide: () => void;
}

export function createRowFold(options: RowFoldOptions): RowFold {
  const [form, setForm] = createSignal<FoldingForm>("bar");

  const decide = () => {
    const box = options.box();
    if (!box) return;
    const next = foldingForm({
      barWidth: options.barWidth(form()),
      room: measureRowRoom(box),
    });
    if (next !== null) setForm(next);
  };

  onMount(() => {
    const row = options.box()?.parentElement;
    if (isServer || !row) return;
    // The first read is synchronous: a ref-time read is 0, and the
    // observer's first delivery comes a frame late.
    decide();
    document.fonts?.ready.then(options.onFonts ?? decide);

    // A sibling that comes or goes changes what to watch.
    let unwatch: Array<() => void> = [];
    const stop = () => {
      for (const undo of unwatch) undo();
    };
    const watch = () => {
      stop();
      const box = options.box();
      unwatch = map(
        (el: Element) => observeSize(el, decide),
        [row, ...(box ? rowSiblings(box) : [])],
      );
    };
    watch();
    const children = new MutationObserver(() => {
      watch();
      decide();
    });
    children.observe(row, { childList: true });
    onCleanup(() => {
      children.disconnect();
      stop();
    });
  });

  return { form, setForm, decide };
}
