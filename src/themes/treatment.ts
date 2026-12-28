// ============================================
// The treatment contract: how a theme shapes its surfaces, not what colour
// they are
// ============================================
// A colour role says what a surface is painted with. A treatment token says
// how it is drawn: the corner, whether an outline shows, how strongly a scope
// colour (an open tab's colour) tints what belongs to that tab, how labels and
// headline figures are set. The old themes draw outlined cards with small
// corners and uppercase labels; Material 3 draws filled tonal containers with
// large corners, sentence-case labels and heavy figures. Components read these
// tokens and never branch on a theme.
//
// `LEGACY_TREATMENT` is the value the hand-written themes declare (today's
// look, unchanged), `HUD_TREATMENT` is the same look with square corners, and
// `m3Treatment` is what the M3 generator writes. Each is total over
// `TreatmentToken`, so a theme cannot leave one out.
// ============================================

import { type Shape, shapeTokens } from "./m3/shape";

export const TREATMENT_TOKENS = [
  // How much of a box corner that a component sizes itself (in px) shows: 1
  // draws it, 0 squares it. Pills, dots and thumbs do not read it.
  "--sui-corner-scale",
  // The cut of a corner, where a theme cuts one: the `corner-shape`, and the
  // size of the cut at the top left and the bottom right. The panel cut is for a
  // board panel and a card, the tile cut for a figure tile and a card with no
  // padding. internal/style/cutCorner.css reads them; no line runs along a cut.
  // `initial` in a theme that cuts none, and its radius shows. A browser
  // without `corner-shape` reads none of the three.
  "--sui-cut-shape",
  "--sui-panel-cut",
  "--sui-tile-cut",
  // The page: the ground under every panel, the app header's and the
  // sub-header's fill, and the thickness of the rule under each of them.
  "--sui-page-bg",
  "--sui-header-bg",
  "--sui-header-rule",
  "--sui-subheader-rule",
  // The app header's icon buttons (bell, settings) and its account avatar:
  // size, fill, corner, ink. `initial` leaves each button its own value.
  "--sui-header-icon-size",
  "--sui-header-icon-bg",
  "--sui-header-icon-radius",
  "--sui-header-icon-ink",
  // A control that opens a list (Picker), at rest, in each place it sits: fill,
  // outline colour, and how strongly its arrow shows (0 to 1). On hover, on
  // keyboard focus and while open, a control in any place takes the page's fill
  // and shows its arrow. `bar` is the app header.
  "--sui-page-control-bg",
  "--sui-page-control-border",
  "--sui-page-control-arrow",
  "--sui-bar-control-bg",
  "--sui-bar-control-border",
  "--sui-bar-control-arrow",
  "--sui-avatar-size",
  "--sui-avatar-bg",
  "--sui-avatar-ink",
  "--sui-avatar-radius",
  "--sui-avatar-border",
  // The app's name in the header: size, weight, stretch.
  "--sui-brand-size",
  "--sui-brand-weight",
  "--sui-brand-stretch",
  // A plain (secondary) button at rest: fill, outline colour, ink, corner,
  // weight. `initial` keeps the base button's own value.
  "--sui-btn-bg",
  "--sui-btn-border",
  "--sui-btn-ink",
  "--sui-btn-radius",
  "--sui-btn-weight",
  // A primary nav link: its corner, the underline of the open page, its
  // weight, and the open page's fill and ink.
  "--sui-nav-radius",
  "--sui-nav-line",
  "--sui-nav-weight",
  "--sui-nav-active-bg",
  "--sui-nav-active-ink",
  // A segmented control: its corner, its outline, the seam between two
  // segments (a line and a ridge beside it), the selected segment's fill and
  // ink, and the mark before the selected label (`none`, or a string). Then the
  // corners of a segment: an end segment's outer side, and every other corner.
  "--sui-segment-radius",
  "--sui-segment-outline",
  "--sui-segment-seam",
  "--sui-segment-ridge",
  "--sui-segment-selected-bg",
  "--sui-segment-selected-ink",
  "--sui-segment-mark",
  "--sui-segment-end-corner",
  "--sui-segment-corner",
  // The small (toolbar) segmented control: chips inset in a frame. The inset, the frame's fill
  // and outline, the seam between chips, the frame's corner, the corner of an
  // end chip's outer side and of every other chip corner.
  "--sui-segment-inset",
  "--sui-segment-chip-bg",
  "--sui-segment-chip-outline",
  "--sui-segment-chip-seam",
  "--sui-segment-chip-frame-radius",
  "--sui-segment-chip-end-radius",
  "--sui-segment-chip-radius",
  // A board panel (a chart card, the slope card): its fill, corner and outline.
  "--sui-panel-bg",
  "--sui-panel-radius",
  "--sui-panel-border-width",
  // The glow around a panel that a variant asks for. `initial` draws it.
  "--sui-panel-glow",
  // The second card behind a closed group's card. `initial` draws its line.
  "--sui-stack-bg",
  // A card (Surface), a box inside a card or a row that is picked (an item), and
  // what a picked one wears. A card: corner, line, fill, space inside. An item:
  // corner, line, fill, the glow of a picked one, the mark on its left edge. Picked:
  // fill, line. A line keeps its width and only changes colour, so nothing
  // moves. `initial` keeps each component's own value.
  "--sui-card-radius",
  "--sui-card-line",
  "--sui-card-bg",
  "--sui-card-pad",
  "--sui-item-radius",
  "--sui-item-line",
  "--sui-item-glow",
  "--sui-item-edge",
  "--sui-item-bg",
  "--sui-selected-bg",
  "--sui-selected-line",
  // What opens over the page (a menu, a popover): fill, line.
  "--sui-overlay-bg",
  "--sui-overlay-line",
  // The corner of a field or a list control, of a badge, and of a small control
  // (a frame, and a chip in it). `initial` keeps the component's own value.
  "--sui-field-radius",
  "--sui-badge-radius",
  "--sui-small-frame-radius",
  "--sui-small-chip-radius",
  // How much of a scope colour (an open tab's colour) a panel of that scope
  // mixes into its fill. 0% keeps the plain panel fill.
  "--sui-panel-scope-share",
  // A figure tile inside a panel (MetricCard).
  "--sui-tile-bg",
  "--sui-tile-radius",
  "--sui-tile-border-width",
  // A small label over a figure.
  "--sui-label-transform",
  "--sui-label-tracking",
  // A headline figure.
  "--sui-display-weight",
  "--sui-display-stretch",
  // A tab of a TabTray: its corner on the open side and the far side, its
  // height, its outline, the top line of the open tab, the corner of its dot.
  "--sui-tab-radius",
  "--sui-tab-foot-radius",
  "--sui-tab-height",
  "--sui-tab-border-width",
  "--sui-tab-line",
  "--sui-tab-dot-radius",
  // The open tab and its tray: the scope colour's share over the ground.
  "--sui-tab-scope-share",
  "--sui-tab-scope-ground",
  // The open tab's tray: its corner, and the scope colour's share over its ground.
  "--sui-tray-radius",
  "--sui-tray-scope-share",
  "--sui-tray-scope-ground",
  // A rate gauge's bands: the alpha of the band the needle is in, of the
  // others, and of a caution band the needle is not in (yellow fades first).
  "--sui-gauge-lit-alpha",
  "--sui-gauge-dim-alpha",
  "--sui-gauge-caution-dim-alpha",
  // A rate gauge's bands drawn apart: a stroke of the panel's own fill around
  // each band, so the ring reads thinner, the bands stand apart and their
  // corners round. 0px draws none.
  "--sui-gauge-band-gap",
  "--sui-gauge-band-gap-color",
  // The width of the line a reader is working on (a consumer's focused
  // series; Material 3 draws the scenario line at 3.5px). `initial` keeps the
  // consumer's own width.
  "--sui-chart-focus-line",
  // The dash of that focused line and of the line it is read against (the
  // baseline). Material 3 draws the scenario solid and the baseline dashed.
  // `initial` keeps the consumer's own dashes.
  "--sui-chart-focus-dash",
  "--sui-chart-context-dash",
  // A table: its corner (the radius of its outline, and the shape that clips
  // the whole frame, the bar on top of it and the table under that bar), a round
  // outline over the cells ("" draws it), and the foot of the filter bar
  // above it. Then the corner of its small controls and of its checkboxes, the
  // header's fill and ink, the line between rows, the ink of what sits on the
  // selection bar, the ground of a danger button there (an image, at rest and
  // on hover), and the glow of its frame, header, checkboxes and money.
  // `initial` keeps the table's own value: HUD's cut corners and glow.
  "--sui-table-radius",
  "--sui-table-line",
  "--sui-table-clip",
  "--sui-table-clip-top",
  "--sui-table-clip-bottom",
  "--sui-table-ring",
  "--sui-table-toolbar-foot",
  "--sui-table-control-radius",
  "--sui-table-check-radius",
  "--sui-table-check-clip",
  "--sui-table-head-bg",
  "--sui-table-head-ink",
  "--sui-table-rule",
  "--sui-table-bar-ink",
  "--sui-table-bar-danger-fill",
  "--sui-table-bar-danger-fill-hover",
  "--sui-table-glow",
] as const;

