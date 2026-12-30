// EachById, liveById — draw a list by the `id` of its items, not by the item
// objects.
//
// A page that computes its list gives new objects each time. `<For>` then takes
// every item for a new one and draws it again, and the element with the
// keyboard is gone. Here an item with the same id keeps what was drawn for it,
// and the drawing reads the newest item through an accessor:
//
//   <EachById each={props.cards}>
//     {(card) => <Card name={card().name} />}
//   </EachById>
//
// Ids must be unique in the list. `liveById` is the same for data. Call it in a
// component's body, not in its JSX: JSX would call it again for each new list.
import { type Accessor, createMemo, mapArray } from "solid-js";
import type { JSX } from "@solidjs/web";
import { map } from "../fn";

export function liveById<T, R>(
  items: Accessor<readonly T[]>,
  idOf: (item: T) => string,
  draw: (item: Accessor<T>) => R,
): Accessor<R[]> {
  const byId = createMemo(
    () => new Map(map((item: T): [string, T] => [idOf(item), item], items())),
  );
  const ids = createMemo(() => map(idOf, items()));
  return createMemo(
    mapArray(ids, (id) => {
      // An item that has just left the list keeps its last value, for the
      // reads that run before it is taken off the page.
      const item = createMemo(
        (last: T): T => byId().get(id) ?? last,
        byId().get(id) as T,
      );
      return draw(item);
    }),
  );
}

export function EachById<T extends { readonly id: string }>(props: {
  each: readonly T[];
  children: (item: Accessor<T>) => JSX.Element;
}): JSX.Element {
  const drawn = liveById(
    () => props.each,
    (item) => item.id,
    (item) => props.children(item),
  );
  return <>{drawn()}</>;
}
