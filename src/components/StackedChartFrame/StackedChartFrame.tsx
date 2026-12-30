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
// Both titles are ChartFrame's own title, ChartTitle (18px / 600, one line), so
// every chart card title is one size (owner, 2026-12-09). Without `lower` it
// is a single fill chart card.
//
// Reuses ChartFrame's header pieces: FullscreenBox (the toggle keeps the
// charts mounted), ButtonGroup + TooltipIconButton, and the ChartTitleRow /
// ClusterRow header rows.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, Show, createMemo } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { type JSX, Dynamic } from "@solidjs/web";
import { ButtonGroup } from "../ButtonGroup";
import { createDivider } from "../Divider";
import { FillFullscreenBox, FullscreenBox } from "../FullscreenBox";
import {
  ChartTitleRow,
  ClusterRow,
  GrowFillBox,
  createStack,
  createBox,
} from "../Layout";
import { IconOnlyButton } from "../Button";
import { HeightReveal } from "../HeightReveal";
import { createIcon } from "../Icon";
import { createSurface } from "../Surface";
import { TooltipIconButton } from "../TooltipIconButton";
import {
  type ChartYAxisControl,
  ChartYAxisButton,
} from "../ChartFrame/yAxisButton";
import { ChartTitle } from "../ChartFrame/ChartTitle";
import {
  CONTENT_SIZED,
  type ChartCollapse,
  CollapseButton,
  createContentSized,
} from "../ChartFrame/collapse";
import {
  DangerBody,
  EmphasisBody,
  MutedBody,
  SuccessBody,
} from "../Text";

/** The upper and lower body shares of the card's height. */
export type StackedWeights = readonly [number, number];
/** Upper : lower, 3 : 2. */
export const DEFAULT_STACKED_WEIGHTS: StackedWeights = [3, 2];

export interface StackedLower {
  title: JSX.Element;
  body: JSX.Element;
  /**
   * `"share"` (default) gives the body its weight, for a chart. `"content"`
   * gives it only the height it needs, for a row of cards, and the upper chart
   * takes the rest. Past 2/5 of the card it scrolls. Ignored with `split`.
   */
  height?: "share" | "content";
  /** Icon buttons at the right of the lower title row. */
  actions?: JSX.Element;
  /** The lower chart's key, on its own line under the title row. */
  legend?: JSX.Element;
  /** The lower chart's y-axis control, after its actions (as `yAxis`). */
  yAxis?: ChartYAxisControl;
  /** The lower chart's hover readout, before its actions (as `readout`). */
  readout?: StackedReadout;
}

/**
 * A chart's readout in its title row: the day the pointer is on, the value
 * there, and its change against a reference. Words only (the caller formats);
 * the tone of `change` says which way it goes.
 */
export interface StackedReadout {
  readonly date: string;
  readonly value: string;
  readonly change?: { readonly text: string; readonly tone: "up" | "down" };
}

/** Two cards in place of one: each card's scope colour (omitted = the surface's own): its
 *  border, and in a theme that tints a scope (`--sui-panel-scope-share`) a share of its fill. */
export interface StackedSplit {
  readonly upperBorder?: string;
  readonly lowerBorder?: string;
}

export interface StackedChartFrameProps {
  /** The upper chart's title. */
  title: JSX.Element;
  /** Icon buttons in the upper header, before the fullscreen button. */
  actions?: JSX.Element;
  /**
   * The upper chart's y-axis control: SUI's mode split button (as ChartFrame's
   * `yAxisMode`), after `actions`. The caller holds the axis state
   * (`createYAxisStrategy`) and draws the lock dialog (`YAxisLockDialog`).
   */
  yAxis?: ChartYAxisControl;
  /** The upper chart's hover readout, at the start of the header's right-hand cluster. */
  readout?: StackedReadout;
  /**
   * The upper chart's key, on its own line under the title row (the title,
   * readout and buttons keep line 1). Omit it when the chart names its lines
   * itself, e.g. labels in a right gutter.
   */
  legend?: JSX.Element;
  /** The upper chart. */
  children: JSX.Element;
  /** The second chart, under a rule. Omit it for a single chart card. */
  lower?: StackedLower;
  /** Flex weights of the upper and lower bodies. Default `[3, 2]`. */
  weights?: StackedWeights;
  /** px, or `"fill"` to take a parent of definite height. Default `"fill"`. */
  height?: number | "fill";
  /**
   * Draw the two charts as TWO CARDS, the layout's gap (`--sui-space-2`)
   * between them, in place of one card with a rule. The charts keep one
   * frame: one fullscreen, one column, one set of weights, so a plot lock
   * across them still holds. Each border is the card's own colour, e.g. a
   * neutral upper card over a lower card in the open tab's colour. Ignored
   * without `lower`.
   */
  split?: StackedSplit;
  /**
   * With `split`: each card carries its own full-screen and minimize buttons
   * in place of the one full-screen button for the pair. Full screen shows
   * one card alone; a minimized card keeps only its header and the other
   * card takes the room. Ignored without `split`.
   */
  panelControls?: boolean;
  /**
   * The collapse chevron after the fullscreen button. A collapsed card keeps
   * only its header, and is as tall as that: the parent gives back the space.
   * Full screen opens it. Ignored with `lower`.
   */
  collapse?: ChartCollapse;
}

