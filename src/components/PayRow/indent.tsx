// ============================================
// PayRow/indent — Composite (Depth 2)
// Tags: shows:list, data:list, role:container
// How far a two-line row's track starts before the scale. An indented row's card is narrower, so the
// rows around it draw that much more track: the same pay then stands at the same x at every depth.
// ============================================
import type { Accessor, Component } from "solid-js";
import { createContext, useContext } from "../../internal/solid-compat";
import type { ComponentProps } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { IndentStack, ListStack } from "./columns";

const INDENT = 14;
/** How many indents fit inside the rows here. */
const IndentsLeft = createContext<Accessor<number>>(() => 0);

/** The track before the scale, in px. */
export const useTrackLead = (): Accessor<number> => {
  const left = useContext(IndentsLeft);
  return () => Math.max(0, left()) * INDENT;
};

/** The rows. `levels`: how many indents the list can have, open or not, so opening a group moves no track. */
export const PayRowList: Component<ComponentProps<typeof ListStack> & { levels?: number }> = (p) => {
  const [own, rest] = splitProps(p, ["levels"]);
  return (
    <IndentsLeft value={() => own.levels ?? 0}>
      <ListStack {...rest} />
    </IndentsLeft>
  );
};

/** An open group's roles, or an open role's people: set in under their row. */
export const PayRowIndent: Component<ComponentProps<typeof IndentStack>> = (p) => {
  const left = useContext(IndentsLeft);
  return (
    <IndentsLeft value={() => left() - 1}>
      <IndentStack {...p} />
    </IndentsLeft>
  );
};
