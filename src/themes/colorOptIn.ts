// ============================================
// colorOptIn — the one switch between SUI's monochrome default and colour
// (diddit #4675). Pure except `setDocumentColor`, which is the browser edge.
//
// Monochrome is the default: the theme's --sui-series-1..8 and
// --sui-client-1..8 are lightness ramps of the theme's foreground hue and the
// --sui-tone-* tokens rest on the text tokens (diddit #4681: in hud that is
// cyan in shades, not white or grey). Setting `data-sui-color="on"` on <html>, on any ancestor, or on
// a component root (via its `colored` prop, which calls `colorOptIn`) restores
// the hues for exactly that subtree. Nothing is removed: explicit colour props
// and status variants keep working with or without the attribute.
// ============================================

/** The attribute every theme and tone rule keys on. */
export const SUI_COLOR_ATTR = "data-sui-color";

export type ColorOptInAttrs = { readonly "data-sui-color"?: "on" };

/** `{ "data-sui-color": "on" }` when colour is asked for, else `{}` (so a spread adds nothing). */
export const colorOptIn = (colored?: boolean): ColorOptInAttrs =>
  colored ? { "data-sui-color": "on" } : {};

/** Colour the whole document (sets or removes the attribute on <html>). No-op without a DOM. */
export const setDocumentColor = (on: boolean): void => {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (on) root.setAttribute(SUI_COLOR_ATTR, "on");
  else root.removeAttribute(SUI_COLOR_ATTR);
};

/** Whether the document is currently coloured. False without a DOM. */
export const documentColor = (): boolean =>
  typeof document !== "undefined" && document.documentElement.getAttribute(SUI_COLOR_ATTR) === "on";
