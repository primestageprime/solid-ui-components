// ============================================
// createDragTransfer — headless drag of one thing onto another.
//
// `createDnDReorder` moves an item inside its own list. This hook carries a
// `load` from any source to any target that takes it: a card onto a table row,
// or one row onto another. One transfer joins its sources and its targets, so
// a target knows what is in the air before the drop.
//
//   const drag = createDragTransfer<Part>();
//   <EntityCard drag={drag.source(part, part.name)} … />
//   <TreeTable rowDrop={(row) => drag.target({ takes, onDrop })} … />
//
// The load starts one task after `dragstart`. A change to the page during
// `dragstart` can end the native drag in Chrome, and it would also show in the
// picture that the browser drags.
//
// Native drag and drop needs a mouse. Give the same action a button, so that
// the keyboard and a touch screen can do it too.
// ============================================
import type { Accessor } from "solid-js";
import { createSignal, onCleanup } from "../internal/solid-compat";

/** What a drop target says while something is in the air.
 *  - `idle`: nothing is in the air.
 *  - `ready`: it takes the load.
 *  - `over`: it takes the load, and the pointer is over it.
 *  - `refuses`: it doesn't take the load. */
export type DropTargetState = "idle" | "ready" | "over" | "refuses";

/** The handlers of one thing that can be picked up. */
export interface DragSource {
  readonly onDragStart: (e: DragEvent) => void;
  readonly onDragEnd: (e: DragEvent) => void;
}

/** The handlers of one place that takes a drop, and its state. */
export interface DropTarget {
  readonly state: Accessor<DropTargetState>;
  readonly onDragOver: (e: DragEvent) => void;
  readonly onDragLeave: (e: DragEvent) => void;
  readonly onDrop: (e: DragEvent) => void;
}

export interface DropTargetOptions<L> {
  /** Whether this place takes the load. Reactive: read a signal inside it. */
  readonly takes: (load: L) => boolean;
  readonly onDrop: (load: L) => void;
}

export interface DragTransfer<L> {
  /** What is in the air, or `null`. */
  readonly load: Accessor<L | null>;
  /** A source for `load`. `text` is what a text field gets from the drop. */
  readonly source: (load: L, text: string) => DragSource;
  readonly target: (options: DropTargetOptions<L>) => DropTarget;
}

export function createDragTransfer<L>(): DragTransfer<L> {
  const [load, setLoad] = createSignal<L | null>(null);
  const [over, setOver] = createSignal<object | null>(null);
  let starting: ReturnType<typeof setTimeout> | undefined;

  const end = () => {
    clearTimeout(starting);
    setOver(null);
    setLoad(null);
  };
  onCleanup(() => clearTimeout(starting));

  return {
    load,
    source: (next, text) => ({
      onDragStart: (e) => {
        // A source inside another source: the inner one is picked up.
        e.stopPropagation();
        // Firefox starts no drag without data.
        e.dataTransfer?.setData("text/plain", text);
        starting = setTimeout(() => setLoad(() => next), 0);
      },
      onDragEnd: end,
    }),
    target: ({ takes, onDrop }) => {
      const me = {};
      const taken = (): L | null => {
        const now = load();
        return now !== null && takes(now) ? now : null;
      };
      return {
        state: () => {
          if (load() === null) return "idle";
          if (taken() === null) return "refuses";
          return over() === me ? "over" : "ready";
        },
        onDragOver: (e) => {
          if (taken() === null) return;
          e.preventDefault(); // the browser then allows the drop
          setOver(me);
        },
        onDragLeave: (e) => {
          const box = e.currentTarget;
          const inside = e.relatedTarget instanceof Node && box instanceof Node && box.contains(e.relatedTarget);
          if (!inside && over() === me) setOver(null);
        },
        onDrop: (e) => {
          const now = taken();
          if (now === null) return;
          e.preventDefault();
          // The drop can remove the source, and its `dragend` with it.
          end();
          onDrop(now);
        },
      };
    },
  };
}
