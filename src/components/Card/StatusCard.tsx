// ============================================
// StatusCard — Depth 2
// Tags: shows:card, shows:status, shows:text, shows:progress, does:click, does:view, data:scalar, role:row
// Owns CSS (StatusCard.css).
// Composes Surface (card chrome — border/background/flex column) + Text
// (labels) + Button (more / popover-close affordances). Only the dense,
// off-scale layout/typography that the primitives don't supply lives in
// StatusCard.css.
// A 3-row status card:
//   Row 1: name (ellipsised, hover-full title) + status badge (slot)
//   Row 2: 2-3 lines of wrapped detail, lighter/smaller, line-clamped with a
//          "more" affordance that opens a popover with the full text; then
//          an optional drawing (`children`) and the actions
//   Row 3: a left / center / right meta strip — e.g. claimed-by / progress /
//          estimate (each a slot)
// Slots are JSX so consumers wire their own badge, assignee chips, progress,
// and estimate/actual element. Curried export `createStatusCard` follows the
// curried-only convention.
// ============================================
import { trackedEffect, splitProps, mergeProps, classText } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { observeSize } from "../../internal/dom/observeSize";
import { Surface } from "../Surface/Surface";
import {
  BaselineSpreadRow,
  ClipFillColumn,
  ClipFillBox,
  TagRow,
  ClusterRow,
  GrowWrapRow,
  GrowCenterRow,
  TightNoShrinkClusterRow,
} from "../Layout/variants";
import { Text } from "../Text/Text";
import { Button } from "../Button/Button";
import "./StatusCard.css";

export interface StatusCardProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Row 1, left — short name (tends to be < 10 words). Ellipsised; the full
   *  text is available on hover via the title attribute. */
  name: string;
  /** Row 1, right — status, generally a badge element. */
  status?: JSX.Element;
  /** Row 2 — longer detail. Clamped to ~3 lines; "more" opens a popover with
   *  the full text. Omit to hide row 2. */
  description?: string;
  /** Row 3, left — e.g. claimed-by / assignee chips. */
  claimedBy?: JSX.Element;
  /** Row 3, center — e.g. a progress indicator. */
  progress?: JSX.Element;
  /** Row 3, right — e.g. estimated (todo/doing) or actual (done). */
  estimate?: JSX.Element;
  /** A drawing under the description, above the actions: a small gauge, a
   *  slot strip, a before / after pair. Full card width, content height. A
   *  click on it selects the card, as a click on the description does. */
  children?: JSX.Element;
  /** Detail-area actions — buttons etc. rendered at the bottom of the detail
   *  area (row 2), below the description and above the meta row. Clicks are
   *  isolated from the whole-card onSelect. */
  actions?: JSX.Element;
  /** Selected / active styling. */
  active?: boolean;
  /** Whole-card click. */
  onSelect?: () => void;
  /** Max lines for the description clamp (default 3). */
  descriptionLines?: number;
}

