// ============================================
// ShareBarList — Composite (Depth 2)
// Tags: shows:list, shows:bar, shows:money, does:view, does:expand, does:collapse, data:list, data:tree, role:section
// Composes Stack, Row and Box variants, the stacked progress bar,
// NumberWithUnits, DisclosureButton and Text. Zero CSS.
//
// What a total is made of: a title with the total, then a bar for each part with
// its name, its figure and its share. A bar is drawn against the LARGEST part,
// so the parts compare; the share in words is of the total.
//
// A part can hold parts of its own, to any depth: its row then opens on a click
// and shows them under it, on the same scale and with shares of the same total.
// The list keeps which rows are open, by the names on the way to them, so new
// figures for the same parts leave them open. A name that is too long for its
// column takes another line.
//
// Curried by ink: `StrongShareBarList` for the side that matters more (money
// in), `QuietShareBarList` for the other (money out). `ShareBarColumns` puts
// them side by side, and one under the other on a narrow page.
//
// Not `BreakdownRow`: that is one total as a row that opens.
// ============================================
import {
  type Accessor,
  type Component,
  For,
  type JSX,
  Show,
  createMemo,
  createSignal,
  mergeProps,
} from "solid-js";
import { filter, map, some } from "../../fn";
import { corner } from "../../internal/style/corner";
import { DisclosureButton, ReservedDisclosureButton } from "../Button";
import { NumberWithUnits } from "../DataDisplay";
import { Icon } from "../Icon";
import {
  ClusterRow,
  GrowBox,
  TightStack,
  createBox,
  createRow,
  createStack,
} from "../Layout";
import { createStackedProgressBar } from "../Progress";
import { TextLabel, TextSublabel, createText } from "../Text";

const Bar = createStackedProgressBar({
  background: "transparent",
  style: { height: "12px", "border-radius": corner(4) },
});
const ListStack = createStack({
  gap: "sm",
  style: { flex: "1 1 320px", "min-width": "0" },
});
const FigureBox = createBox({
  shrink: false,
  style: { width: "120px", "text-align": "right" },
});
const TotalText = createText({
  variant: "label",
  color: "var(--sui-text-muted)",
});
/** The set-in of a row, for each level above it. */
const INDENT = 16;
/** The name's column. The set-in is inside its width, so the bars of every level start at one x. */
const NameSlot = createRow({ align: "center", gap: "xs" });
const nameSlotStyle = (tree: boolean, depth: number): JSX.CSSProperties => ({
  width: tree ? "190px" : "150px",
  "flex-shrink": "0",
  "box-sizing": "border-box",
  "padding-left": `${depth * INDENT}px`,
});
/** The button keeps its width beside a name of two lines. */
const OpenerSlot = createBox({ shrink: false });
const NameText = createText({
  variant: "body",
  style: { "min-width": "0", "overflow-wrap": "anywhere" },
});
const OPENS: JSX.CSSProperties = { cursor: "pointer" };

export interface SharePart {
  readonly label: string;
  /** Its size, in any one unit. The bar's length comes from it. */
  readonly size: number;
  /** The figure, formatted ("$12.4k"). */
  readonly value: string;
  /** Its share of the total, formatted ("33%"). */
  readonly share: string;
  /** What it is made of, largest first. With some, its row opens. */
  readonly parts?: readonly SharePart[];
}

const opens = (part: SharePart): boolean => (part.parts?.length ?? 0) > 0;
const pathOf = (above: string, part: SharePart): string =>
  JSON.stringify([above, part.label]);
const toggled = (
  open: ReadonlySet<string>,
  path: string,
): ReadonlySet<string> =>
  new Set(
    open.has(path) ? filter((p) => p !== path, [...open]) : [...open, path],
  );

/** What every level of one list shares. */
interface ShareScale {
  readonly largest: Accessor<number>;
  readonly ink: Accessor<string>;
  /** Some row opens, so every name leaves room for the button. */
  readonly tree: Accessor<boolean>;
  readonly isOpen: (path: string) => boolean;
  readonly toggle: (path: string) => void;
}

