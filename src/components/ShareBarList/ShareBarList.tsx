// ============================================
// ShareBarList — Composite (Depth 2)
// Tags: shows:list, shows:bar, shows:money, does:view, data:list, role:section
// Composes Stack, Row and Box variants, the stacked progress bar,
// NumberWithUnits and Text. Zero CSS.
//
// What a total is made of: a title with the total, then a bar for each part with
// its name, its figure and its share. A bar is drawn against the LARGEST part,
// so the parts compare; the share in words is of the total.
//
// Curried by ink: `StrongShareBarList` for the side that matters more (money
// in), `QuietShareBarList` for the other (money out). `ShareBarColumns` puts
// them side by side, and one under the other on a narrow page.
//
// Not `BreakdownRow`: that is one total as a row that opens.
// ============================================
import { type Component, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import { map } from "../../fn";
import { corner } from "../../internal/style/corner";
import { NumberWithUnits } from "../DataDisplay";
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
const NameText = createText({
  variant: "body",
  style: {
    width: "150px",
    "flex-shrink": "0",
    overflow: "hidden",
    "text-overflow": "ellipsis",
    "white-space": "nowrap",
  },
});

export interface SharePart {
  readonly label: string;
  /** Its size, in any one unit. The bar's length comes from it. */
  readonly size: number;
  /** The figure, formatted ("$12.4k"). */
  readonly value: string;
  /** Its share of the total, formatted ("33%"). */
  readonly share: string;
}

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
  const largest = () =>
    Math.max(1, ...map((p: SharePart) => p.size, [...props.parts]));
  return (
    <ListStack>
      <TextLabel>
        {props.title} <TotalText>{props.total}</TotalText>
      </TextLabel>
      <TightStack>
        <For each={props.parts} fallback={<TextSublabel>None</TextSublabel>}>
          {(part) => (
            <ClusterRow>
              <NameText title={part.label}>{part.label}</NameText>
              <GrowBox aria-hidden="true">
                <Bar
                  segments={[
                    {
                      percentage: (part.size / largest()) * 100,
                      color: props.ink ?? "var(--sui-text-primary)",
                    },
                  ]}
                />
              </GrowBox>
              <FigureBox>
                <NumberWithUnits value={part.value} units={part.share} />
              </FigureBox>
            </ClusterRow>
          )}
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
