// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ThreePanelLayout — Atomic (Depth 1)
// Tags: shows:panel, does:layout, does:scroll, data:scalar, role:shell, role:page
// Owns CSS (ThreePanelLayout.css), no component imports.
// Top-bar + three-column (left / center / right) layout scaffold
// for alarm-lab / analysis-style pages.
// ============================================
import { type Component, type JSX, Show, mergeProps } from "solid-js";
import "./ThreePanelLayout.css";

export interface ThreePanelLayoutProps {
  /** Optional top bar rendered above the three-column content region. */
  topBar?: JSX.Element;
  /** Optional left panel (narrow). Hidden when omitted — center expands. */
  leftPanel?: JSX.Element;
  /** Required center panel — the primary work area. */
  centerPanel: JSX.Element;
  /** Optional right panel (narrow). Hidden when omitted — center expands. */
  rightPanel?: JSX.Element;
  /**
   * Explicit CSS height for the outer container. Defaults to `"100%"`.
   * Pass any valid CSS length (e.g. `"100vh"`, `"calc(100vh - 64px)"`,
   * `"calc(100vh - var(--app-header-height, 64px))"`) to fit a particular
   * viewport / app-chrome arrangement. Upstream cannot know the app's
   * header height, so it stays fully decoupled.
   */
  height?: string;
  /**
   * Backwards-compatible convenience alias for `height="100%"`. Kept so
   * existing downstream call sites (`<ThreePanelLayout fullHeight>`) migrate
   * without an API rewrite. If both `height` and `fullHeight` are supplied,
   * `height` wins.
   */
  fullHeight?: boolean;
  /**
   * Width of the left panel column. Ignored when `leftPanel` is absent.
   * Defaults to `"220px"`.
   */
  leftPanelWidth?: string;
  /**
   * Width of the right panel column. Ignored when `rightPanel` is absent.
   * Defaults to `"240px"`.
   */
  rightPanelWidth?: string;
  /**
   * Max-height applied to the left/right asides when the layout collapses to
   * a single stacked column (≤900px). Defaults to `"200px"`, which caps each
   * aside and lets it scroll internally — preserving the original behavior.
   * Pass `"none"` (or any CSS length) to opt out of the cap so a stacked aside
   * sizes to its full content height (no clip, no internal scroll). Wired into
   * the stacked media query via the `--sui-three-panel-aside-max` custom
   * property on the root element.
   */
  asideMaxHeight?: string;
  /**
   * Drop the right panel's inner padding, so its content (a table's row
   * lines, say) runs from the panel's border to the layout's edge. The
   * content then sets its own inset. Defaults to `false`.
   */
  rightPanelFlush?: boolean;
  /**
   * The left panel is a shut `CollapsiblePanel`: its column shrinks to the
   * panel's strip (`--sui-collapsed-strip`) and drops its padding, so the
   * centre takes the width back. Open/shut is state, not geometry, so this is
   * a data prop on every variant. Defaults to `false`.
   */
  leftCollapsed?: boolean;
  /** As `leftCollapsed`, for the right panel. */
  rightCollapsed?: boolean;
  /**
   * The open right panel is a DRAWER: it floats over the centre pane at its
   * own width, with a shadow, and the centre keeps its width. Its column stays
   * at the shut strip's width either way. For a medium window, where a side
   * pane beside the centre would squeeze it. State of the window, not a
   * design constant, so a data prop. Defaults to `false`.
   */
  rightOverlay?: boolean;
  /**
   * Drop the layout's own background (`--sui-bg-primary`), so what lies
   * behind it shows through: a translucent panel and the page texture, with
   * no solid block inside the frame. A data prop, so a page opts in. Content
   * that sticks over scrolling content then sets its own background.
   * Defaults to `false`.
   */
  transparent?: boolean;
  /** Optional class appended to the root `.sui-three-panel` element. */
  class?: string;
}

const DEFAULT_LEFT_WIDTH = "220px";
const DEFAULT_RIGHT_WIDTH = "240px";
const DEFAULT_ASIDE_MAX_HEIGHT = "200px";
/** A shut `CollapsiblePanel`'s strip. The one width lives in global.css. */
const COLLAPSED_WIDTH = "var(--sui-collapsed-strip, 24px)";

