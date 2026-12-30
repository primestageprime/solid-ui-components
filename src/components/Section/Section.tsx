// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Section — Atomic (Depth 1)
// Tags: shows:panel, shows:header, shows:text, does:collapse, does:view, data:scalar, role:section
// Owns CSS (Section.css), no component imports.
// Merged HUDSection + generic Section.
// Collapsible section with title, subtitle, corner decorations.
// Panel and Divider have been moved to their own directories.
// ============================================
import { type Component, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { splitProps, mergeProps, classText } from "../../internal/solid-compat";
import type { ColorVariant, CornerStyle } from "../../types";
import "./Section.css";

export interface SectionProps extends JSX.HTMLAttributes<HTMLElement> {
  title?: string;
  subtitle?: string;
  /** Color variant (replaces old HUDVariant) */
  variant?: ColorVariant;
  /** Corner decoration style (replaces old "bordered"/"decorated" variant) */
  corners?: CornerStyle;
  fill?: boolean;
  /** Show header bar (default: true when title or headerAction present) */
  showHeader?: boolean;
  headerAction?: JSX.Element;
  collapsible?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  defaultExpanded?: boolean;
  /** Dense layout for stacked sibling sections: no external margin (the
   *  parent layout owns spacing) and a tighter header. */
  compact?: boolean;
  /** Left-pad the section BODY so nested sections read as a hierarchy. `true`
   *  applies the default ("md") step; "sm"/"md" pick the step size. One step
   *  per nesting level. */
  indent?: boolean | "sm" | "md";
}

export const Section: Component<SectionProps> = (props) => {
  const [local, others] = splitProps(props, [
    "title",
    "subtitle",
    "variant",
    "corners",
    "fill",
    "showHeader",
    "headerAction",
    "collapsible",
    "collapsed",
    "onToggleCollapse",
    "defaultExpanded",
    "compact",
    "indent",
    "class",
    "children",
  ]);

  // Controlled if `collapsed` prop provided, uncontrolled otherwise.
  // In uncontrolled mode, internal state seeds from `defaultExpanded` (defaults to expanded).
  const [internalCollapsed, setInternalCollapsed] = createSignal(
    local.defaultExpanded === false,
  );
  const isCollapsed = () =>
    local.collapsed !== undefined ? local.collapsed : internalCollapsed();
  const handleToggle = () => {
    if (local.onToggleCollapse) {
      local.onToggleCollapse();
    } else {
      setInternalCollapsed((c) => !c);
    }
  };

  const classes = () => {
    const classList = ["sui-section"];
    if (local.corners) classList.push(`sui-section--corners-${local.corners}`);
    if (local.fill) classList.push("sui-section--fill");
    if (local.compact) classList.push("sui-section--compact");
    if (local.indent) {
      const step = local.indent === true ? "md" : local.indent;
      classList.push(`sui-section--indent-${step}`);
    }
    if (isCollapsed()) classList.push("sui-section--collapsed");
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  const headerClasses = () => {
    const classList = ["sui-section__header"];
    if (local.variant) classList.push(`sui-section__header--${local.variant}`);
    return classList.join(" ");
  };

  const showHeader = () =>
    local.showHeader !== false && (local.title || local.headerAction);

  return (
    <section class={classes()} {...others}>
      <Show when={showHeader()}>
        <div class={headerClasses()}>
          <div class="sui-section__title-group">
            <Show when={local.title}>
              <h2 class="sui-section__title">{local.title}</h2>
            </Show>
            <Show when={local.subtitle}>
              <p class="sui-section__subtitle">{local.subtitle}</p>
            </Show>
          </div>
          <div class="sui-section__header-actions">
            {local.headerAction}
            <Show when={local.collapsible}>
              <button
                type="button"
                class="sui-section__collapse-btn"
                onClick={handleToggle}
              >
                {isCollapsed() ? "+" : "\u2212"}
              </button>
            </Show>
          </div>
        </div>
      </Show>
      <div class="sui-section__content">{local.children}</div>
    </section>
  );
};

/** Props that are visual/behavioral overrides — locked at variant-definition time. */
export type SectionOverrides = Pick<
  SectionProps,
  | "variant"
  | "corners"
  | "fill"
  | "collapsible"
  | "defaultExpanded"
  | "compact"
  | "indent"
>;

/** Props that remain available to consumers of a curried Section variant. */
export type SectionDataProps = Omit<SectionProps, keyof SectionOverrides>;

export function createSection(
  defaults: Partial<Omit<SectionProps, "children">>,
): Component<SectionDataProps> {
  return (props) => <Section {...mergeProps(defaults, props)} />;
}