export type TreatmentToken = (typeof TREATMENT_TOKENS)[number];
export type Treatment = Readonly<Record<TreatmentToken, string>>;

/** Where a control sits. A header marks its own place; the page is the rest. */
export type ControlPlace = "page" | "bar";

/** How a control looks at rest. */
export interface ControlLook {
  bg: string;
  border: string;
  arrow: string;
}

/** A theme's controls, one look for each place. A place left out does not
 *  compile. */
const controls = (looks: Readonly<Record<ControlPlace, ControlLook>>) => ({
  "--sui-page-control-bg": looks.page.bg,
  "--sui-page-control-border": looks.page.border,
  "--sui-page-control-arrow": looks.page.arrow,
  "--sui-bar-control-bg": looks.bar.bg,
  "--sui-bar-control-border": looks.bar.border,
  "--sui-bar-control-arrow": looks.bar.arrow,
});

/** Plain text at rest. The outline keeps its width, so nothing moves. */
const PLAIN_TEXT: ControlLook = {
  bg: "transparent",
  border: "transparent",
  arrow: "0",
};

/** Today's look: outlined cards, small corners, uppercase labels, folder tabs. */
export const LEGACY_TREATMENT: Treatment = {
  "--sui-corner-scale": "1",
  "--sui-cut-shape": "initial",
  "--sui-panel-cut": "initial",
  "--sui-tile-cut": "initial",
  "--sui-page-bg": "var(--sui-bg-deep, var(--sui-bg-primary, transparent))",
  "--sui-header-bg": "var(--sui-bg-primary)",
  "--sui-header-rule": "1px",
  "--sui-subheader-rule": "1px",
  "--sui-header-icon-size": "initial",
  "--sui-header-icon-bg": "initial",
  "--sui-header-icon-radius": "initial",
  "--sui-header-icon-ink": "initial",
  ...controls({
    page: {
      bg: "var(--sui-bg-elevated)",
      border: "var(--sui-border)",
      arrow: "1",
    },
    bar: PLAIN_TEXT,
  }),
  "--sui-avatar-size": "24px",
  "--sui-avatar-bg": "var(--sui-bg-elevated)",
  "--sui-avatar-ink": "var(--sui-text-primary)",
  "--sui-avatar-radius": "50%",
  "--sui-avatar-border": "1px solid var(--sui-border)",
  "--sui-brand-size": "13px",
  "--sui-brand-weight": "600",
  "--sui-brand-stretch": "100%",
  "--sui-btn-bg": "initial",
  "--sui-btn-border": "initial",
  "--sui-btn-ink": "initial",
  "--sui-btn-radius": "initial",
  "--sui-btn-weight": "initial",
  "--sui-nav-radius": "0px",
  "--sui-nav-line": "2px",
  "--sui-nav-weight": "400",
  "--sui-nav-active-bg": "transparent",
  "--sui-nav-active-ink": "var(--sui-accent)",
  "--sui-segment-radius": "var(--sui-radius-md)",
  "--sui-segment-outline": "var(--sui-border-bright)",
  "--sui-segment-seam": "var(--sui-bg-deep, #001018)",
  "--sui-segment-ridge": "var(--sui-border-bright)",
  "--sui-segment-selected-bg": "var(--sui-accent-fill, var(--sui-accent))",
  "--sui-segment-selected-ink": "var(--sui-on-accent, var(--sui-bg-deep))",
  "--sui-segment-mark": "none",
  "--sui-segment-end-corner": "calc(var(--sui-radius-md) - 1px)",
  "--sui-segment-corner": "calc(var(--sui-radius-md) / 4)",
  "--sui-segment-inset": "2px",
  "--sui-segment-chip-bg": "var(--sui-bg-elevated)",
  "--sui-segment-chip-outline": "var(--sui-border)",
  "--sui-segment-chip-seam": "none",
  "--sui-segment-chip-frame-radius": "var(--sui-radius-md, 8px)",
  "--sui-segment-chip-end-radius": "calc(var(--sui-radius-md, 8px) - 2px)",
  "--sui-segment-chip-radius": "calc(var(--sui-radius-md, 8px) - 2px)",
  "--sui-panel-bg": "var(--sui-bg-secondary)",
  "--sui-panel-radius": "8px",
  "--sui-panel-border-width": "1px",
  "--sui-panel-glow": "initial",
  "--sui-stack-bg": "initial",
  "--sui-card-radius": "initial",
  "--sui-card-line": "initial",
  "--sui-card-bg": "initial",
  "--sui-card-pad": "initial",
  "--sui-item-radius": "initial",
  "--sui-item-line": "initial",
  "--sui-item-bg": "initial",
  "--sui-item-glow": "initial",
  "--sui-item-edge": "initial",
  "--sui-selected-bg": "initial",
  "--sui-selected-line": "initial",
  "--sui-overlay-bg": "initial",
  "--sui-overlay-line": "initial",
  "--sui-field-radius": "initial",
  "--sui-badge-radius": "initial",
  "--sui-small-frame-radius": "initial",
  "--sui-small-chip-radius": "initial",
  "--sui-panel-scope-share": "0%",
  "--sui-tile-bg": "rgba(var(--sui-accent-rgb), 0.05)",
  "--sui-tile-radius": "6px",
  "--sui-tile-border-width": "1px",
  "--sui-label-transform": "uppercase",
  "--sui-label-tracking": "0.5px",
  "--sui-display-weight": "600",
  "--sui-display-stretch": "100%",
  "--sui-tab-radius": "8px",
  "--sui-tab-foot-radius": "0px",
  "--sui-tab-height": "40px",
  "--sui-tab-border-width": "1px",
  "--sui-tab-line": "2px",
  "--sui-tab-dot-radius": "2px",
  "--sui-tab-scope-share": "13%",
  "--sui-tab-scope-ground": "var(--sui-bg-primary)",
  "--sui-tray-radius": "0px",
  "--sui-tray-scope-share": "13%",
  "--sui-tray-scope-ground": "var(--sui-bg-primary)",
  "--sui-gauge-lit-alpha": "0.85",
  "--sui-gauge-dim-alpha": "0.14",
  "--sui-gauge-caution-dim-alpha": "0.4",
  "--sui-gauge-band-gap": "0px",
  "--sui-gauge-band-gap-color": "transparent",
  "--sui-chart-focus-line": "initial",
  "--sui-chart-focus-dash": "initial",
  "--sui-chart-context-dash": "initial",
  "--sui-table-radius": "initial",
  "--sui-table-line": "initial",
  "--sui-table-clip": "initial",
  "--sui-table-clip-top": "initial",
  "--sui-table-clip-bottom": "initial",
  "--sui-table-ring": "initial",
  "--sui-table-toolbar-foot": "initial",
  "--sui-table-control-radius": "initial",
  "--sui-table-check-radius": "initial",
  "--sui-table-check-clip": "initial",
  "--sui-table-head-bg": "initial",
  "--sui-table-head-ink": "initial",
  "--sui-table-rule": "initial",
  "--sui-table-bar-ink": "initial",
  "--sui-table-bar-danger-fill": "initial",
  // The button has its own ground at rest. Its hover tint is see-through, so
  // the bar would show under the red label.
  "--sui-table-bar-danger-fill-hover":
    "linear-gradient(color-mix(in srgb, var(--sui-danger) 20%, var(--sui-bg-elevated)) 0 0)",
  "--sui-table-glow": "initial",
};