const resolveHeight = (
  height: string | undefined,
  fullHeight: boolean | undefined,
): string => {
  if (height) return height;
  if (fullHeight) return "100%";
  return "100%";
};

const resolveGridColumns = (
  leftPanel: JSX.Element | undefined,
  rightPanel: JSX.Element | undefined,
  leftWidth: string,
  rightWidth: string,
): string => {
  const left = leftPanel ? leftWidth : "0";
  const right = rightPanel ? rightWidth : "0";
  return `${left} 1fr ${right}`;
};

/**
 * @deprecated Internal primitive. Do not import at call sites: use a named
 * curried variant (`StandardThreePanel`, `ListDetailThreePanel`,
 * `InspectorThreePanel`, `SplitThreePanel`, `FluidListDetailThreePanel`), or
 * `createThreePanelLayout` for an
 * app-level variant. Widths and heights are design decisions baked into a
 * variant, never call-site props. Phase 2 of the add/deprecate/delete
 * migration; the root export is removed in phase 3.
 */
export const ThreePanelLayout: Component<ThreePanelLayoutProps> = (props) => {
  const rootStyle = (): JSX.CSSProperties => ({
    height: resolveHeight(props.height, props.fullHeight),
    "--sui-three-panel-grid-columns": resolveGridColumns(
      props.leftPanel,
      props.rightPanel,
      props.leftCollapsed ? COLLAPSED_WIDTH : (props.leftPanelWidth ?? DEFAULT_LEFT_WIDTH),
      props.rightCollapsed || props.rightOverlay ? COLLAPSED_WIDTH : (props.rightPanelWidth ?? DEFAULT_RIGHT_WIDTH),
    ),
    "--sui-three-panel-overlay-width": props.rightPanelWidth ?? DEFAULT_RIGHT_WIDTH,
    "--sui-three-panel-aside-max":
      props.asideMaxHeight ?? DEFAULT_ASIDE_MAX_HEIGHT,
  });

  const rootClass = (): string => {
    const classes = ["sui-three-panel"];
    if (props.transparent) classes.push("sui-three-panel--transparent");
    if (props.class) classes.push(props.class);
    return classes.join(" ");
  };

  const rightClass = (): string => {
    const classes = ["sui-three-panel__right"];
    if (props.rightPanelFlush || props.rightCollapsed) classes.push("sui-three-panel__right--flush");
    if (props.rightOverlay && !props.rightCollapsed) classes.push("sui-three-panel__right--overlay");
    return classes.join(" ");
  };

  return (
    <div class={rootClass()} style={rootStyle()}>
      <Show when={props.topBar}>
        <div class="sui-three-panel__top-bar">{props.topBar}</div>
      </Show>
      <div class="sui-three-panel__content">
        <Show when={props.leftPanel}>
          <div class={props.leftCollapsed ? "sui-three-panel__left sui-three-panel__left--flush" : "sui-three-panel__left"}>
            {props.leftPanel}
          </div>
        </Show>
        <div class="sui-three-panel__center">{props.centerPanel}</div>
        <Show when={props.rightPanel}>
          <div class={rightClass()}>
            {props.rightPanel}
          </div>
        </Show>
      </div>
    </div>
  );
};

/** Presentational knobs — locked at variant-definition time (the currying
 *  rule: panel widths/heights are DESIGN decisions, remembered in a curried
 *  variant, never repeated at call sites). */
export type ThreePanelLayoutOverrides = Pick<
  ThreePanelLayoutProps,
  "height" | "fullHeight" | "leftPanelWidth" | "rightPanelWidth" | "asideMaxHeight" | "rightPanelFlush"
>;

/** Props that remain for consumers of a curried variant: the panels. */
export type ThreePanelLayoutDataProps = Omit<
  ThreePanelLayoutProps,
  keyof ThreePanelLayoutOverrides
>;

/** Curry a ThreePanelLayout with its geometry baked (e.g. an app's
 *  `TriageLayout = createThreePanelLayout({ leftPanelWidth: "380px" })`). */
export function createThreePanelLayout(
  defaults: Partial<Omit<ThreePanelLayoutProps, "children">>,
): Component<ThreePanelLayoutDataProps> {
  return (props) => <ThreePanelLayout {...mergeProps(defaults, props)} />;
}
