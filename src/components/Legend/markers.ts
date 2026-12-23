// The legend's point MARKERS: a shape per series, so a key tells series apart
// by shape as well as colour (a colour-blind reader, a greyscale print).
// Pure: each shape is one SVG path in a 10×10 box, centred on (5, 5).

/** A marker's shape. */
export type LegendMarker =
  | "circle"
  | "triangle"
  | "square"
  | "diamond"
  | "triangle-down"
  | "star"
  | "plus"
  | "pentagon";

/** Every marker, in the order a key hands them out (series 1 → circle). */
export const LEGEND_MARKERS: readonly LegendMarker[] = [
  "circle",
  "triangle",
  "square",
  "diamond",
  "triangle-down",
  "star",
  "plus",
  "pentagon",
];

/** The n-th marker (0-based), cycling past the eighth. */
export const legendMarkerAt = (index: number): LegendMarker =>
  LEGEND_MARKERS[((index % LEGEND_MARKERS.length) + LEGEND_MARKERS.length) % LEGEND_MARKERS.length];

/** Points of a regular polygon (or a star, with an inner radius) round (5, 5). */
const polygon = (points: number, outer: number, inner?: number, turn = -90): string => {
  const steps = inner === undefined ? points : points * 2;
  const at = (k: number): string => {
    const r = inner !== undefined && k % 2 === 1 ? inner : outer;
    const a = ((turn + (360 / steps) * k) * Math.PI) / 180;
    return `${(5 + r * Math.cos(a)).toFixed(2)} ${(5 + r * Math.sin(a)).toFixed(2)}`;
  };
  const corners = Array.from({ length: steps }, (_, k) => at(k));
  return `M${corners.join(" L")} Z`;
};

/** Each marker's path in a 10×10 box. */
export const LEGEND_MARKER_PATHS: Readonly<Record<LegendMarker, string>> = {
  circle: "M1 5 A4 4 0 1 0 9 5 A4 4 0 1 0 1 5 Z",
  triangle: polygon(3, 4.8, undefined, -90),
  square: "M1.5 1.5 H8.5 V8.5 H1.5 Z",
  diamond: polygon(4, 4.6, undefined, -90),
  "triangle-down": polygon(3, 4.8, undefined, 90),
  star: polygon(5, 5, 2.1, -90),
  plus: "M3.8 1 H6.2 V3.8 H9 V6.2 H6.2 V9 H3.8 V6.2 H1 V3.8 H3.8 Z",
  pentagon: polygon(5, 4.6, undefined, -90),
};