/** One of the two cards. */
export type StackedPanel = "upper" | "lower";

/** A rule between the two charts: the subtle border token, 1px. */
const Rule = createDivider({ spacing: "sm" });

/** The card: a rounded surface whose children stack in a column. */
const cardFor = (height: NonNullable<StackedChartFrameProps["height"]>) =>
  createSurface({
    padding: "sm",
    panel: true,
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

/** A lower body as tall as its content, until it scrolls. */
const ContentBody = createStack({
  style: {
    flex: "0 0 auto",
    "max-height": "40%",
    "overflow-y": "auto",
    // Keeps a card clear of the frame's round corner.
    "padding-bottom": "var(--sui-space-2-5)",
  },
});

/** SPLIT: a column of two cards with the layout's gap, and one card of the pair. */
const splitColumnFor = (
  height: NonNullable<StackedChartFrameProps["height"]>,
) =>
  createStack({
    gap: "sm",
    style: {
      height: height === "fill" ? "100%" : `${height}px`,
      "min-height": "0",
    },
  });
const splitCardFor = (weight: number, minimized = false) =>
  createSurface({
    padding: "sm",
    panel: true,
    direction: "column",
    gap: "xs",
    style: minimized
      ? { flex: "0 0 auto", "min-height": "0" }
      : {
          "flex-grow": `${weight}`,
          "flex-shrink": "1",
          "flex-basis": "0%",
          "min-height": "0",
        },
  });

/** A header button's icon. */
const ButtonIcon = createIcon({ variant: "outline", size: "sm" });

/** A split card's body: it fills what its header leaves. */
const SplitBody = createStack({
  style: {
    "flex-grow": "1",
    "flex-shrink": "1",
    "flex-basis": "0%",
    "min-height": "0",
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
  const upperShare = createMemo(() => props.weights[0]);
  const upperWeight = createMemo(() => (hasLower() ? upperShare() : 1));
  const lowerWeight = createMemo(() => props.weights[1]);
  const Card = createMemo(() => cardFor(height()));
  const Box = createMemo(() =>
    height() === "fill" ? FillFullscreenBox : FullscreenBox,
  );
  const UpperBody = createMemo(() => bodyFor(upperWeight(), hasLower()));
  const LowerBody = createMemo(() => bodyFor(lowerWeight(), false));
  const [fullscreen, setFullscreen] = createSignal(false);
  const name = () => (fullscreen() ? "Exit full screen" : "Full screen");
  const split = createMemo(() => hasLower() && props.split !== undefined);
  const SplitColumn = createMemo(() => splitColumnFor(height()));
  const upperBorder = createMemo(() => props.split?.upperBorder);
  const lowerBorder = createMemo(() => props.split?.lowerBorder);
  const UpperCard = createMemo(() => splitCardFor(upperShare()));
  const LowerCard = createMemo(() => splitCardFor(lowerWeight()));

  // COLLAPSE: full screen wins, so a full-screen card always shows its chart.
  const collapsible = createMemo(
    () => !hasLower() && props.collapse !== undefined,
  );
  const collapsed = createMemo(
    () => collapsible() && !fullscreen() && props.collapse?.collapsed === true,
  );
  const contentSized = createContentSized(collapsed, () => height() === "fill");
  const sized = () => (contentSized() ? CONTENT_SIZED : undefined);
  const toggleCollapsed = (): void => {
    const next = !collapsed();
    setFullscreen(false);
    props.collapse?.onChange(next);
  };
  const setCardFullscreen = (next: boolean): void => {
    if (next && collapsed()) props.collapse?.onChange(false);
    setFullscreen(next);
  };

  // PANEL CONTROLS: which card is full screen, and which are minimized.
  const panels = createMemo(() => split() && props.panelControls === true);
  const [full, setFull] = createSignal<StackedPanel | null>(null);
  const [minimized, setMinimized] = createSignal<ReadonlySet<StackedPanel>>(
    new Set(),
  );
  const isMin = (p: StackedPanel) => minimized().has(p);
  const toggleMin = (p: StackedPanel): void => {
    const next = new Set(minimized());
    if (next.has(p)) next.delete(p);
    else next.add(p);
    setMinimized(next);
  };
  const boxFullscreen = () => (panels() ? full() !== null : fullscreen());
  const onBoxFullscreen = (next: boolean): void => {
    if (panels()) {
      if (!next) setFull(null);
    } else setCardFullscreen(next);
  };
  const upperMin = createMemo(() => isMin("upper"));
  const lowerMin = createMemo(() => isMin("lower"));
  const UpperPanelCard = createMemo(() =>
    splitCardFor(upperShare(), upperMin() && full() === null),
  );
  const LowerPanelCard = createMemo(() =>
    splitCardFor(lowerWeight(), lowerMin() && full() === null),
  );
  const panelButtons = (p: StackedPanel): JSX.Element => {
    const isFull = () => full() === p;
    const fullName = () => (isFull() ? "Exit full screen" : "Full screen");
    const minName = () => (isMin(p) ? "Restore chart" : "Minimize chart");
    return (
      <ButtonGroup>
        <IconOnlyButton
          onClick={() => setFull(isFull() ? null : p)}
          aria-label={attrValue(fullName())}
          title={fullName()}
          data-stacked-panel-full={attrValue(p)}
        >
          <ButtonIcon name={isFull() ? "fullscreen-exit" : "fullscreen"} />
        </IconOnlyButton>
        <Show when={!isFull()}>
          <IconOnlyButton
            onClick={() => toggleMin(p)}
            aria-expanded={attrValue(!isMin(p))}
            aria-label={attrValue(minName())}
            title={minName()}
            data-stacked-panel-min={attrValue(p)}
          >
            <ButtonIcon name="chevron-up" flipped={isMin(p)} />
          </IconOnlyButton>
        </Show>
      </ButtonGroup>
    );
  };
  /** A card's body is drawn unless the card is minimized (and not full screen). */
  const bodyShown = (p: StackedPanel) => full() === p || !isMin(p);

  /** The readout's words: day, value, then the change in its direction's tone. */
  const readoutOf = (r: () => StackedReadout | undefined): JSX.Element => (
    <Show when={r()}>
      {(x) => (
        <ClusterRow data-stacked-readout="">
          <MutedBody>{x().date}</MutedBody>
          <EmphasisBody>{x().value}</EmphasisBody>
          <Show when={x().change}>
            {(c) => (
              <Show
                when={c().tone === "down"}
                fallback={<SuccessBody>{c().text}</SuccessBody>}
              >
                <DangerBody>{c().text}</DangerBody>
              </Show>
            )}
          </Show>
        </ClusterRow>
      )}
    </Show>
  );
  const axisButton = (a: () => ChartYAxisControl | undefined): JSX.Element => (
    <Show when={a()}>
      {(x) => (
        <ChartYAxisButton
          mode={x().mode}
          onModeChange={x().onModeChange}
          onPress={x().onPress}
        />
      )}
    </Show>
  );

  const upperHeader = (): JSX.Element => (
    <HeaderRow>
      <ChartTitleRow>
        <ChartTitle data-stacked-title="upper">{props.title}</ChartTitle>
        <ClusterRow>
          {readoutOf(() => props.readout)}
          {props.actions}
          {axisButton(() => props.yAxis)}
          <Show
            when={panels()}
            fallback={
              <ButtonGroup>
                <TooltipIconButton
                  icon={fullscreen() ? "fullscreen-exit" : "fullscreen"}
                  label={name()}
                  onClick={() => setCardFullscreen(!fullscreen())}
                />
                <Show when={collapsible()}>
                  <CollapseButton
                    collapsed={collapsed()}
                    onPress={toggleCollapsed}
                  />
                </Show>
              </ButtonGroup>
            }
          >
            {panelButtons("upper")}
          </Show>
        </ClusterRow>
      </ChartTitleRow>
      {props.legend}
    </HeaderRow>
  );
  /* Every part takes the ACCESSOR and reads it inside JSX. A non-keyed Show
     calls its child once, untracked: a value read there would keep the first
     `lower` for good, so a new tab's chart would never replace the old one. */
  const lowerHeader = (lower: () => StackedLower): JSX.Element => (
    <HeaderRow>
      <ChartTitleRow>
        <ChartTitle data-stacked-title="lower">{lower().title}</ChartTitle>
        <Show
          when={
            lower().actions !== undefined ||
            lower().yAxis !== undefined ||
            lower().readout !== undefined ||
            panels()
          }
        >
          <ClusterRow>
            {readoutOf(() => lower().readout)}
            {lower().actions}
            {axisButton(() => lower().yAxis)}
            <Show when={panels()}>{panelButtons("lower")}</Show>
          </ClusterRow>
        </Show>
      </ChartTitleRow>
      {lower().legend}
    </HeaderRow>
  );
  const upperBody = (): JSX.Element => (
    <Dynamic component={UpperBody()} data-stacked-body="upper">
      <GrowFillBox>{props.children}</GrowFillBox>
    </Dynamic>
  );
  /* The two cards. Each body is a plain column filling its card: the card
     carries the weight. */
  const splitCards = (lower: () => StackedLower): JSX.Element => (
    <Dynamic
      component={SplitColumn()}
      data-stacked-chart-frame=""
      data-stacked-split=""
    >
      <Dynamic
        component={UpperCard()}
        scope={upperBorder()}
        data-stacked-card="upper"
      >
        {upperHeader()}
        <SplitBody data-stacked-body="upper">
          <GrowFillBox>{props.children}</GrowFillBox>
        </SplitBody>
      </Dynamic>
      <Dynamic
        component={LowerCard()}
        scope={lowerBorder()}
        data-stacked-card="lower"
      >
        {lowerHeader(lower)}
        <SplitBody data-stacked-body="lower">
          <GrowFillBox>{lower().body}</GrowFillBox>
        </SplitBody>
      </Dynamic>
    </Dynamic>
  );

  /* PANEL CONTROLS: the two cards, each with its own buttons. A card hidden by
     the other's full screen, or a minimized card's body, is not rendered. */
  const splitPanels = (lower: () => StackedLower): JSX.Element => (
    <Dynamic
      component={SplitColumn()}
      data-stacked-chart-frame=""
      data-stacked-split=""
    >
      <Show when={full() !== "lower"}>
        <Dynamic
          component={UpperPanelCard()}
          scope={upperBorder()}
          data-stacked-card="upper"
          data-stacked-minimized={
            attrValue(upperMin() && full() === null ? "" : undefined)
          }
        >
          {upperHeader()}
          <Show when={bodyShown("upper")}>
            <SplitBody data-stacked-body="upper">
              <GrowFillBox>{props.children}</GrowFillBox>
            </SplitBody>
          </Show>
        </Dynamic>
      </Show>
      <Show when={full() !== "upper"}>
        <Dynamic
          component={LowerPanelCard()}
          scope={lowerBorder()}
          data-stacked-card="lower"
          data-stacked-minimized={
            attrValue(lowerMin() && full() === null ? "" : undefined)
          }
        >
          {lowerHeader(lower)}
          <Show when={bodyShown("lower")}>
            <SplitBody data-stacked-body="lower">
              <GrowFillBox>{lower().body}</GrowFillBox>
            </SplitBody>
          </Show>
        </Dynamic>
      </Show>
    </Dynamic>
  );

  return (
    <Dynamic
      component={Box()}
      fullscreen={boxFullscreen()}
      onFullscreenChange={onBoxFullscreen}
      style={sized()}
      renderCorner={() => null}
    >
      <Show
        when={split() ? props.lower : undefined}
        fallback={
          <Dynamic
            component={Card()}
            style={sized()}
            data-stacked-chart-frame=""
          >
            {upperHeader()}
            <Show when={collapsible()} fallback={upperBody()}>
              <HeightReveal when={!collapsed()}>{upperBody()}</HeightReveal>
            </Show>
            <Show when={props.lower}>
              {(lower) => (
                <>
                  <Rule data-stacked-rule="" />
                  {lowerHeader(lower)}
                  <Show
                    when={lower().height === "content"}
                    fallback={
                      <Dynamic
                        component={LowerBody()}
                        data-stacked-body="lower"
                      >
                        <GrowFillBox>{lower().body}</GrowFillBox>
                      </Dynamic>
                    }
                  >
                    <ContentBody data-stacked-body="lower">
                      {lower().body}
                    </ContentBody>
                  </Show>
                </>
              )}
            </Show>
          </Dynamic>
        }
      >
        {(lower) => (
          <Show when={panels()} fallback={splitCards(lower)}>
            {splitPanels(lower)}
          </Show>
        )}
      </Show>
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
