// lastReviewedAt: 2026-11-30
// lastReviewedBy: veronica
// ============================================
// Accordion — Composed (Depth 2)
// Tags: shows:panel, does:collapse, does:select, data:list, role:container
// Composes Collapsible (HeightReveal kept mounted) for every section body and
// the pure moveTabIndex for Up/Down/Home/End between headers. Owns
// Accordion.css as a deliberate Depth-2 exception: the header chrome (the
// muted icon tile, the count pill, the inset bar) is intrinsic styling no
// atomic variant expresses.
//
// One section open at a time (the pure `openSection` in ./singleOpen.ts,
// tested first). Each header is a <button aria-expanded aria-controls> with
// slots for an icon, the name, a middle summary, a right-hand aside and a
// count, and an optional hover `title` when the name is an abbreviation (the
// week calendar's M T W T F, diddit #4678). The calendar form (diddit #4678,
// Peter's mock): `lead` above the sections, `bigNames`, a per-section `pill`
// in the tone, `summaryKind` count (centered mono) or note (hatched), `muted`
// for a past day, and the `now` tone (the theme's one accent for "now"). An empty section (count 0) stays as a collapsed header that cannot
// open: `aria-disabled`, still focusable so assistive tech can read it, and
// its clicks are ignored. Controlled: the caller owns `open` and gets
// `onOpen(next)` only when the reducer changes it (the HUD's pickNext opens
// the next item; the header never closes). With `pinBelow` the open section
// takes the free height of a definite-height host, so the headers below it
// sit at the bottom and the body scrolls inside.
//
// State is never colour alone: open reads as aria-expanded, the heavier
// name, the inset bar on the left and the filled icon tile; empty reads as
// aria-disabled and the count 0. The section tone is a theme token picked by
// `tone` (accent, success, warning, danger, client-1..8); the closed icon is
// about 12% of it over --sui-text-muted on --sui-bg-secondary, the open one
// the full tone, as the HUD mockup specifies. Motion runs on
// --sui-duration-reveal / --sui-ease, which the themes zero under
// prefers-reduced-motion.
// ============================================
import { attrValue, mergeProps } from "../../internal/solid-compat";
import { type Component, For, Show, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Collapsible } from "../HeightReveal";
import { moveTabIndex } from "../SegmentedTabs/move";
import {
  type OpenId,
  type SingleOpenSection,
  isOpenable,
  normalizeOpen,
  openSection,
} from "./singleOpen";
import "./Accordion.css";

/** A theme colour the section is tinted with. Each is a token, never a literal. */
export type AccordionTone =
  | "accent"
  | "now"
  | "success"
  | "warning"
  | "danger"
  | "client-1"
  | "client-2"
  | "client-3"
  | "client-4"
  | "client-5"
  | "client-6"
  | "client-7"
  | "client-8";

export interface AccordionSection extends SingleOpenSection {
  /** The header's name. Always shown, so colour is never the only signal. */
  name: string;
  /** The header's hover title, for a name that is an abbreviation ("M" says "Monday"). */
  title?: string;
  /** Leading glyph in the tinted tile (an Icon, an emoji, any element). */
  icon?: JSX.Element;
  /** Middle slot after the name (a calendar day's "3 done" and its Now pill). */
  summary?: JSX.Element;
  /** Right-hand slot before the count (a calendar day's date). */
  aside?: JSX.Element;
  /** Section tint. Default `accent`. `now` is the theme's one "now" colour (--sui-now). */
  tone?: AccordionTone;
  /** A short pill after the summary in the section's tone ("Now 11:04 AM"), sized to the header line. */
  pill?: string;
  /** How the summary is set: `count` centered small mono (a day's "23 done"); `note` centered on a hatched ground (a day off). */
  summaryKind?: "count" | "note";
  /** Greyed header (a past day). Still openable; the ink says it, never colour alone. */
  muted?: boolean;
}

export interface AccordionProps {
  sections: AccordionSection[];
  /** The open section's id, or null. Controlled: the caller owns it. */
  open: OpenId;
  /** Called with the next open id when a header click changes it. */
  onOpen: (id: OpenId) => void;
  /** Names the group for assistive tech (`aria-label`), e.g. "Queue". */
  label: string;
  /** The body of each section. Stays mounted while shut (Collapsible). */
  children: (section: AccordionSection) => JSX.Element;
  /**
   * `true`: the open section takes the free height of a definite-height host,
   * so the headers below it pin to the bottom and the body scrolls. `false`
   * (default): the open section is content-sized and the headers follow it.
   */
  pinBelow?: boolean;
  /** Large section names: one-letter days (M T W T F) at the theme's large size, bold. */
  bigNames?: boolean;
  /** The phone's week calendar: one-letter names in a fixed column, a solid pill in the accent, days off as small muted text. */
  compactCalendar?: boolean;
  /** Rendered once above the sections, inset like the content (a lane header row the sections share). */
  lead?: JSX.Element;
  class?: string;
  /** Several bodies open at once (GroupAccordion): these ids, in place of `open`. */
  openIds?: readonly string[];
  /** With `openIds`: a press on an openable section's header. */
  onPress?: (id: string) => void;
}