/** HUD: today's look with square corners (Adlai, 2026-12-24: "HUD is generally
 *  intended to have sharp corners"). A panel and a card cut the two corners that
 *  the table cuts, top left and bottom right: 12px, the table's size, on a panel
 *  or a card, and 8px on a tile or a card with no padding. */
export const HUD_TREATMENT: Treatment = {
  ...LEGACY_TREATMENT,
  "--sui-corner-scale": "0",
  "--sui-cut-shape": "bevel",
  "--sui-panel-cut": "var(--sui-clip-md)",
  "--sui-tile-cut": "var(--sui-clip-sm)",
  "--sui-panel-radius": "0px",
  "--sui-tile-radius": "0px",
  "--sui-tab-radius": "0px",
  "--sui-tab-dot-radius": "0px",
};

/**
 * Material 3 Expressive: filled tonal containers on the page surface, no
 * outlines, a hairline under the app header and under the sub-header (the
 * headers have no fill, so the rules alone separate them from the page; owner,
 * 2026-12-22), pill nav and segmented buttons with
 * the selected one tonal and checked, extra-large corners for panels, chips for tabs, heavy wide type
 * for figures, softer gauge bands. The open tab's chip takes 18% of its colour
 * over the page; its tray and its chart card a faint 7% over the container
 * fill (the Material 3 prototype's values, 2026-12-17).
 */