export const StatusCard: Component<StatusCardProps> = (props) => {
  const merged = mergeProps({ descriptionLines: 3 }, props);
  const [local, others] = splitProps(merged, [
    "name",
    "status",
    "description",
    "claimedBy",
    "progress",
    "estimate",
    "actions",
    "active",
    "onSelect",
    "descriptionLines",
    "class",
    "children",
    "style",
  ]);
  const [moreOpen, setMoreOpen] = createSignal(false);
  // "more" is only offered when the description is actually clipped — i.e. the
  // text overflows the fixed-height detail area. Measured live (the area grows
  // to fill the card, so its height isn't known until laid out).
  const [overflowing, setOverflowing] = createSignal(false);
  let descRef: HTMLSpanElement | undefined;
  const measure = () => {
    const el = descRef;
    if (!el) return;
    setOverflowing(el.scrollHeight - el.clientHeight > 1);
  };
  trackedEffect(() => {
    // re-measure when the text changes
    local.description;
    queueMicrotask(measure);
  });
  const attachRef = (el: HTMLSpanElement) => {
    descRef = el;
    queueMicrotask(measure);
    // Partly self-guarding already — `overflowing` is a boolean, so Solid's
    // signal equality check swallows the (common) re-measure that lands on the
    // same value and no render happens. But when it genuinely FLIPS, the "more"
    // affordance appears/disappears and resizes this very element from inside
    // the observer's dispatch — the same loop shape as ScrubChart, just rarer
    // because a boolean saturates. `measure` also forces a synchronous layout
    // read (scrollHeight/clientHeight) mid-dispatch. observeSize fixes both:
    // no-op box changes never reach `measure`, and real ones run next frame.
    onCleanup(observeSize(el, () => measure()));
  };

  const classes = () => {
    const cl = ["sui-status-card"];
    if (local.active) cl.push("sui-status-card--active");
    if (local.onSelect) cl.push("sui-status-card--clickable");
    if (local.class) cl.push(classText(local.class));
    return cl.join(" ");
  };

  // Padding (8px 10px, asymmetric) and radius (md = 6px) sit off Surface's
  // padding/radius scale (sm=8/md=16, sm=4/md=8), so they're supplied inline
  // at the composition site (and beat Surface's padding-none/radius-none
  // class rules regardless of stylesheet order). Consumer `style` still wins
  // (spread last) — preserving the previous behaviour where `style` landed on
  // the root element.
  const cardStyle = (): JSX.CSSProperties => {
    const base = (
      typeof local.style === "object" ? local.style : {}
    ) as JSX.CSSProperties;
    return {
      padding: "8px 10px",
      "border-radius": "var(--sui-item-radius, var(--sui-radius-md, 6px))",
      ...base,
    };
  };

  const hasMeta = () =>
    local.claimedBy != null || local.progress != null || local.estimate != null;

  return (
    <Surface
      direction="column"
      gap="sm"
      padding="none"
      radius="none"
      class={classes()}
      style={cardStyle()}
      onClick={() => local.onSelect?.()}
      {...others}
    >
      {/* Row 1 — name + status. BaselineSpreadRow (baseline + space-between)
          replaces the hand-rolled flex; the name drops its flex:1 (space-between
          already separates the pair; min-width:0 + ellipsis stay intrinsic). */}
      <BaselineSpreadRow class="sui-status-card__row1">
        <Text as="span" class="sui-status-card__name" title={local.name}>
          {local.name}
        </Text>
        <Show when={local.status != null}>
          <span class="sui-status-card__status">{local.status}</span>
        </Show>
      </BaselineSpreadRow>

      {/* Row 2 — detail area. The description fills the space between the title
          and the bottom-pinned meta row (overflow clipped with a "more"
          popover); optional actions sit at the bottom of the detail area. */}
      <Show
        when={
          (local.description && local.description.trim().length > 0) ||
          local.children != null ||
          local.actions != null
        }
      >
        <ClipFillColumn class="sui-status-card__row2">
          <Show when={local.description && local.description.trim().length > 0}>
            <ClipFillBox class="sui-status-card__desc-wrap">
              <span class="sui-status-card__desc" ref={ownedRef(attachRef)}>
                {local.description}
              </span>
              <Show when={overflowing()}>
                <Button
                  variant="text"
                  type="button"
                  class="sui-status-card__more"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMoreOpen((v) => !v);
                  }}
                >
                  more
                </Button>
              </Show>
            </ClipFillBox>
          </Show>
          <Show when={local.children != null}>
            <div class="sui-status-card__body">{local.children}</div>
          </Show>
          <Show when={local.actions != null}>
            {/* a11y — click-isolation barrier so action clicks don't bubble to
                the card onSelect; not an interactive control. The onClick only
                calls stopPropagation, so there is no action to mirror on the
                keyboard (keyboard events don't bubble as clicks to the card). */}
            <TagRow
              class="sui-status-card__actions"
              onClick={(e: MouseEvent) => e.stopPropagation()}
            >
              {local.actions}
            </TagRow>
          </Show>
          <Show when={moreOpen()}>
            {/* biome-ignore lint/a11y/noStaticElementInteractions: click-isolation barrier so popover clicks don't bubble to the card onSelect; not an interactive control. */}
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: onClick only calls stopPropagation — there is no action to mirror on the keyboard (keyboard events don't bubble as clicks to the card). */}
            <div
              class="sui-status-card__popover"
              onClick={(e) => e.stopPropagation()}
            >
              <Text as="div" class="sui-status-card__popover-name">
                {local.name}
              </Text>
              <Text as="div" class="sui-status-card__popover-body">
                {local.description}
              </Text>
              <Button
                size="sm"
                tone="muted"
                type="button"
                class="sui-status-card__popover-close"
                onClick={(e) => {
                  e.stopPropagation();
                  setMoreOpen(false);
                }}
              >
                close
              </Button>
            </div>
          </Show>
        </ClipFillColumn>
      </Show>

      {/* Row 3 — claimed-by / progress / estimate. ClusterRow strip; the cells
          are grow / grow-centered / no-shrink Layout variants that split the
          strip width and align their own slot content. margin-top:auto (kept in
          CSS) pins the strip to the card's bottom. */}
      <Show when={hasMeta()}>
        <ClusterRow class="sui-status-card__row3">
          <GrowWrapRow class="sui-status-card__meta-left">
            {local.claimedBy}
          </GrowWrapRow>
          <GrowCenterRow class="sui-status-card__meta-center">
            {local.progress}
          </GrowCenterRow>
          <TightNoShrinkClusterRow class="sui-status-card__meta-right">
            {local.estimate}
          </TightNoShrinkClusterRow>
        </ClusterRow>
      </Show>
    </Surface>
  );
};

/** Curried StatusCard — bind common defaults (e.g. descriptionLines) once. */
export function createStatusCard(
  defaults: Partial<Omit<StatusCardProps, "children">>,
): Component<StatusCardProps> {
  return (props) => <StatusCard {...mergeProps(defaults, props)} />;
}
