// ============================================
// StackedChartFrame — Composite (Depth 2)
// Tags: shows:chart, shows:header, does:toggle, data:time-series, role:panel
// Owns zero CSS files and zero inline style={} (composes curried Primitives).
//
// ONE card holding two charts on one time axis:
//
//   ┌────────────────────────────────────── [actions][⤢] ┐
//   │ Title                                              │
//   │  upper body (children)                       3/5   │
//   ├────────────────────────────────────────────────────┤  1px rule
//   │ Lower title                          [lower actions]│
//   │  lower body                                  2/5   │
//   └────────────────────────────────────────────────────┘
//
// The card fills its parent's height (`height: "fill"`, the default) or
// takes px. The two bodies are `min-height: 0` flex children weighted by
// `weights` (default 3:2), so a chart inside measures the space it is given.
// The upper body keeps 10px of bottom padding so the y-axis labels at the
// bottom of the upper chart never touch the rule.
//
// Both titles are 14px / 600 — the sub-header-era page's title size. ChartFrame's
// own title is 18px and stays so; this frame sets its own through a curried
// Text. Without `lower` it is a single fill chart card.
//
// Reuses ChartFrame's header pieces: FullscreenBox (the toggle keeps the
// charts mounted), ButtonGroup + IconOnlyButton + Icon, and the ChartTitleRow /
// ClusterRow header rows.
// ============================================
import {
  type Component,
  type JSX,
  Show,
  createMemo,
  createSignal,
  mergeProps,
} from "solid-js";
import { Dynamic } from "solid-js/web";
import { IconOnlyButton } from "../Button";
import { ButtonGroup } from "../ButtonGroup";
import { createDivider } from "../Divider";
import { FillFullscreenBox, FullscreenBox } from "../FullscreenBox";
import { createIcon } from "../Icon";
import {
  ChartTitleRow,
  ClusterRow,
  GrowFillBox,
  createStack,
  createBox,
} from "../Layout";
import { createSurface } from "../Surface";
import { TextTitle } from "../Text";

/** The upper and lower body shares of the card's height. */
export type StackedWeights = readonly [number, number];
/** Upper : lower, 3 : 2. */
export const DEFAULT_STACKED_WEIGHTS: StackedWeights = [3, 2];

export interface StackedLower {
  title: JSX.Element;
  body: JSX.Element;
  /** Icon buttons at the right of the lower title row. */
  actions?: JSX.Element;
}

export interface StackedChartFrameProps {
  /** The upper chart's title. */
  title: JSX.Element;
  /** Icon buttons in the upper header, before the fullscreen button. */
  actions?: JSX.Element;
  /** The upper chart. */
  children: JSX.Element;
  /** The second chart, under a rule. Omit it for a single chart card. */
  lower?: StackedLower;
  /** Flex weights of the upper and lower bodies. Default `[3, 2]`. */
  weights?: StackedWeights;
  /** px, or `"fill"` to take a parent of definite height. Default `"fill"`. */
  height?: number | "fill";
}

/** Both titles: ChartFrame's own title type, 18px weight 600, so every chart
 *  card title is one size (owner, 2026-12-09: "the font size should be the
 *  same in the chart titles across the application"). */
const StackedTitle = TextTitle;

const ButtonIcon = createIcon({ variant: "outline", size: "sm" });

/** A rule between the two charts: the subtle border token, 1px. */
const Rule = createDivider({ spacing: "sm" });

/** The card: a rounded surface whose children stack in a column. */
const cardFor = (height: NonNullable<StackedChartFrameProps["height"]>) =>
  createSurface({
    padding: "sm",
    radius: "md",
    direction: "column",
    gap: "xs",
    style: {
      height: height === "fill" ? "100%" : `${height}px`,
      "min-height": "0",
    },
  });

/** A chart body: a weighted flex child that may shrink below its content. */
const bodyFor = (weight: number, bottomGap: boolean) =>
  createStack({
    style: {
      "flex-grow": `${weight}`,
      "flex-shrink": "1",
      "flex-basis": "0%",
      "min-height": "0",
      ...(bottomGap ? { "padding-bottom": "var(--sui-space-2-5)" } : {}),
    },
  });

/** A title row that keeps its own height. */
const HeaderRow = createBox({ style: { flex: "0 0 auto" } });

const StackedChartFrameBase: Component<StackedChartFrameProps> = (rawProps) => {
  const props = mergeProps(
    { weights: DEFAULT_STACKED_WEIGHTS, height: "fill" as const },
    rawProps,
  );
  // The styled parts follow their props. Each one is built from primitive
  // memos, so a new `lower` element (fresh data) does not remount the charts:
  // only a change in height, a weight, or whether `lower` exists does.
  const height = createMemo(() => props.height);
  const hasLower = createMemo(() => props.lower !== undefined);
  const upperWeight = createMemo(() => (hasLower() ? props.weights[0] : 1));
  const lowerWeight = createMemo(() => props.weights[1]);
  const Card = createMemo(() => cardFor(height()));
  const Box = createMemo(() =>
    height() === "fill" ? FillFullscreenBox : FullscreenBox,
  );
  const UpperBody = createMemo(() => bodyFor(upperWeight(), hasLower()));
  const LowerBody = createMemo(() => bodyFor(lowerWeight(), false));
  const [fullscreen, setFullscreen] = createSignal(false);
  const name = () => (fullscreen() ? "Exit full screen" : "Full screen");

  return (
    <Dynamic
      component={Box()}
      fullscreen={fullscreen()}
      onFullscreenChange={setFullscreen}
      renderCorner={() => null}
    >
      <Dynamic component={Card()} data-stacked-chart-frame="">
        <HeaderRow>
          <ChartTitleRow>
            <StackedTitle data-stacked-title="upper">
              {props.title}
            </StackedTitle>
            <ClusterRow>
              {props.actions}
              <ButtonGroup>
                <IconOnlyButton
                  onClick={() => setFullscreen(!fullscreen())}
                  aria-label={name()}
                  title={name()}
                >
                  <ButtonIcon
                    name={fullscreen() ? "fullscreen-exit" : "fullscreen"}
                  />
                </IconOnlyButton>
              </ButtonGroup>
            </ClusterRow>
          </ChartTitleRow>
        </HeaderRow>
        <Dynamic component={UpperBody()} data-stacked-body="upper">
          <GrowFillBox>{props.children}</GrowFillBox>
        </Dynamic>
        <Show when={props.lower}>
          {(lower) => (
            <>
              <Rule data-stacked-rule="" />
              <HeaderRow>
                <ChartTitleRow>
                  <StackedTitle data-stacked-title="lower">
                    {lower().title}
                  </StackedTitle>
                  <Show when={lower().actions}>
                    <ClusterRow>{lower().actions}</ClusterRow>
                  </Show>
                </ChartTitleRow>
              </HeaderRow>
              <Dynamic component={LowerBody()} data-stacked-body="lower">
                <GrowFillBox>{lower().body}</GrowFillBox>
              </Dynamic>
            </>
          )}
        </Show>
      </Dynamic>
    </Dynamic>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type StackedChartFrameOverrides = Pick<StackedChartFrameProps, never>;

/** Props that remain available to consumers of a curried variant. */
export type StackedChartFrameDataProps = Omit<
  StackedChartFrameProps,
  keyof StackedChartFrameOverrides
>;

export function createStackedChartFrame(
  defaults: Partial<StackedChartFrameOverrides>,
): Component<StackedChartFrameDataProps> {
  return (props) => <StackedChartFrameBase {...mergeProps(defaults, props)} />;
}