export const m3Treatment = (shape: Shape): Treatment => ({
  ...shapeTokens(shape),
  "--sui-corner-scale": "1",
  "--sui-cut-shape": "initial",
  "--sui-panel-cut": "initial",
  "--sui-tile-cut": "initial",
  "--sui-page-bg": "var(--sui-surface)",
  "--sui-header-bg": "transparent",
  "--sui-header-rule": "1px",
  "--sui-subheader-rule": "1px",
  "--sui-header-icon-size": "40px",
  "--sui-header-icon-bg": "var(--sui-surface-container-high)",
  "--sui-header-icon-radius": "var(--sui-radius-full)",
  "--sui-header-icon-ink": "var(--sui-on-surface-variant)",
  ...controls({
    page: { bg: "transparent", border: "var(--sui-outline)", arrow: "1" },
    bar: PLAIN_TEXT,
  }),
  "--sui-avatar-size": "34px",
  "--sui-avatar-bg": "var(--sui-tertiary-container)",
  "--sui-avatar-ink": "var(--sui-on-tertiary-container)",
  "--sui-avatar-radius": "12px",
  "--sui-avatar-border": "0px solid transparent",
  "--sui-brand-size": "17px",
  "--sui-brand-weight": "800",
  "--sui-brand-stretch": "115%",
  "--sui-btn-bg": "transparent",
  "--sui-btn-border": "var(--sui-outline)",
  "--sui-btn-ink": "var(--sui-primary)",
  "--sui-btn-weight": "600",
  "--sui-nav-line": "0px",
  "--sui-nav-weight": "600",
  "--sui-nav-active-bg": "var(--sui-secondary-container)",
  "--sui-nav-active-ink": "var(--sui-on-secondary-container)",
  // ONE LOOK (Adlai, 2026-12-23): a frame with a solid accent chip in it, at
  // every size. No check, so no segment keeps a space for one.
  "--sui-segment-outline": "var(--sui-border)",
  "--sui-segment-seam": "transparent",
  "--sui-segment-ridge": "transparent",
  "--sui-segment-selected-bg": "var(--sui-accent-fill, var(--sui-accent))",
  "--sui-segment-selected-ink": "var(--sui-on-accent)",
  "--sui-segment-mark": "none",
  "--sui-segment-inset": "2px",
  "--sui-segment-chip-bg": "var(--sui-bg-deep)",
  "--sui-segment-chip-outline": "var(--sui-border)",
  "--sui-segment-chip-seam": "none",
  "--sui-panel-bg": "var(--sui-surface-container)",
  // The shape says whether the line shows; its width stays.
  "--sui-panel-border-width": "1px",
  "--sui-panel-glow": "none",
  "--sui-stack-bg": "var(--sui-surface-container-highest)",
  "--sui-card-bg": "var(--sui-surface-container)",
  "--sui-overlay-bg": "var(--sui-surface-container-high)",
  "--sui-item-bg": "var(--sui-surface-container-high)",
  "--sui-item-glow": "none",
  "--sui-item-edge": "transparent",
  "--sui-selected-bg": "var(--sui-secondary-container)",
  "--sui-selected-line": "transparent",
  "--sui-panel-scope-share": "7%",
  "--sui-tile-bg": "var(--sui-surface-container-lowest)",
  "--sui-tile-border-width": "0px",
  "--sui-label-transform": "uppercase",
  "--sui-label-tracking": "0.06em",
  "--sui-display-weight": "800",
  "--sui-display-stretch": "112%",
  "--sui-tab-height": "32px",
  "--sui-tab-border-width": "0px",
  "--sui-tab-line": "0px",
  "--sui-tab-dot-radius": "50%",
  "--sui-tab-scope-share": "18%",
  "--sui-tab-scope-ground": "var(--sui-surface)",
  "--sui-tray-scope-share": "7%",
  "--sui-tray-scope-ground": "var(--sui-surface-container)",
  "--sui-gauge-lit-alpha": "0.55",
  "--sui-gauge-dim-alpha": "0.28",
  "--sui-gauge-caution-dim-alpha": "0.4",
  "--sui-gauge-band-gap": "6px",
  "--sui-gauge-band-gap-color": "var(--sui-panel-bg)",
  "--sui-chart-focus-line": "2px",
  "--sui-chart-focus-dash": "none",
  "--sui-chart-context-dash": "3 2",
  // A filled block with a line under its header and between its rows (Adlai,
  // 2026-12-23). Its corner and the line around it follow from the shape.
  "--sui-table-ring": '""',
  "--sui-table-toolbar-foot": "1px",
  "--sui-table-control-radius": "var(--sui-radius-sm)",
  "--sui-table-check-radius": "var(--sui-radius-xs)",
  "--sui-table-check-clip": "none",
  "--sui-table-head-bg": "var(--sui-surface-container-high)",
  "--sui-table-head-ink": "var(--sui-on-surface-variant)",
  "--sui-table-rule": "var(--sui-outline-variant)",
  "--sui-table-bar-ink": "var(--sui-on-primary)",
  "--sui-table-bar-danger-fill": "linear-gradient(var(--sui-surface-container-lowest) 0 0)",
  "--sui-table-bar-danger-fill-hover":
    "linear-gradient(color-mix(in srgb, var(--sui-error) 12%, var(--sui-surface-container-lowest)) 0 0)",
  "--sui-table-glow": "none",
});