const Opener: Component<{ part: SharePart; open: boolean }> = (props) => (
  <Show
    when={opens(props.part)}
    fallback={
      <ReservedDisclosureButton tabindex={-1}>
        <Icon name="chevron-right" size="xs" />
      </ReservedDisclosureButton>
    }
  >
    <DisclosureButton
      aria-expanded={props.open}
      aria-label={`${props.open ? "Close" : "Open"} ${props.part.label}`}
    >
      <Icon name={props.open ? "chevron-down" : "chevron-right"} size="xs" />
    </DisclosureButton>
  </Show>
);

const ShareRow: Component<{
  part: SharePart;
  above: string;
  depth: number;
  scale: ShareScale;
}> = (props) => {
  const path = () => pathOf(props.above, props.part);
  const isOpen = () => opens(props.part) && props.scale.isOpen(path());
  // The button is inside the row, so its click arrives here too.
  const onClick = () => {
    if (opens(props.part)) props.scale.toggle(path());
  };
  return (
    <>
      <ClusterRow
        onClick={onClick}
        style={opens(props.part) ? OPENS : undefined}
      >
        <NameSlot style={nameSlotStyle(props.scale.tree(), props.depth)}>
          <Show when={props.scale.tree()}>
            <OpenerSlot>
              <Opener part={props.part} open={isOpen()} />
            </OpenerSlot>
          </Show>
          <NameText>{props.part.label}</NameText>
        </NameSlot>
        <GrowBox aria-hidden="true">
          <Bar
            segments={[
              {
                percentage: (props.part.size / props.scale.largest()) * 100,
                color: props.scale.ink(),
              },
            ]}
          />
        </GrowBox>
        <FigureBox>
          <NumberWithUnits value={props.part.value} units={props.part.share} />
        </FigureBox>
      </ClusterRow>
      <Show when={isOpen()}>
        <For each={props.part.parts}>
          {(part) => (
            <ShareRow
              part={part}
              above={path()}
              depth={props.depth + 1}
              scale={props.scale}
            />
          )}
        </For>
      </Show>
    </>
  );
};

export interface ShareBarListProps {
  title: string;
  /** The total, formatted, muted after the title ("$41.2k /mo"). */
  total: string;
  /** Largest first. With none, the list says "None". */
  parts: readonly SharePart[];
  /** The bars' paint. */
  ink?: string;
}

export const ShareBarList: Component<ShareBarListProps> = (props) => {
  const parts = createMemo(() => props.parts);
  const [open, setOpen] = createSignal<ReadonlySet<string>>(new Set<string>());
  const scale: ShareScale = {
    largest: createMemo(() =>
      Math.max(1, ...map((p: SharePart) => p.size, [...parts()])),
    ),
    ink: () => props.ink ?? "var(--sui-text-primary)",
    tree: createMemo(() => some(opens, parts())),
    isOpen: (path) => open().has(path),
    toggle: (path) => setOpen((was) => toggled(was, path)),
  };
  return (
    <ListStack>
      <TextLabel>
        {props.title} <TotalText>{props.total}</TotalText>
      </TextLabel>
      <TightStack>
        <For each={parts()} fallback={<TextSublabel>None</TextSublabel>}>
          {(part) => <ShareRow part={part} above="" depth={0} scale={scale} />}
        </For>
      </TightStack>
    </ListStack>
  );
};

export type ShareBarListOverrides = Pick<ShareBarListProps, "ink">;
export type ShareBarListDataProps = Omit<
  ShareBarListProps,
  keyof ShareBarListOverrides
>;

/** Bakes the bars' paint in. */
export function createShareBarList(
  defaults: ShareBarListOverrides,
): Component<ShareBarListDataProps> {
  return (props) => <ShareBarList {...mergeProps(defaults, props)} />;
}

const ColumnsRow = createRow({
  align: "start",
  wrap: true,
  style: { gap: "20px 32px" },
});

/** Two or more lists side by side, and one under the other on a narrow page. */
export const ShareBarColumns: Component<{ children: JSX.Element }> = (
  props,
) => <ColumnsRow>{props.children}</ColumnsRow>;