const BASE = "sui-accordion";
const MOVE_KEYS = ["ArrowUp", "ArrowDown", "Home", "End"];

export const Accordion: Component<AccordionProps> = (props) => {
  const uid = createUniqueId();
  const headerId = (id: string) => `${BASE}-${uid}-${id}-header`;
  const bodyId = (id: string) => `${BASE}-${uid}-${id}-body`;
  const current = () => normalizeOpen(props.sections, props.open);
  const isOpen = (section: AccordionSection) =>
    props.openIds
      ? isOpenable(section) && props.openIds.includes(section.id)
      : current() === section.id;

  const classes = () => {
    const list = [BASE];
    if (props.pinBelow) list.push(`${BASE}--pinned`);
    if (props.bigNames) list.push(`${BASE}--big-names`);
    if (props.compactCalendar) list.push(`${BASE}--compact-calendar`);
    if (props.class) list.push(props.class);
    return list.join(" ");
  };

  const sectionClasses = (section: AccordionSection) => {
    const list = [
      `${BASE}__section`,
      `${BASE}__section--${section.tone ?? "accent"}`,
    ];
    if (isOpen(section)) list.push(`${BASE}__section--open`);
    if (!isOpenable(section)) list.push(`${BASE}__section--empty`);
    if (section.muted) list.push(`${BASE}__section--muted`);
    return list.join(" ");
  };

  const activate = (section: AccordionSection) => {
    if (props.openIds) {
      if (isOpenable(section)) props.onPress?.(section.id);
      return;
    }
    const next = openSection(props.sections, props.open, section.id);
    if (next !== props.open) props.onOpen(next);
  };

  let root: HTMLElement | undefined;
  const onKeyDown: JSX.EventHandler<HTMLElement, KeyboardEvent> = (e) => {
    if (!MOVE_KEYS.includes(e.key)) return;
    const headers = root
      ? Array.from(root.querySelectorAll<HTMLButtonElement>(`.${BASE}__header`))
      : [];
    const from = headers.indexOf(document.activeElement as HTMLButtonElement);
    if (from < 0 || headers.length === 0) return;
    e.preventDefault();
    headers[
      moveTabIndex(headers.length, from, e.key, { wrap: false })
    ]?.focus();
  };

  return (
    <section
      ref={root}
      class={classes()}
      aria-label={attrValue(props.label)}
      onKeyDown={onKeyDown}
    >
      <Show when={props.lead}>
        <div class={`${BASE}__lead`}>{props.lead}</div>
      </Show>
      <For each={props.sections}>
        {(section) => (
          <div class={sectionClasses(section)} data-section-id={attrValue(section.id)}>
            <button
              type="button"
              id={headerId(section.id)}
              class={`${BASE}__header`}
              aria-expanded={attrValue(isOpen(section))}
              aria-controls={attrValue(bodyId(section.id))}
              aria-disabled={attrValue(isOpenable(section) ? undefined : "true")}
              title={section.title}
              onClick={() => activate(section)}
            >
              <Show when={section.icon}>
                <span class={`${BASE}__icon`} aria-hidden="true">
                  {section.icon}
                </span>
              </Show>
              <span class={`${BASE}__name`}>{section.name}</span>
              <Show when={section.summary}>
                <span
                  class={[`${BASE}__summary`, {
                    [`${BASE}__summary--count`]: section.summaryKind === "count",
                    [`${BASE}__summary--note`]: section.summaryKind === "note",
                  }]}
                >
                  {section.summary}
                </span>
              </Show>
              <Show when={section.pill}>
                <span class={`${BASE}__pill`}>{section.pill}</span>
              </Show>
              <Show when={section.aside}>
                <span class={`${BASE}__aside`}>{section.aside}</span>
              </Show>
              <Show when={section.count !== undefined}>
                <span class={`${BASE}__count`}>{section.count}</span>
              </Show>
            </button>
            <section
              id={bodyId(section.id)}
              class={`${BASE}__body`}
              aria-labelledby={attrValue(headerId(section.id))}
            >
              <Collapsible when={isOpen(section)}>
                <div class={`${BASE}__content`}>{props.children(section)}</div>
              </Collapsible>
            </section>
          </div>
        )}
      </For>
    </section>
  );
};

/** Visual overrides — locked at variant-definition time. */
export type AccordionOverrides = Pick<
  AccordionProps,
  "pinBelow" | "bigNames" | "compactCalendar"
>;

/** Props left to consumers of a curried variant (sections/open/onOpen/label/children are runtime). */
export type AccordionDataProps = Omit<AccordionProps, keyof AccordionOverrides>;

export function createAccordion(
  defaults: Partial<AccordionProps>,
): Component<AccordionDataProps> {
  return (props) => <Accordion {...mergeProps(defaults, props)} />;
}
