// ============================================
// EntryRow — Composite (Depth 2)
// Tags: shows:text, shows:badge, does:view, does:click, data:scalar, role:row
// Composes Badge, Button, Layout and Text. Zero CSS.
//
// One entry of a list that opens in a pane: what kind it is, its name, and at
// the end a mark or a figure. Under it come its lines and a summary. The list
// draws the selection (GroupedBucketQueue), so the row has no border.
//
// An EntryLine with `onOpen` opens something of its own: its click and its
// keys stop there, so the row under it does not open as well.
//
// For a name with a progress bar use RowCard. For a card use EntityCard.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { Badge, type BadgeProps } from "../DataList";
import { TextButton } from "../Button";
import { TightClusterRow, createBox, createStack } from "../Layout";
import { TextSublabel, createText } from "../Text";

const ONE_LINE = {
  overflow: "hidden",
  "text-overflow": "ellipsis",
  "white-space": "nowrap",
} as const;

const EntryStack = createStack({
  gap: "xs",
  style: { width: "100%", "min-width": "0" },
});
const NameText = createText({
  variant: "label",
  style: { flex: "1", "min-width": "0", ...ONE_LINE },
});
const LineText = createText({ variant: "sublabel", style: ONE_LINE });
const LineBox = createBox({ style: { "min-width": "0" } });

export interface EntryRowProps {
  /** What kind of entry it is. */
  kind?: { readonly label: string; readonly variant?: BadgeProps["variant"] };
  name: string;
  /** At the end of the first line: a badge or a figure. */
  end?: JSX.Element;
  /** EntryLines, under the name. */
  children?: JSX.Element;
  /** One line about the entry, cut with an ellipsis. */
  summary?: string;
  /** What the entry asks for. It keeps all its words. */
  ask?: string;
}

export const EntryRow: Component<EntryRowProps> = (props) => (
  <EntryStack>
    <TightClusterRow>
      <Show when={props.kind}>
        {(kind) => <Badge variant={kind().variant}>{kind().label}</Badge>}
      </Show>
      <NameText title={props.name}>{props.name}</NameText>
      {props.end}
    </TightClusterRow>
    {props.children}
    <Show when={props.summary}>
      <LineText>{props.summary}</LineText>
    </Show>
    <Show when={props.ask}>
      <TextSublabel>{props.ask}</TextSublabel>
    </Show>
  </EntryStack>
);

export interface EntryLineProps
  extends Omit<
    JSX.ButtonHTMLAttributes<HTMLButtonElement>,
    "class" | "style" | "children" | "onClick"
  > {
  label: string;
  /** Makes the line a button of its own. */
  onOpen?: () => void;
}

/** One line under the name. With `onOpen` it is a button of its own. */
export const EntryLine: Component<EntryLineProps> = (props) => {
  const [local, others] = splitProps(props, ["label", "onOpen"]);
  // Native listeners. A delegated `onClick` runs at the document, too late to
  // stop the event before the list's own listener.
  const own = (box: HTMLElement) => {
    box.addEventListener("click", (e) => {
      e.stopPropagation();
      local.onOpen?.();
    });
    box.addEventListener("keydown", (e) => e.stopPropagation());
  };
  return (
    <Show when={local.onOpen} fallback={<LineText>{local.label}</LineText>}>
      <LineBox ref={ownedRef(own)}>
        <TextButton {...others}>{local.label}</TextButton>
      </LineBox>
    </Show>
  );
};
