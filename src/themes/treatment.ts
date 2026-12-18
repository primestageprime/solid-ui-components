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
// `LEGACY_TREATMENT` is the value every hand-written theme declares (today's
// look, unchanged); `M3_TREATMENT` is what the M3 generator writes. Both are
// total over `TreatmentToken`, so a theme cannot leave one out.
// ============================================

export const TREATMENT_TOKENS = [
  // A board panel (a chart card, the slope card): its fill, corner and outline.
  "--sui-panel-bg",
  "--sui-panel-radius",
  "--sui-panel-border-width",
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
] as const;

export type TreatmentToken = (typeof TREATMENT_TOKENS)[number];
export type Treatment = Readonly<Record<TreatmentToken, string>>;

/** Today's look: outlined cards, small corners, uppercase labels, folder tabs. */
export const LEGACY_TREATMENT: Treatment = {
  "--sui-panel-bg": "var(--sui-bg-secondary)",
  "--sui-panel-radius": "8px",
  "--sui-panel-border-width": "1px",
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
};

/**
 * Material 3 Expressive: filled tonal containers on the page surface, no
 * outlines, extra-large corners for panels, chips for tabs, heavy wide type
 * for figures, softer gauge bands. The open tab's chip takes 18% of its colour
 * over the page; its tray and its chart card a faint 7% over the container
 * fill (the Material 3 prototype's values, 2026-12-17).
 */
export const M3_TREATMENT: Treatment = {
  "--sui-panel-bg": "var(--sui-surface-container)",
  "--sui-panel-radius": "var(--sui-radius-xl)",
  "--sui-panel-border-width": "0px",
  "--sui-panel-scope-share": "7%",
  "--sui-tile-bg": "var(--sui-surface-container-lowest)",
  "--sui-tile-radius": "20px",
  "--sui-tile-border-width": "0px",
  "--sui-label-transform": "uppercase",
  "--sui-label-tracking": "0.06em",
  "--sui-display-weight": "800",
  "--sui-display-stretch": "112%",
  "--sui-tab-radius": "var(--sui-radius-full)",
  "--sui-tab-foot-radius": "var(--sui-radius-full)",
  "--sui-tab-height": "32px",
  "--sui-tab-border-width": "0px",
  "--sui-tab-line": "0px",
  "--sui-tab-dot-radius": "50%",
  "--sui-tab-scope-share": "18%",
  "--sui-tab-scope-ground": "var(--sui-surface)",
  "--sui-tray-radius": "var(--sui-radius-xl)",
  "--sui-tray-scope-share": "7%",
  "--sui-tray-scope-ground": "var(--sui-surface-container)",
  "--sui-gauge-lit-alpha": "0.55",
  "--sui-gauge-dim-alpha": "0.28",
  "--sui-gauge-caution-dim-alpha": "0.4",
};
