// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// InlineChartErrorOverlay — Atomic (Depth 1)
// Tags: shows:notice, shows:chart, does:view, data:text, role:overlay
// Owns CSS (InlineChartErrorOverlay.css), no component imports.
// Overlay for chart areas with title and subtitle.
// ============================================
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { splitProps, classText } from "../../internal/solid-compat";
import { CenteredStack } from "../Layout/variants";
import "./InlineChartErrorOverlay.css";

export interface InlineChartErrorOverlayProps
  extends JSX.HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
}

export function InlineChartErrorOverlay(props: InlineChartErrorOverlayProps) {
  const [local, others] = splitProps(props, ["title", "subtitle", "class"]);

  const classes = () => {
    const cls = ["inline-chart-error-overlay"];
    if (local.class) cls.push(classText(local.class));
    return cls.join(" ");
  };

  return (
    <CenteredStack class={classes()} {...others}>
      <div class="inline-chart-error-overlay__content">
        <div class="inline-chart-error-overlay__title">{local.title}</div>
        <Show when={local.subtitle}>
          <div class="inline-chart-error-overlay__subtitle">
            {local.subtitle}
          </div>
        </Show>
      </div>
    </CenteredStack>
  );
}
