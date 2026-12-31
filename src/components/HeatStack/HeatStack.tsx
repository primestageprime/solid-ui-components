// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// HeatStack — Atomic (Depth 1)
// Tags: shows:heatmap, shows:bar, does:hover, data:time-series, data:matrix, role:panel
// Owns CSS (HeatStack.css), no component imports.
// Vertical stack of items with status cells per key.
// Earliest items at bottom, latest on top.
// ============================================
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import { clickableCursor } from "../../internal/style/clickable";
import type { TimeDirection } from "../../internal/layout/timeDirection";
import "./HeatStack.css";

export type HeatStackStatus = "missing" | "partial" | "full" | "unknown";

export interface HeatStackItem {
  name: string;
  statuses: Record<string, HeatStackStatus>;
}

export interface HeatStackProps extends JSX.HTMLAttributes<HTMLDivElement> {
  items: HeatStackItem[];
  /** Which way the items run. Unset: down the rows, on every screen. "right"
   *  turns the stack so they run left to right. */
  direction?: TimeDirection;
  keys?: string[];
  showLegend?: boolean;
  showLabels?: boolean;
  variant?: "default" | "compact";
  onItemClick?: (name: string, key: string) => void;
}

const DEFAULT_KEYS = ["A", "B", "C", "D"];

export const HeatStack: Component<HeatStackProps> = (props) => {
  const [local, others] = splitProps(props, [
    "items",
    "keys",
    "showLegend",
    "showLabels",
    "variant",
    "onItemClick",
    "direction",
    "class",
  ]);

  const keys = () => local.keys ?? DEFAULT_KEYS;

  const classes = () => {
    const list = ["jtf-heatstack"];
    list.push(`jtf-heatstack--${local.variant || "default"}`);
    if (local.showLabels !== false) list.push("jtf-heatstack--labeled");
    if (local.direction === "right") list.push("jtf-heatstack--right");
    if (local.class) list.push(classText(local.class));
    return list.join(" ");
  };

  // Render in input order — first item at top. (Previously reversed
  // "stack-style"; Peter ruled that a bug: visual order matches array
  // order, 2026-07-15.)
  const orderedItems = () => local.items;

  // Track position for fixed preview (compact only)
  const [previewStyle, setPreviewStyle] = createSignal<JSX.CSSProperties>({});
  let rootRef: HTMLDivElement | undefined;

  const updatePosition = () => {
    if (!rootRef) return;
    const rect = rootRef.getBoundingClientRect();
    setPreviewStyle({
      position: "fixed",
      top: `${rect.top}px`,
      left: `${rect.left}px`,
      transform: "translateY(-100%) translateY(-4px)",
    });
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover-only tooltip affordance; no activating action
    <div
      class={classes()}
      ref={rootRef}
      onMouseEnter={local.variant === "compact" ? updatePosition : undefined}
      {...others}
    >
      <Show when={local.showLegend}>
        <div class="jtf-heatstack__legend">
          <div class="jtf-heatstack__legend-item">
            <span class="jtf-heatstack__legend-color jtf-heatstack__legend-color--full" />
            <span class="jtf-heatstack__legend-label">Full</span>
          </div>
          <div class="jtf-heatstack__legend-item">
            <span class="jtf-heatstack__legend-color jtf-heatstack__legend-color--partial" />
            <span class="jtf-heatstack__legend-label">Partial</span>
          </div>
          <div class="jtf-heatstack__legend-item">
            <span class="jtf-heatstack__legend-color jtf-heatstack__legend-color--missing" />
            <span class="jtf-heatstack__legend-label">Missing</span>
          </div>
          <div class="jtf-heatstack__legend-item">
            <span class="jtf-heatstack__legend-color jtf-heatstack__legend-color--unknown" />
            <span class="jtf-heatstack__legend-label">Unknown</span>
          </div>
        </div>
      </Show>

      {/* Key headers */}
      <div class="jtf-heatstack__header">
        <Show when={local.showLabels !== false}>
          <div class="jtf-heatstack__row-label" />
        </Show>
        <div class="jtf-heatstack__cells">
          <For each={keys()}>
            {(key) => <div class="jtf-heatstack__key-label">{key}</div>}
          </For>
        </div>
      </div>

      {/* Rows: input order, first item at top */}
      <div class="jtf-heatstack__rows">
        <For each={orderedItems()}>
          {(item) => (
            <div class="jtf-heatstack__row">
              <Show when={local.showLabels !== false}>
                <div class="jtf-heatstack__row-label">{item.name}</div>
              </Show>
              <div class="jtf-heatstack__cells">
                <For each={keys()}>
                  {(key) => {
                    const status = item.statuses[key] || "missing";
                    return (
                      // biome-ignore lint/a11y/noStaticElementInteractions: conditionally interactive — role/tabIndex/onKeyDown added when onItemClick is provided; static usage stays non-interactive
                      <div
                        class={`jtf-heatstack__cell jtf-heatstack__cell--${status}`}
                        title={`${item.name} — ${key}: ${status}`}
                        role={local.onItemClick ? "button" : undefined}
                        tabindex={local.onItemClick ? 0 : undefined}
                        onClick={() => local.onItemClick?.(item.name, key)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            local.onItemClick?.(item.name, key);
                          }
                        }}
                        style={clickableCursor(!!local.onItemClick)}
                      />
                    );
                  }}
                </For>
              </div>
            </div>
          )}
        </For>
      </div>

      {/* Hover preview for compact variant — shown via CSS :hover, positioned fixed via JS */}
      <Show when={local.variant === "compact" && local.items.length > 0}>
        <div class="jtf-heatstack__preview" style={previewStyle()}>
          <div class="jtf-heatstack__preview-header">
            <div class="jtf-heatstack__preview-label" />
            <div class="jtf-heatstack__preview-cells">
              <For each={keys()}>
                {(key) => <div class="jtf-heatstack__key-label">{key}</div>}
              </For>
            </div>
          </div>
          <div class="jtf-heatstack__preview-rows">
            <For each={orderedItems()}>
              {(item) => (
                <div class="jtf-heatstack__preview-row">
                  <div class="jtf-heatstack__preview-label">{item.name}</div>
                  <div class="jtf-heatstack__preview-cells">
                    <For each={keys()}>
                      {(key) => {
                        const status = item.statuses[key] || "missing";
                        return (
                          <div
                            class={`jtf-heatstack__cell jtf-heatstack__cell--${status}`}
                          />
                        );
                      }}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  );
};
