// @vitest-environment node
// ============================================
// RateGauge geometry — the headless observation.
//
// Every number the SVG paints is decided here, so the shape can be read as a
// table without a browser. The tests PRINT that table as well as asserting on
// it: a gauge is one of those things where a wrong sign looks plausible in
// isolation and obviously wrong beside its neighbours.
// ============================================
import { describe, expect, it } from "vitest";
import {
  angleFor,
  THIN_RING_INNER,
  bandAt,
  bandRanges,
  cautionDegrees,
  BASELINE_NEEDLE_RADIUS,
  BRACKET_RADIUS,
  CAP_ARC_HALF_SPAN,
  CAP_STROKE_HALF,
  dotsCollide,
  RING_INNER,
  VALUE_NEEDLE_RADIUS,
  VIEW_HEIGHT,
  bracePath,
  braceCusp,
  braceRegime,
  BRACE_CUSP_DEPTH,
  BRACE_END_CURL,
  CALLOUT_PITCH,
  CENTER as CENTER_FOR_TEST,
  type Center,
  LABEL_X,
  capArc,
  clampedValue,
  gaugeGeometry,
  needleEndpoint,
  type Point,
  pointAt,
  ringArcPath,
  SECTOR_RADIUS,
  sectorPath,
  zoneOf,
  CORNER_BLOCKS,
  RING_OUTER,
  leaderConflicts,
  calloutModeFor,
  LABEL_LINE_HEIGHT,
  cornerRingFor,
  minLeadersWidth,
  leadersMinWidth,
  LEADERS_MIN_HEIGHT,
  CALLOUT_HYSTERESIS,
  leadersFitWidth,
  type CalloutMode,
} from "./geometry";

const DOMAIN: readonly [number, number] = [-30000, 30000];

/** Round to 3dp so a table prints without float noise. */
const round = (n: number) => Math.round(n * 1000) / 1000;

describe("angleFor", () => {
  it("puts the domain ends at the poles and the midpoint at 3 o'clock", () => {
    expect(angleFor(DOMAIN, 30000)).toBe(90);
    expect(angleFor(DOMAIN, -30000)).toBe(-90);
    expect(angleFor(DOMAIN, 0)).toBe(0);
  });

  it("is linear across the domain", () => {
    expect(angleFor(DOMAIN, 15000)).toBe(45);
    expect(angleFor(DOMAIN, -7500)).toBe(-22.5);
  });

  it("clamps beyond either end rather than sweeping past the poles", () => {
    expect(angleFor(DOMAIN, 999999)).toBe(90);
    expect(angleFor(DOMAIN, -999999)).toBe(-90);
  });

  it("reads a zero-width domain as the centre instead of NaN", () => {
    expect(angleFor([5, 5], 5)).toBe(0);
    expect(angleFor([5, 5], 9)).toBe(0);
  });

  // Peter's rule, 2026-09-16: break-even is ALWAYS the horizontal. The two
  // halves therefore carry different scales on an asymmetric domain, which is
  // the honest trade — one linear scale across the whole domain would put
  // break-even at an angle and make a tilted needle mean nothing in particular.
  it("puts zero at the horizontal on an asymmetric domain too", () => {
    expect(angleFor([-10000, 30000], 0)).toBe(0);
    expect(angleFor([-10000, 30000], 30000)).toBe(90);
    expect(angleFor([-10000, 30000], -10000)).toBe(-90);
  });

  it("gives each half its own scale", () => {
    // Half of the maximum is 45° whatever the minimum is...
    expect(angleFor([-10000, 30000], 15000)).toBe(45);
    expect(angleFor([-90000, 30000], 15000)).toBe(45);
    // ...and half of the minimum is −45° whatever the maximum is.
    expect(angleFor([-10000, 30000], -5000)).toBe(-45);
    expect(angleFor([-10000, 90000], -5000)).toBe(-45);
  });

  // The two halves are independent: the maximum alone scales the gain half and
  // the minimum alone scales the loss half. A domain that does not cross zero
  // therefore has one real half and one that nothing can reach.
  it("treats a missing half as zero-length rather than as a scale", () => {
    // Entirely above zero: nothing can be a loss, so nothing points down —
    // while the gain half is still scaled by the maximum, minimum or no.
    expect(angleFor([1000, 30000], -500)).toBe(0);
    expect(angleFor([1000, 30000], 15000)).toBe(45);
    expect(angleFor([1000, 30000], 30000)).toBe(90);
    // Entirely below zero: the mirror.
    expect(angleFor([-30000, -1000], 500)).toBe(0);
    expect(angleFor([-30000, -1000], -15000)).toBe(-45);
    expect(angleFor([-30000, -1000], -30000)).toBe(-90);
  });
});

describe("clampedValue", () => {
  it("reports the value the gauge actually drew", () => {
    expect(clampedValue(DOMAIN, 999999)).toBe(30000);
    expect(clampedValue(DOMAIN, -999999)).toBe(-30000);
    expect(clampedValue(DOMAIN, 1234)).toBe(1234);
  });
});

describe("pointAt", () => {
  it("inverts y exactly once — +90 degrees is UP the screen", () => {
    expect(pointAt({ cx: 10, cy: 50 }, 20, 0)).toEqual({ x: 30, y: 50 });
    const top = pointAt({ cx: 10, cy: 50 }, 20, 90);
    expect(round(top.x)).toBe(10);
    expect(round(top.y)).toBe(30);
    const bottom = pointAt({ cx: 10, cy: 50 }, 20, -90);
    expect(round(bottom.x)).toBe(10);
    expect(round(bottom.y)).toBe(70);
  });
});

describe("zoneOf", () => {
  it("splits at the ZERO angle, not at the horizontal", () => {
    expect(zoneOf(DOMAIN, 1)).toBe("positive");
    expect(zoneOf(DOMAIN, -1)).toBe("negative");
    // Exactly zero reads as positive — the zero line is the floor of the
    // upper zone, so a gauge parked at zero lights green rather than flickering.
    expect(zoneOf(DOMAIN, 0)).toBe("positive");
    // An asymmetric domain moves the split with the zero line.
    expect(zoneOf([-10000, 30000], -5000)).toBe("negative");
    expect(zoneOf([-10000, 30000], 5000)).toBe("positive");
  });
});

describe("bandRanges", () => {
  it("splits the ring in two at zero when no caution gain is named", () => {
    const ranges = bandRanges(DOMAIN);
    expect(ranges.map((r) => r.tone)).toEqual(["danger", "success"]);
    expect(ranges[0].from).toBe(-90);
    expect(ranges[1].to).toBe(90);
    expect(ranges[0].to).toBe(ranges[1].from);
  });

  it("splits the gain half again at the caution gain", () => {
    const ranges = bandRanges(DOMAIN, 12000);
    expect(ranges.map((r) => r.tone)).toEqual(["danger", "warning", "success"]);
    expect(ranges[1].from).toBe(angleFor(DOMAIN, 0));
    expect(ranges[1].to).toBe(angleFor(DOMAIN, 12000));
    expect(ranges[2].from).toBe(angleFor(DOMAIN, 12000));
  });

  it("leaves no gaps and no overlaps, whatever the threshold", () => {
    for (const caution of [undefined, 1, 12000, 29999, 30000, 99999]) {
      const ranges = bandRanges(DOMAIN, caution);
      expect(ranges[0].from).toBe(-90);
      expect(ranges[ranges.length - 1].to).toBe(90);
      for (let i = 1; i < ranges.length; i += 1) {
        expect(ranges[i].from).toBe(ranges[i - 1].to);
      }
    }
  });

  it("ignores a caution gain that is not a gain", () => {
    expect(bandRanges(DOMAIN, 0).map((r) => r.tone)).toEqual([
      "danger",
      "success",
    ]);
    expect(bandRanges(DOMAIN, -5000).map((r) => r.tone)).toEqual([
      "danger",
      "success",
    ]);
  });

  // A threshold past the top of the scale paints the whole gain half yellow
  // rather than emitting a green band nobody can reach.
  it("clamps a threshold past the domain and drops the empty band", () => {
    expect(bandRanges(DOMAIN, 99999).map((r) => r.tone)).toEqual([
      "danger",
      "warning",
    ]);
    expect(bandRanges(DOMAIN, 30000).map((r) => r.tone)).toEqual([
      "danger",
      "warning",
    ]);
  });
});

// A caution gain is often a SMALL one — 5% of a baseline of +$5,000/mo is
// +$250/mo, which on a ±$30k dial is three quarters of a degree. The band is
// drawn at whatever width it truly is: widening a thin one to make it visible
// would misreport the threshold, which is the one number this band exists to
// show.
describe("a thin caution band", () => {
  const THIN = 250;

  it("gets exactly the angle it is owed, with no minimum", () => {
    const ranges = bandRanges(DOMAIN, THIN);
    const sliver = ranges[1];
    expect(sliver.tone).toBe("warning");
    expect(sliver.to - sliver.from).toBeCloseTo(0.75, 6);
    expect(sliver.to).toBe(angleFor(DOMAIN, THIN));
  });

  it("still closes exactly onto the green above it", () => {
    const ranges = bandRanges(DOMAIN, THIN);
    expect(ranges[1].to).toBe(ranges[2].from);
    expect(ranges[2].to).toBe(90);
  });

  it("paints as a real sector rather than a degenerate path", () => {
    const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 150, caution: THIN });
    const sliver = g.bands.find((b) => b.tone === "warning");
    expect(sliver?.path).not.toBe("");
    expect(sliver?.path).not.toMatch(/NaN/);
    // Four corners and a close: a sliver is the same shape as a wide band.
    expect(sliver?.path).toMatch(/^M .* A .* L .* A .* Z$/);
  });

  it("lights when the needle is parked inside it", () => {
    const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 150, caution: THIN });
    expect(g.tone).toBe("warning");
    expect(g.bands.filter((b) => b.lit).map((b) => b.tone)).toEqual(["warning"]);
    // ...and only just: a hair above the threshold is already the green.
    const past = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 251, caution: THIN });
    expect(past.tone).toBe("success");
  });
});

describe("cautionDegrees", () => {
  // The figure Peter asked to be able to set directly: a caution gain of
  // domainMax × 10/90 puts exactly ten degrees of ring in the warning tone.
  it("reads exactly ten degrees for the ten-degree fixture", () => {
    const tenDegrees = (DOMAIN[1] * 10) / 90;
    expect(cautionDegrees(DOMAIN, tenDegrees)).toBeCloseTo(10, 9);
  });

  it("is zero when there is no caution band", () => {
    expect(cautionDegrees(DOMAIN)).toBe(0);
    expect(cautionDegrees(DOMAIN, 0)).toBe(0);
    expect(cautionDegrees(DOMAIN, -100)).toBe(0);
  });

  it("scales with the DOMAIN, not with the rate", () => {
    // The same rate is a hairline on a wide dial and a slab on a narrow one,
    // which is the whole reason this question is worth asking in degrees.
    expect(cautionDegrees([-30000, 30000], 250)).toBeCloseTo(0.75, 9);
    expect(cautionDegrees([-1000, 1000], 250)).toBeCloseTo(22.5, 9);
  });

  it("tops out at the whole gain half", () => {
    expect(cautionDegrees(DOMAIN, 99999)).toBe(90);
  });
});

describe("bandAt", () => {
  it("reads the band the needle stands in", () => {
    expect(bandAt(DOMAIN, 4000, 12000)).toBe("warning");
    expect(bandAt(DOMAIN, 20000, 12000)).toBe("success");
    expect(bandAt(DOMAIN, -1, 12000)).toBe("danger");
  });

  it("is half-open upward: exactly caution IS caution", () => {
    expect(bandAt(DOMAIN, 12000, 12000)).toBe("success");
    expect(bandAt(DOMAIN, 0, 12000)).toBe("warning");
    expect(bandAt(DOMAIN, 0)).toBe("success");
  });

  it("catches both poles", () => {
    expect(bandAt(DOMAIN, 999999, 12000)).toBe("success");
    expect(bandAt(DOMAIN, -999999, 12000)).toBe("danger");
  });
});

describe("ringArcPath", () => {
  it("draws each zone as an annular band between the two radii", () => {
    const upper = ringArcPath({ cx: 0, cy: 0 }, 40, 50, 0, 90);
    expect(upper.startsWith("M ")).toBe(true);
    expect(upper.endsWith("Z")).toBe(true);
    expect(upper).not.toMatch(/NaN/);
  });

  it("emits nothing for a zero-length sweep", () => {
    expect(ringArcPath({ cx: 0, cy: 0 }, 40, 50, 30, 30)).toBe("");
  });
});

describe("needleEndpoint", () => {
  it("runs from the pivot out to the given radius at the value's angle", () => {
    const tip = needleEndpoint({ cx: 20, cy: 60 }, 40, DOMAIN, 0);
    expect(round(tip.x)).toBe(60);
    expect(round(tip.y)).toBe(60);
  });

  it("caps the tip with an arc concentric with the ring, not a straight line", () => {
    const tip = needleEndpoint({ cx: 0, cy: 0 }, 40, DOMAIN, 0);
    // The cap is an arc command at the needle's own radius.
    expect(tip.capArc).toMatch(/^M .* A 40 40 /);
  });

  // The cap is narrow, and at small sizes it will read as a straight tip mark.
  // What matters is that the GEOMETRY is a real arc — its sagitta is nonzero,
  // so the same gauge blown up shows the curvature instead of having to be
  // re-cut later. A chord would have a sagitta of exactly zero at every size.
  it("is a real arc, however straight it looks small", () => {
    const tip = needleEndpoint({ cx: 0, cy: 0 }, VALUE_NEEDLE_RADIUS, DOMAIN, 0);
    const sagitta =
      VALUE_NEEDLE_RADIUS *
      (1 - Math.cos((CAP_ARC_HALF_SPAN * Math.PI) / 180));
    expect(sagitta).toBeGreaterThan(0);
    expect(tip.capArc).toMatch(/ A /);
  });
});

describe("capArc", () => {
  it("spans halfSpan degrees either side of the needle's angle, on the circle", () => {
    const center = { cx: 0, cy: 0 };
    const path = capArc(center, 40, 0, 6);
    const start = pointAt(center, 40, 6);
    const end = pointAt(center, 40, -6);
    // Starts at the counter-clockwise end and sweeps clockwise to the other.
    expect(path).toContain(`M ${start.x} ${start.y}`);
    expect(path).toContain(`${end.x} ${end.y}`);
    // Both endpoints are ON the circle of that radius.
    expect(round(Math.hypot(start.x, start.y))).toBe(40);
    expect(round(Math.hypot(end.x, end.y))).toBe(40);
  });

  it("sweeps the short way round, in the screen-clockwise direction", () => {
    // arcFlags: large-arc 0, sweep 1 (decreasing angle = clockwise on screen).
    expect(capArc({ cx: 0, cy: 0 }, 40, 0, 6)).toMatch(/A 40 40 0 0 1 /);
  });

  it("emits nothing for a zero span", () => {
    expect(capArc({ cx: 0, cy: 0 }, 40, 0, 0)).toBe("");
  });
});

describe("clearance between the needle and the ring", () => {
  // A clock hand that touches its own dial reads as stuck to it. The cap lives
  // INSIDE that clearance rather than hugging the band — clearance wins.
  it("leaves a visible gap between the cap's outer edge and the ring", () => {
    const capOuterEdge = VALUE_NEEDLE_RADIUS + CAP_STROKE_HALF;
    expect(RING_INNER - capOuterEdge).toBeGreaterThan(3);
  });

  it("keeps the whole cap arc off the ring — it is concentric, so it cannot drift", () => {
    // Every point of the cap is at one radius, which is what makes the
    // clearance a single subtraction rather than a per-angle check.
    expect(VALUE_NEEDLE_RADIUS + CAP_STROKE_HALF).toBeLessThan(RING_INNER);
  });
});

describe("terminal dots", () => {
  const dots = (baseline: number, value: number) =>
    Object.fromEntries(
      gaugeGeometry({ domain: DOMAIN, baseline, value }).callouts.map((c) => [
        c.id,
        c.showDot,
      ]),
    );

  // The needle callouts are anchored on the ring's OUTER EDGE, which they do
  // not name — a dot there reads as a blemish on the band.
  it("drops the dots that sit on the ring band", () => {
    expect(dots(5000, 23000).value).toBe(false);
    expect(dots(5000, 23000).baseline).toBe(false);
    expect(dots(5000, -8833).value).toBe(false);
  });

  // The delta's anchor IS the middle of the bracket, so its dot is that
  // bracket's terminal rather than damage to it.
  // The delta's dot went when the bracket became a brace: a brace's CUSP is
  // already a terminal, so a dot on it is a second terminal on one leader.
  it("drops the delta's dot too — the brace's cusp is its terminal", () => {
    expect(dots(5000, 23000).delta).toBe(false);
    expect(dots(5000, -8833).delta).toBe(false);
  });

  it("anchors the delta's leader on the cusp's tip", () => {
    const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 23000 });
    const delta = g.callouts.find((c) => c.id === "delta");
    const apex = pointAt(
      CENTER_FOR_TEST,
      BRACKET_RADIUS + BRACE_CUSP_DEPTH,
      (g.baselineAngle + g.valueAngle) / 2,
    );
    expect(delta?.anchor).toEqual(apex);
    expect(g.brace).toContain(`${apex.x} ${apex.y}`);
  });

  it("drops a dot that would land on another callout's dot", () => {
    const a = { x: 100, y: 100 };
    expect(dotsCollide(a, { x: 102, y: 100 })).toBe(true);
    expect(dotsCollide(a, { x: 106, y: 100 })).toBe(false);
  });

  it("drops the collapsed row's dot too — it is on the ring like the others", () => {
    expect(dots(5000, 5000).valueAndBaseline).toBe(false);
  });
});

describe("the cap clears the baseline needle", () => {
  // A cap wide enough to look curved spans far more than the angle between two
  // nearly-equal needles, so it cannot be kept off the baseline by narrowing
  // it. The baseline needle stops short of the cap's circle instead.
  it("keeps the baseline needle inside the circle the cap occupies", () => {
    expect(BASELINE_NEEDLE_RADIUS).toBeLessThan(
      VALUE_NEEDLE_RADIUS - CAP_STROKE_HALF,
    );
  });

  it("cannot reach the brace either — they live at different radii", () => {
    const near = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 5500 });
    // Every cap point is at the value needle's radius; the brace is outside
    // the ring. The two can never meet, whatever the delta.
    expect(VALUE_NEEDLE_RADIUS).toBeLessThan(BRACKET_RADIUS);
    expect(near.valueTip.capArc).not.toBe("");
  });
});

describe("sectorPath", () => {
  it("fills the sector from the pivot between the two given angles", () => {
    const sector = sectorPath({ cx: 0, cy: 0 }, 30, 0, 45);
    expect(sector).toMatch(/^M 0 0 L/);
    expect(sector.endsWith("Z")).toBe(true);
  });

  it("emits nothing for a zero-width sector", () => {
    expect(sectorPath({ cx: 0, cy: 0 }, 30, 0, 0)).toBe("");
  });
});

describe("the delta sector", () => {
  const sectorOf = (baseline: number, value: number) =>
    gaugeGeometry({ domain: DOMAIN, baseline, value }).deltaSector;

  // It shades the same angular range the bracket spans — it IS the delta,
  // drawn as an area instead of as a line outside the ring.
  it("spans baseline to value, not zero to baseline", () => {
    const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 23000 });
    const start = pointAt(CENTER_FOR_TEST, SECTOR_RADIUS, g.baselineAngle);
    const end = pointAt(CENTER_FOR_TEST, SECTOR_RADIUS, g.valueAngle);
    expect(g.deltaSector).toContain(`L ${start.x} ${start.y}`);
    expect(g.deltaSector).toContain(`${end.x} ${end.y}`);
  });

  it("is present below the baseline too, sweeping the other way", () => {
    expect(sectorOf(5000, -8833)).not.toBe("");
  });

  it("has zero width when the value sits on the baseline", () => {
    expect(sectorOf(5000, 5000)).toBe("");
  });

  it("does not care where zero is — a baseline AT zero still shades a delta", () => {
    expect(sectorOf(0, 12000)).not.toBe("");
  });
});

describe("bracePath", () => {
  const center = { cx: 0, cy: 0 };

  it("is ONE stroke: curl, arc, cusp, arc, curl", () => {
    const brace = bracePath(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    expect(brace).not.toMatch(/NaN/);
    // One move-to — a brace is a single continuous stroke, unlike the bracket
    // it replaced, which was an arc plus two detached end caps.
    expect((brace.match(/M /g) ?? []).length).toBe(1);
    // Two arcs either side of two cubics that meet at the cusp.
    expect((brace.match(/ A /g) ?? []).length).toBe(2);
    expect((brace.match(/ C /g) ?? []).length).toBe(2);
  });

  it("puts the cusp's apex one cusp-depth beyond the radius, at the midpoint", () => {
    const brace = bracePath(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    const apex = pointAt(center, 60 + BRACE_CUSP_DEPTH, 25);
    expect(brace).toContain(`${apex.x} ${apex.y}`);
    expect(round(Math.hypot(apex.x, apex.y))).toBe(60 + BRACE_CUSP_DEPTH);
  });

  // Tight quarter-turns, the serifs of a typographic brace — not radial ticks.
  it("starts and ends on curls that carry past the arm and hook inside it", () => {
    const brace = bracePath(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    const [, startX, startY] = /^M (\S+) (\S+)/.exec(brace) ?? [];
    const tipRadius = Math.hypot(Number(startX), Number(startY));
    // The tip finishes INSIDE the brace circle, by about the curl's diameter.
    expect(tipRadius).toBeLessThan(60);
    expect(60 - tipRadius).toBeGreaterThan(BRACE_END_CURL);
    expect(60 - tipRadius).toBeLessThan(BRACE_END_CURL * 2.5);
    // A curl is a curve, so each end is a quadratic rather than a line.
    expect((brace.match(/ Q /g) ?? []).length).toBe(2);
    expect(brace).not.toMatch(/ L /);
  });

  // A lone cusp at this width is a chevron, not a brace — it was tried and read
  // as a mark of its own. Below the arms' floor there is simply no brace.
  it("draws nothing at all when the delta is too tiny for arms", () => {
    expect(bracePath(center, 60, 24.4, 25.6, BRACE_CUSP_DEPTH)).toBe("");
  });

  it("sweeps the other way below the baseline without inverting the cusp", () => {
    const brace = bracePath(center, 60, 40, 10, BRACE_CUSP_DEPTH);
    const apex = pointAt(center, 60 + BRACE_CUSP_DEPTH, 25);
    expect(brace).toContain(`${apex.x} ${apex.y}`);
  });

  it("emits nothing when the two needles coincide", () => {
    expect(bracePath(center, 60, 25, 25, BRACE_CUSP_DEPTH)).toBe("");
  });
});

// Every point the brace draws has to lie BETWEEN the two needles. The curls
// used to poke out past them, which read as the brace belonging to something
// wider than the delta it measures. The budget is spent from the outside in:
// curls first to go, then arms, and the cusp last — without it there is no
// brace at all.
describe("the brace stays inside the needles", () => {
  const center = { cx: 0, cy: 0 };
  const RADIUS = 60;

  /**
   * Every point a path command lands on or is steered by, as an angle in math
   * degrees. Parsed per command rather than by scraping number pairs: an arc's
   * `A rx ry rot large sweep x y` would otherwise read its two RADII as a
   * coordinate, which is how this test first "failed" against a correct path.
   */
  const anglesOf = (d: string, about: Center = { cx: 0, cy: 0 }): number[] => {
    const out: number[] = [];
    const push = (x: number, y: number) =>
      out.push((Math.atan2(-(y - about.cy), x - about.cx) * 180) / Math.PI);
    for (const part of d.matchAll(/([MLQCA])((?:\s+-?[\d.e-]+)+)/g)) {
      const nums = part[2].trim().split(/\s+/).map(Number);
      if (part[1] === "A") push(nums[5], nums[6]);
      else for (let i = 0; i + 1 < nums.length; i += 2) push(nums[i], nums[i + 1]);
    }
    return out;
  };

  const staysInside = (from: number, to: number) => {
    const low = Math.min(from, to);
    const high = Math.max(from, to);
    for (const angle of anglesOf(bracePath(center, RADIUS, from, to, BRACE_CUSP_DEPTH))) {
      expect(angle).toBeGreaterThanOrEqual(low - 0.001);
      expect(angle).toBeLessThanOrEqual(high + 0.001);
    }
  };

  it("picks the full brace when the span can pay for curls, arms and cusp", () => {
    expect(braceRegime(RADIUS, 10, 64)).toBe("full");
    staysInside(10, 64);
    staysInside(64, 10);
  });

  it("drops the curls first when the span cannot pay for them", () => {
    // 16° of span: arms and cusp fit, curls do not.
    expect(braceRegime(RADIUS, 17, 33)).toBe("arms");
    const brace = bracePath(center, RADIUS, 17, 33, BRACE_CUSP_DEPTH);
    expect(brace).not.toMatch(/ Q /);
    expect((brace.match(/ A /g) ?? []).length).toBe(2);
    staysInside(17, 33);
    staysInside(33, 17);
  });

  it("draws no brace at all when there is no arm left either", () => {
    expect(braceRegime(RADIUS, 24.4, 25.6)).toBe("none");
    expect(bracePath(center, RADIUS, 24.4, 25.6, BRACE_CUSP_DEPTH)).toBe("");
  });

  // The delta still has its callout — only the brace goes. The leader starts
  // on the brace circle instead of on a cusp tip, and routes as it always does.
  it("keeps the delta's leader when the brace is dropped, starting on the circle", () => {
    const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 5500 });
    expect(g.brace).toBe("");
    const delta = g.callouts.find((c) => c.id === "delta");
    expect(delta).toBeDefined();
    const onCircle = pointAt(
      CENTER_FOR_TEST,
      BRACKET_RADIUS,
      (g.baselineAngle + g.valueAngle) / 2,
    );
    expect(delta?.anchor).toEqual(onCircle);
    // Still a full leader: out, across, and into the shared label column.
    expect(delta?.points.length).toBeGreaterThanOrEqual(3);
    expect(delta?.labelX).toBe(LABEL_X);
  });

  it("puts the delta's leader back on the cusp as soon as a brace is drawn", () => {
    const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 23000 });
    const delta = g.callouts.find((c) => c.id === "delta");
    const apex = pointAt(
      CENTER_FOR_TEST,
      BRACKET_RADIUS + BRACE_CUSP_DEPTH,
      (g.baselineAngle + g.valueAngle) / 2,
    );
    expect(delta?.anchor).toEqual(apex);
  });

  it("spends the budget from the outside in as the span closes", () => {
    const regimes = [54, 22, 16, 12, 1.2].map((span) =>
      braceRegime(RADIUS, 25 - span / 2, 25 + span / 2),
    );
    expect(regimes).toEqual(["full", "full", "arms", "none", "none"]);
  });

  it("holds for the real dial, above and below the baseline", () => {
    for (const value of [23000, -8833, 9000]) {
      const g = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value });
      const low = Math.min(g.baselineAngle, g.valueAngle);
      const high = Math.max(g.baselineAngle, g.valueAngle);
      for (const angle of anglesOf(g.brace, CENTER_FOR_TEST)) {
        expect(angle).toBeGreaterThanOrEqual(low - 0.001);
        expect(angle).toBeLessThanOrEqual(high + 0.001);
      }
    }
  });

  // The sharpness, measured rather than eyeballed. Each half has to arrive at
  // the tip travelling nearly straight out along the apex's own radial line —
  // from opposite sides — or the meeting point is a rounded lobe instead of a
  // spike. This is the assertion that would fail if the control points drifted
  // back out toward the apex's shoulders.
  it("arrives at the apex within a few degrees of radial, from both sides", () => {
    const cusp = braceCusp(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    const outward = pointAt(center, 1, cusp.mid);
    const angleTo = (from: Point) => {
      const dx = cusp.apex.x - from.x;
      const dy = cusp.apex.y - from.y;
      const dot = (dx * outward.x + dy * outward.y) / Math.hypot(dx, dy);
      return (Math.acos(Math.min(1, Math.max(-1, dot))) * 180) / Math.PI;
    };
    // Not zero: a control exactly on the midline would give a needle with
    // straight flanks. A small angle keeps the flanks concave and the tip
    // sharp — the two tangents close on roughly a 25° V.
    expect(angleTo(cusp.liftA)).toBeLessThan(20);
    expect(angleTo(cusp.liftB)).toBeLessThan(20);
    expect(angleTo(cusp.liftA) + angleTo(cusp.liftB)).toBeLessThan(30);
    // ...and from OPPOSITE sides, so the tangents nearly reverse at the tip.
    const sideOf = (p: Point) =>
      Math.sign((cusp.apex.x - p.x) * outward.y - (cusp.apex.y - p.y) * outward.x);
    expect(sideOf(cusp.liftA)).not.toBe(sideOf(cusp.liftB));
  });

  it("keeps the controls inside the apex, so the flanks stay concave", () => {
    const cusp = braceCusp(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    const liftRadius = Math.hypot(cusp.liftA.x, cusp.liftA.y);
    expect(liftRadius).toBeGreaterThan(60);
    expect(liftRadius).toBeLessThan(60 + BRACE_CUSP_DEPTH * 0.7);
  });

  // Concavity, measured: each flank's midpoint has to fall on the ARC side of
  // the straight line from its shoulder to the apex. A flank that bulged the
  // other way would be the rounded lobe this shape exists not to be.
  it("bows each flank toward the arc rather than away from it", () => {
    const cusp = braceCusp(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    const midOfCubic = (p0: Point, p1: Point, p2: Point, p3: Point) => ({
      x: (p0.x + 3 * p1.x + 3 * p2.x + p3.x) / 8,
      y: (p0.y + 3 * p1.y + 3 * p2.y + p3.y) / 8,
    });
    for (const flank of [
      [cusp.baseA, cusp.shoulderA, cusp.liftA, cusp.apex],
      [cusp.baseB, cusp.shoulderB, cusp.liftB, cusp.apex],
    ] as const) {
      const belly = midOfCubic(flank[0], flank[1], flank[2], flank[3]);
      const chordMid = {
        x: (flank[0].x + flank[3].x) / 2,
        y: (flank[0].y + flank[3].y) / 2,
      };
      // Closer to the centre than the straight chord would be = bowed inward.
      expect(Math.hypot(belly.x, belly.y)).toBeLessThan(
        Math.hypot(chordMid.x, chordMid.y),
      );
    }
  });

  it("keeps the cusp narrow against the arms it joins", () => {
    const cusp = braceCusp(center, 60, 10, 40, BRACE_CUSP_DEPTH);
    // The arms sweep 15 degrees each; the cusp takes a third of one.
    expect(cusp.halfSpan).toBeLessThan(15 / 2);
  });
});

/** Do two segments [a,b] and [c,d] properly cross? */
const segmentsCross = (a: Point, b: Point, c: Point, d: Point): boolean => {
  const side = (p: Point, q: Point, r: Point) =>
    (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  const d1 = side(a, b, c);
  const d2 = side(a, b, d);
  const d3 = side(c, d, a);
  const d4 = side(c, d, b);
  return d1 * d2 < 0 && d3 * d4 < 0;
};

/** Every segment of every leader, paired against every other leader's. */
const anyLeadersCross = (
  leaders: readonly (readonly Point[])[],
): boolean => {
  for (let i = 0; i < leaders.length; i += 1) {
    for (let j = i + 1; j < leaders.length; j += 1) {
      for (let m = 0; m + 1 < leaders[i].length; m += 1) {
        for (let n = 0; n + 1 < leaders[j].length; n += 1) {
          const crossed = segmentsCross(
            leaders[i][m],
            leaders[i][m + 1],
            leaders[j][n],
            leaders[j][n + 1],
          );
          if (crossed) return true;
        }
      }
    }
  }
  return false;
};

describe("callout placement", () => {
  const place = (baseline: number, value: number) =>
    gaugeGeometry({ domain: DOMAIN, baseline, value }).callouts;

  it("orders the rows by their anchors, top to bottom", () => {
    expect(place(5000, 23000).map((c) => c.id)).toEqual([
      "value",
      "delta",
      "baseline",
    ]);
    expect(place(5000, -8833).map((c) => c.id)).toEqual([
      "baseline",
      "delta",
      "value",
    ]);
  });

  it("keeps every pair of rows at least one pitch apart", () => {
    // Needles a whisker apart: the anchors nearly coincide, the rows must not.
    const rows = place(5000, 5400);
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i].y - rows[i - 1].y).toBeGreaterThanOrEqual(
        CALLOUT_PITCH - 0.001,
      );
    }
  });

  it("never lets two leaders cross, however close the needles are", () => {
    const situations: readonly (readonly [number, number])[] = [
      [5000, 23000],
      [5000, -8833],
      [5000, 5400],
      [5000, 4600],
      [5000, 30000],
      [5000, -30000],
      [0, 12000],
      [-20000, 25000],
    ];
    for (const [baseline, value] of situations) {
      const leaders = place(baseline, value).map((c) => c.points);
      expect(anyLeadersCross(leaders)).toBe(false);
    }
  });

  it("stays centred on its anchors — the mean displacement is ~0", () => {
    // A spread that does not hit the viewBox's edges: the group is shifted
    // back by exactly the mean push, so it sits on the marks it names. The
    // clamped case is the next test's business, not this one's.
    const rows = place(5000, 12000);
    const displacement = rows.reduce((sum, c) => sum + (c.y - c.naturalY), 0);
    expect(Math.abs(displacement / rows.length)).toBeLessThan(0.001);
  });

  it("keeps every row inside the viewBox even when the anchors are extreme", () => {
    for (const rows of [place(5000, 30000), place(5000, -30000)]) {
      for (const row of rows) {
        expect(row.y).toBeGreaterThan(0);
        expect(row.y).toBeLessThan(VIEW_HEIGHT);
      }
    }
  });

  // The crowding relief this replaced (lengthening one stub when two anchors
  // nearly coincide) separated the elbows but let a long stub cut across a
  // neighbour's leader. A common turn circle separates them by construction:
  // every leader stops being radial at the same radius, so the turn points
  // keep the anchors' angular order however close the needles get.
  // Peter, 2026-09-24: leaders are ORTHOGONAL past the stub — radial stub,
  // then (if the row moved) a vertical channel, then the run. Each stub ends
  // ON ITS OWN RAY, somewhere between MIN_STUB past its anchor and the turn
  // circle, so exits near a pole can be spread apart without a bend.
  it("ends every stub on its own ray, no further out than the turn circle", () => {
    const rows = place(5000, 5400);
    for (const row of rows) {
      const [anchor, exit] = row.points;
      const r = Math.hypot(exit.x - CENTER_FOR_TEST.cx, exit.y - CENTER_FOR_TEST.cy);
      const ra = Math.hypot(anchor.x - CENTER_FOR_TEST.cx, anchor.y - CENTER_FOR_TEST.cy);
      expect(r).toBeLessThanOrEqual(RING_OUTER * (74 / 64) + 12 + 0.01);
      expect(r).toBeGreaterThan(ra);
      const bearing = (p: Point) => Math.atan2(CENTER_FOR_TEST.cy - p.y, p.x - CENTER_FOR_TEST.cx);
      expect(bearing(exit)).toBeCloseTo(bearing(anchor), 5);
    }
  });

  it("is orthogonal past the stub", () => {
    for (const [baseline, value] of [[5000, 23000], [5000, -8833], [0, 12000]] as const) {
      for (const row of place(baseline, value)) {
        for (let i = 1; i + 1 < row.points.length; i += 1) {
          const [p, q] = [row.points[i], row.points[i + 1]];
          expect(p.x === q.x || Math.abs(p.y - q.y) < 1e-9).toBe(true);
        }
      }
    }
  });

  it("keeps the turn points in the anchors' own angular order", () => {
    const rows = place(5000, 23000);
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i].angle).toBeLessThan(rows[i - 1].angle);
    }
  });

  it("collapses to ONE row naming both when the value sits on the baseline", () => {
    const rows = place(5000, 5000);
    expect(rows.map((c) => c.id)).toEqual(["valueAndBaseline"]);
  });

  it("runs every leader out to the same label column", () => {
    for (const row of place(5000, 23000)) {
      expect(row.labelX).toBe(place(5000, 23000)[0].labelX);
      const last = row.points[row.points.length - 1];
      expect(last.y).toBe(row.y);
    }
  });
});

describe("the canvas", () => {
  const read = (box?: { width: number; height: number }) =>
    gaugeGeometry({
      domain: DOMAIN,
      baseline: 5000,
      value: 23000,
      labels: ["SCENARIO A", "+$18,000/MO", "BASELINE"],
      box,
    });

  it("cuts tight to the content when nothing imposes a size", () => {
    const g = read();
    // Left edge: the pivot is the D's leftmost point, so only the margin.
    expect(g.metrics.center.cx).toBe(4);
    // Vertically the dial is centred on its own extent, top and bottom equal.
    expect(g.metrics.center.cy).toBe(g.metrics.outerExtent + 4);
    expect(g.metrics.viewHeight).toBe((g.metrics.outerExtent + 4) * 2);
    // Right edge: the label column, its text, and the margin. Nothing spare.
    expect(g.metrics.viewWidth).toBe(
      g.metrics.textX + g.metrics.labelWidth + 4,
    );
    expect(g.metrics.ringOuter).toBe(64);
  });

  it("takes the box it is given, at one unit per pixel", () => {
    const g = read({ width: 540, height: 850 });
    expect(g.viewBox).toBe("0 0 540 850");
    expect(g.metrics.viewWidth).toBe(540);
    expect(g.metrics.viewHeight).toBe(850);
  });

  // The point of the exercise: a 540×850 card should draw a BIG dial, not a
  // default-sized one floating in the middle of a scaled-up canvas.
  it("grows the dial to the box's limiting dimension", () => {
    const g = read({ width: 540, height: 850 });
    expect(g.metrics.ringOuter).toBeGreaterThan(64 * 3);
    // Whichever budget bound it, the content still fits inside the box.
    expect(g.metrics.center.cy + g.metrics.outerExtent).toBeLessThanOrEqual(850);
    expect(g.metrics.textX + g.metrics.labelWidth).toBeLessThanOrEqual(540);
  });

  // The dial is sized first and the column takes the slack, so a box with
  // width to spare spends it on words rather than on dead space — but only
  // when the words actually want it. A column wider than its text is just
  // dead space under another name.
  it("widens the label column into width the dial did not need", () => {
    const long = (box?: { width: number; height: number }) =>
      gaugeGeometry({
        domain: DOMAIN,
        baseline: 5000,
        value: 23000,
        labels: ["BOOKKEEPING RETAINER · NORTHERN", "+$18,000/MO", "BASELINE"],
        box,
      });
    // Unmeasured, the column is capped so a long name cannot squeeze the dial.
    expect(long().metrics.labelWidth).toBe(124);
    // Measured and height-bound, the leftover width goes to the name.
    const tall = long({ width: 540, height: 400 });
    expect(tall.metrics.labelWidth).toBeGreaterThan(124);
    expect(tall.metrics.textX + tall.metrics.labelWidth).toBeLessThanOrEqual(540);
  });

  // The Hourly board's own regression (Peter, 2026-09-17): a 420×580 card, a
  // COLLAPSED callout ("Scenario = Baseline") and a line-two sentence
  // ("$69.6k/yr over breakeven") longer than the collapsed name itself. The
  // ring used to be sized against a capped guess of the column's width, grew
  // into the space the column actually needed, and left less than either line
  // wanted — even though the box had room for both, as this box does.
  it("fits both the collapsed callout and a long line-two sentence in a tight card", () => {
    const labels = [
      "Scenario = Baseline",
      "$69.6k/yr over breakeven",
      "at breakeven",
    ] as const;
    const g = gaugeGeometry({
      domain: DOMAIN,
      baseline: 5000,
      value: 5000,
      labels,
      box: { width: 420, height: 580 },
    });
    const widest = Math.max(...labels.map((text) => text.length * 7.3));
    // The column is cut to the longest word it actually carries, not to a
    // ceiling that assumed every callout's words were shorter than this one.
    expect(g.metrics.labelWidth).toBeGreaterThanOrEqual(widest);
    expect(g.metrics.textX + g.metrics.labelWidth).toBeLessThanOrEqual(
      g.metrics.viewWidth,
    );
  });

  it("does not make the column wider than its own text wants", () => {
    const tall = read({ width: 900, height: 400 });
    // The longest label is 11 characters; the column stops there rather than
    // running on to the edge.
    expect(tall.metrics.labelWidth).toBeLessThan(120);
  });

  it("never widens the column at the dial's expense", () => {
    const withShortLabels = gaugeGeometry({
      domain: DOMAIN,
      baseline: 5000,
      value: 23000,
      labels: ["A", "B", "C"],
      box: { width: 540, height: 850 },
    });
    const withLongLabels = read({ width: 540, height: 850 });
    // Both are bound by the same budget, so the dial is the same size
    // whatever the words are — the column absorbs the difference.
    expect(withShortLabels.metrics.ringOuter).toBeCloseTo(
      withLongLabels.metrics.ringOuter,
      9,
    );
  });

  it("keeps the ANNOTATION fixed while the dial grows", () => {
    const small = read();
    const large = read({ width: 540, height: 850 });
    // The gap from the outermost mark to the label column, and the column's
    // own width, are the same number of units at both sizes — so at one unit
    // per pixel they are the same size on screen.
    expect(large.metrics.labelX - large.metrics.outerExtent).toBe(
      small.metrics.labelX - small.metrics.outerExtent,
    );
    expect(large.metrics.labelWidth).toBe(small.metrics.labelWidth);
    expect(large.metrics.textX - large.metrics.labelX).toBe(
      small.metrics.textX - small.metrics.labelX,
    );
    // The stub a leader runs out along is fixed too.
    expect(large.metrics.turn - large.metrics.brace).toBe(
      small.metrics.turn - small.metrics.brace,
    );
  });

  it("keeps the dial's own proportions while it grows", () => {
    const small = read();
    const large = read({ width: 540, height: 850 });
    const ratio = (m: typeof small.metrics) => m.ringInner / m.ringOuter;
    expect(ratio(large.metrics)).toBeCloseTo(ratio(small.metrics), 9);
  });

  it("lets a narrow box bind on width and a short one on height", () => {
    const wide = read({ width: 1200, height: 300 });
    const tall = read({ width: 300, height: 1200 });
    expect(wide.metrics.center.cy + wide.metrics.outerExtent).toBeLessThanOrEqual(300);
    expect(tall.metrics.textX + tall.metrics.labelWidth).toBeLessThanOrEqual(300);
  });

  it("never lets a label run past the right edge", () => {
    for (const box of [undefined, { width: 540, height: 850 }, { width: 300, height: 300 }]) {
      const g = read(box);
      for (const callout of g.callouts) {
        expect(callout.textX + g.metrics.labelWidth).toBeLessThanOrEqual(
          g.metrics.viewWidth,
        );
      }
    }
  });

  it("still routes all three brace regimes inside a measured box", () => {
    const box = { width: 540, height: 850 };
    const at = (value: number) =>
      gaugeGeometry({ domain: DOMAIN, baseline: 5000, value, box });
    expect(at(23000).brace).not.toBe("");
    expect(at(5500).brace).toBe("");
    expect(at(5000).callouts.map((c) => c.id)).toEqual(["valueAndBaseline"]);
  });
});

describe("gaugeGeometry — the printed table", () => {
  const cases = [
    { name: "above baseline (mockup 1)", baseline: 5000, value: 23000 },
    { name: "below baseline (mockup 2)", baseline: 5000, value: -8833 },
    { name: "at the upper clamp", baseline: 5000, value: 999999 },
    { name: "at the lower clamp", baseline: 5000, value: -999999 },
    { name: "equal to baseline", baseline: 5000, value: 5000 },
    { name: "baseline at zero", baseline: 0, value: 12000 },
  ] as const;

  it("prints one row per situation", () => {
    const rows = cases.map((c) => {
      const g = gaugeGeometry({
        domain: DOMAIN,
        baseline: c.baseline,
        value: c.value,
      });
      return {
        case: c.name,
        valueAngle: round(g.valueAngle),
        baselineAngle: round(g.baselineAngle),
        zeroAngle: round(g.zeroAngle),
        zone: g.zone,
        delta: g.delta,
        labels: g.callouts.map((c) => `${c.id}@${round(c.y)}`).join(" > "),
        stubs: g.callouts.map((c) => round(c.stub)).join(","),
      };
    });
    // eslint-disable-next-line no-console
    console.table(rows);
    expect(rows).toHaveLength(cases.length);
  });

  it("reads the two mockups exactly", () => {
    const above = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 23000 });
    expect(above.zone).toBe("positive");
    expect(above.delta).toBe(18000);
    expect(above.valueAngle).toBeGreaterThan(above.baselineAngle);
    expect(above.callouts.map((c) => c.id)).toEqual([
      "value",
      "delta",
      "baseline",
    ]);
    expect(above.brace).not.toBe("");
    expect(above.deltaSector).not.toBe("");

    const below = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: -8833 });
    expect(below.zone).toBe("negative");
    expect(below.delta).toBe(-13833);
    expect(below.valueAngle).toBeLessThan(below.baselineAngle);
    expect(below.callouts.map((c) => c.id)).toEqual([
      "baseline",
      "delta",
      "value",
    ]);
  });

  it("reports the delta against the value the gauge DREW, so a clamp cannot lie", () => {
    const clamped = gaugeGeometry({
      domain: DOMAIN,
      baseline: 5000,
      value: 999999,
    });
    expect(clamped.delta).toBe(25000);
    expect(clamped.valueAngle).toBe(90);
  });

  it("degenerates safely when the value sits on the baseline", () => {
    const flat = gaugeGeometry({ domain: DOMAIN, baseline: 5000, value: 5000 });
    expect(flat.delta).toBe(0);
    expect(flat.brace).toBe("");
    expect(flat.callouts.map((c) => c.id)).toEqual(["valueAndBaseline"]);
    expect(JSON.stringify(flat)).not.toMatch(/null|NaN/);
  });

  it("never emits NaN for any situation, including a zero-width domain", () => {
    const rows = cases.map((c) =>
      JSON.stringify(
        gaugeGeometry({ domain: DOMAIN, baseline: c.baseline, value: c.value }),
      ),
    );
    for (const row of rows) expect(row).not.toMatch(/NaN/);
    const degenerate = JSON.stringify(
      gaugeGeometry({ domain: [5, 5], baseline: 5, value: 5 }),
    );
    expect(degenerate).not.toMatch(/NaN/);
  });
});

describe("callouts — the leaders/corners breakpoint, and the corner layout", () => {
  const labels = ["Scenario", "-$2,921/mo", "Baseline", "$35,058/mo", "$37,978/mo"];
  const cornerLabels = {
    value: ["Scenario", "$35,058/mo", "-$2,921/mo (-8%)"],
    baseline: ["Baseline", "$37,978/mo"],
  };
  const reading = { domain: [-40000, 40000] as const, baseline: 37978, value: 35058 };
  const draw = (callouts: CalloutMode, box?: { width: number; height: number }) =>
    gaugeGeometry({ ...reading, labels, cornerLabels, callouts, box });
  /** What a layout does: pick by the breakpoint, then draw that gauge. */
  const picked = (width: number, height: number) => {
    const box = { width, height };
    return draw(calloutModeFor(box, labels), box);
  };

  it("prints box → breakpoint → dial, with the switch point per height", () => {
    const heights = [200, 300, 350, 400, 450, 500];
    const widths = [180, 240, 268, 274, 320];
    const rows = heights.map((height) => ({
      height,
      leadersFrom: Math.ceil(leadersMinWidth(labels)),
      dialFillsFrom: Math.ceil(minLeadersWidth(height, labels)),
      ...Object.fromEntries(
        widths.map((width) => {
          const g = picked(width, height);
          return [`@${width}`, `${g.calloutMode} r=${round(g.metrics.ringOuter)}`];
        }),
      ),
    }));
    // eslint-disable-next-line no-console
    console.table(rows);
    expect(rows).toHaveLength(heights.length);
  });

  it("switches where the leader dial reaches its natural size — not where it fills the height", () => {
    const at = Math.ceil(leadersMinWidth(labels));
    for (const height of [300, 430, 600]) {
      expect(calloutModeFor({ width: at, height }, labels)).toBe("leaders");
      expect(calloutModeFor({ width: at - 1, height }, labels)).toBe("corners");
      // At the switch, the leader dial is exactly its natural size, column whole.
      const g = draw("leaders", { width: at, height });
      expect(g.metrics.ringOuter).toBeGreaterThanOrEqual(RING_OUTER - 0.01);
    }
    // A TALL, narrow rail — the case the old "fill the height" rule always
    // sent to corners — gets leaders once it is wide enough for them.
    expect(calloutModeFor({ width: at, height: 900 }, labels)).toBe("leaders");
    // Too short for the natural dial: corners, however wide.
    expect(calloutModeFor({ width: 2000, height: LEADERS_MIN_HEIGHT - 1 }, labels)).toBe("corners");
    expect(calloutModeFor({ width: 2000, height: 300 }, labels)).toBe("leaders");
    expect(calloutModeFor({ width: 120, height: 300 }, labels)).toBe("corners");
  });

  it("holds leaders for CALLOUT_HYSTERESIS px below the line once showing them", () => {
    const at = Math.ceil(leadersMinWidth(labels));
    const box = (width: number) => ({ width, height: 584 });
    expect(calloutModeFor(box(at - 4), labels)).toBe("corners");
    expect(calloutModeFor(box(at - 4), labels, "leaders")).toBe("leaders");
    expect(calloutModeFor(box(at - CALLOUT_HYSTERESIS - 1), labels, "leaders")).toBe("corners");
    // Corners never get the slack: from corners, leaders only from the line.
    expect(calloutModeFor(box(at - 1), labels, "corners")).toBe("corners");
  });

  it("pins the Contract Builder rail (box → mode → dial) at 584px tall", () => {
    const words = ["Scenario = Baseline", "$331/wk over breakeven", "$331/wk over breakeven"];
    const rows = [240, 260, 274, 292, 320].map((width) => {
      const box = { width, height: 584 };
      const mode = calloutModeFor(box, words);
      return `${width} ${mode} r=${Math.round(gaugeGeometry({ ...reading, labels: words, callouts: "leaders", box }).metrics.ringOuter)}`;
    });
    expect(rows).toEqual([
      "240 corners r=38",
      "260 corners r=56",
      "274 leaders r=68",
      "292 leaders r=83",
      "320 leaders r=108",
    ]);
    expect(Math.ceil(leadersMinWidth(words))).toBe(270);
  });

  it("at the breakpoint the leader dial is height-bound", () => {
    const at = Math.ceil(minLeadersWidth(430, labels));
    expect(draw("leaders", { width: at, height: 430 }).metrics.ringOuter).toBeCloseTo(
      draw("leaders", { width: 100000, height: 430 }).metrics.ringOuter,
    );
  });

  it("leaves the default identical to explicit leaders, measured or not", () => {
    for (const box of [undefined, { width: 274, height: 215 }, { width: 200, height: 500 }]) {
      const plain = gaugeGeometry({ ...reading, labels, box });
      expect(plain.calloutMode).toBe("leaders");
      expect(plain.corners).toBeUndefined();
      expect(gaugeGeometry({ ...reading, labels, cornerLabels, box, callouts: "leaders" })).toEqual(
        plain,
      );
    }
  });

  it("never picks a mode itself: corners are drawn only when asked for", () => {
    expect(draw("leaders", { width: 120, height: 500 }).calloutMode).toBe("leaders");
    expect(draw("corners", { width: 900, height: 200 }).calloutMode).toBe("corners");
  });

  it("in corners: no leaders, value block on top, baseline block below, dial fills the height", () => {
    const g = draw("corners", { width: 268, height: 430 });
    expect(g.callouts).toEqual([]);
    expect(CORNER_BLOCKS).toEqual({ top: "value", bottom: "baseline" });
    const [top, bottom] = g.corners ?? [];
    expect(top).toMatchObject({ id: "value", corner: "top", x: 264 });
    expect(bottom).toMatchObject({ id: "baseline", corner: "bottom", x: 264 });
    expect(top.lineY).toHaveLength(3);
    expect(bottom.lineY[1]).toBeCloseTo(430 - 4 - LABEL_LINE_HEIGHT / 2);
    expect(g.metrics.ringOuter).toBeCloseTo(
      cornerRingFor({ width: 10000, height: 430 }, cornerLabels),
    );
    expect(JSON.stringify(g)).not.toMatch(/NaN/);
  });

  it("in corners, a box too narrow for the blocks shrinks the dial, never below its floor", () => {
    const g = draw("corners", { width: 120, height: 500 });
    expect(g.metrics.ringOuter).toBeLessThan(
      cornerRingFor({ width: 10000, height: 500 }, cornerLabels),
    );
    expect(g.metrics.ringOuter).toBeGreaterThanOrEqual(18);
  });

  it("in dial: no words, no brace, the dial centred and as tall as the box allows", () => {
    const box = { width: 260, height: 300 };
    const g = draw("dial", box);
    expect(g.callouts).toEqual([]);
    expect(g.corners).toBeUndefined();
    expect(g.brace).toBe("");
    expect(g.metrics.ringOuter).toBeCloseTo(cornerRingFor(box, { value: [], baseline: [] }));
    expect(g.offsetX).toBeGreaterThan(0);
    expect(JSON.stringify(g)).not.toMatch(/NaN/);
  });

  it("an unmeasured corners gauge draws the default dial on a canvas cut to it", () => {
    const g = draw("corners");
    expect(g.metrics.ringOuter).toBeCloseTo(64, 0);
    expect(g.corners).toHaveLength(2);
    expect(JSON.stringify(g)).not.toMatch(/NaN/);
  });
});

describe("leader rows stay inside the box (fixed 2026-09-24)", () => {
  const baseline = 37978;
  const labels = ["Scenario", "-$00,000/mo", "Baseline", "$00,000/mo", "$00,000/mo"];
  const stops = [-40000, -30000, -20000, 0, 20000, 35057, 37977, 37978, 37979, 40000];
  const spanOf = (value: number, height: number) => {
    const g = gaugeGeometry({
      domain: [-40000, 40000],
      baseline,
      value,
      labels,
      box: { width: 320, height },
    });
    const tops = g.callouts.map((c) => c.lineY[0] - LABEL_LINE_HEIGHT / 2);
    const bottoms = g.callouts.map((c) => c.lineY[c.lineY.length - 1] + LABEL_LINE_HEIGHT / 2);
    return { g, top: Math.min(...tops), bottom: Math.max(...bottoms) };
  };

  it.each([300, 200, 92])("every sweep stop's text is within [0, %i]", (height) => {
    for (const value of stops) {
      const { top, bottom } = spanOf(value, height);
      expect(top).toBeGreaterThanOrEqual(-0.01);
      expect(bottom).toBeLessThanOrEqual(height + 0.01);
    }
  });

  it("keeps rows in order a full pitch apart, so leaders cannot cross", () => {
    for (const value of stops) {
      const ys = spanOf(value, 300).g.callouts.map((c) => c.y);
      ys.slice(1).forEach((y, i) => {
        expect(y - ys[i]).toBeGreaterThanOrEqual(CALLOUT_PITCH - 0.01);
      });
    }
  });
});

describe("leader routing — no crossings, no lines on top of each other", () => {
  const labels = ["Scenario", "-$00,000/mo", "Baseline", "$00,000/mo", "$00,000/mo"];
  const boxes = [
    { width: 274, height: 155 },
    { width: 274, height: 215 },
    { width: 320, height: 300 },
    { width: 322, height: 395 },
  ];
  const grid = (step: number) =>
    Array.from({ length: 80000 / step + 1 }, (_, i) => -40000 + i * step);

  it("the check itself catches a crossing and a close parallel", () => {
    const p = (x: number, y: number) => ({ x, y });
    expect(leaderConflicts([[p(0, 0), p(10, 10)], [p(0, 10), p(10, 0)]])[0].kind).toBe("cross");
    expect(
      leaderConflicts([
        [p(0, 0), p(1, 0), p(20, 0)],
        [p(0, 1), p(1, 1), p(20, 1)],
      ])[0].kind,
    ).toBe("close");
  });

  it("never crosses, over every box × baseline × value (every $5k × $1k)", () => {
    let readings = 0;
    for (const box of boxes) {
      for (const baseline of grid(5000)) {
        for (const value of grid(1000)) {
          const g = gaugeGeometry({ domain: [-40000, 40000], baseline, value, labels, box });
          const conflicts = leaderConflicts(g.callouts.map((c) => c.points));
          expect(conflicts.filter((c) => c.kind === "cross")).toEqual([]);
          readings += 1;
        }
      }
    }
    expect(readings).toBe(4 * 17 * 81);
  });

  it("keeps parallel runs ≥ 2px apart unless the needles are within ~2.5° of each other", () => {
    for (const box of boxes) {
      for (const baseline of grid(5000)) {
        for (const value of grid(1000)) {
          const g = gaugeGeometry({ domain: [-40000, 40000], baseline, value, labels, box });
          const close = leaderConflicts(g.callouts.map((c) => c.points)).filter(
            (c) => c.kind === "close",
          );
          if (close.length > 0) {
            expect(Math.abs(g.valueAngle - g.baselineAngle)).toBeLessThan(2.5);
          }
        }
      }
    }
  });
});

// ── align: "center" (thorcasting #4517, 2026-11-13) ────────────────────────
// A full-screen panel is far wider than the height-bound leader drawing, which
// used to sit on the left margin with the rest of the box empty. Centring moves
// the viewBox origin, so every mark moves together and the drawing itself — the
// same numbers the default draws — is untouched.
describe("align: center", () => {
  const LABELS = ["SCENARIO A", "+$18,000/MO", "BASELINE"];
  const WIDE = { width: 1500, height: 600 };
  const read = (over: Partial<Parameters<typeof gaugeGeometry>[0]>) =>
    gaugeGeometry({
      domain: DOMAIN,
      baseline: 5000,
      value: 23000,
      labels: LABELS,
      box: WIDE,
      ...over,
    });

  it("the default is byte-identical: offset 0, viewBox from the origin", () => {
    const start = read({});
    expect(start.offsetX).toBe(0);
    expect(start.viewBox).toBe("0 0 1500 600");
    expect(read({ align: "start" })).toEqual(start);
  });

  it("centres the dial plus its column, drawing everything else exactly as the default does", () => {
    const start = read({});
    const centred = read({ align: "center" });
    const right = centred.metrics.textX + centred.metrics.labelWidth + 4;
    expect(round(centred.offsetX)).toBe(round((1500 - right) / 2));
    expect(centred.offsetX).toBeGreaterThan(0);
    expect(centred.viewBox).toBe(`${-centred.offsetX} 0 1500 600`);
    // Left gap (offset plus the margin) equals the right gap.
    expect(round(centred.offsetX + 4)).toBe(round(1500 - (right + centred.offsetX) + 4));
    const { offsetX: _a, viewBox: _b, ...restCentred } = centred;
    const { offsetX: _c, viewBox: _d, ...restStart } = start;
    expect(restCentred).toEqual(restStart);
  });

  it("measures against the widest column it is told about, so the dial holds still as the words change", () => {
    const longest = "$11.0k/mo below breakeven";
    const short = read({ align: "center", alignLabels: [...LABELS, longest] });
    const long = read({
      align: "center",
      labels: [...LABELS, longest],
      alignLabels: [...LABELS, longest],
    });
    expect(short.offsetX).toBe(long.offsetX);
    expect(short.offsetX).toBeLessThan(read({ align: "center" }).offsetX);
  });

  it("is a no-op with no box, in the corner layout, and when the box has no slack", () => {
    expect(read({ align: "center", box: undefined }).offsetX).toBe(0);
    expect(read({ align: "center", box: undefined }).viewBox).toBe(read({ box: undefined }).viewBox);
    const corners = read({
      align: "center",
      callouts: "corners",
      cornerLabels: { value: ["SCENARIO A", "+$18,000/MO"], baseline: ["BASELINE"] },
    });
    expect(corners.offsetX).toBe(0);
    const tight = { width: minLeadersWidth(600, LABELS) - 40, height: 600 };
    expect(read({ align: "center", box: tight }).offsetX).toBe(0);
  });
});

// ── The exact leader threshold, exported (thorcasting #4517, 2026-11-13) ───
// A layout that sizes against worst-case words wants leaders only where the
// leader dial is height-bound — then the ring is one size whatever it says.
// thorcasting approximated that with `width - height / 2`; this is the exact
// width, and `holdDial` is the same rule inside `calloutModeFor`.
describe("leadersFitWidth and calloutModeFor's holdDial", () => {
  const LABELS = ["SCENARIO = BASELINE", "$16,218/mo over breakeven", "$16,218/mo over breakeven"];
  const H = 600;

  it("is minLeadersWidth at scale 1, and the ring stops growing there", () => {
    const w = leadersFitWidth(H, LABELS);
    expect(w).toBe(minLeadersWidth(H, LABELS));
    const at = gaugeGeometry({ domain: DOMAIN, baseline: 0, value: 1, labels: LABELS, box: { width: Math.ceil(w), height: H } });
    const wider = gaugeGeometry({ domain: DOMAIN, baseline: 0, value: 1, labels: LABELS, box: { width: w + 400, height: H } });
    expect(round(at.metrics.ringOuter)).toBe(round(wider.metrics.ringOuter));
    const narrower = gaugeGeometry({ domain: DOMAIN, baseline: 0, value: 1, labels: LABELS, box: { width: w - 20, height: H } });
    expect(narrower.metrics.ringOuter).toBeLessThan(wider.metrics.ringOuter);
  });

  it("scales with textScale: the threshold of the box the gauge lays out in", () => {
    expect(round(leadersFitWidth(H, LABELS, 2))).toBe(round(2 * minLeadersWidth(H / 2, LABELS)));
    expect(leadersFitWidth(H, LABELS, 0)).toBe(leadersFitWidth(H, LABELS));
  });

  it("holdDial picks leaders exactly from the threshold; without it nothing changes", () => {
    const w = leadersFitWidth(H, LABELS);
    expect(calloutModeFor({ width: Math.ceil(w), height: H }, LABELS, undefined, { holdDial: true })).toBe("leaders");
    expect(calloutModeFor({ width: Math.floor(w) - 1, height: H }, LABELS, undefined, { holdDial: true })).toBe("corners");
    // The default rule allows leaders well below the threshold (a width-bound,
    // still-natural-size dial); holdDial is what refuses them there.
    const between = { width: Math.floor(w) - 1, height: H };
    expect(calloutModeFor(between, LABELS)).toBe("leaders");
    expect(calloutModeFor(between, LABELS, undefined, {})).toBe(calloutModeFor(between, LABELS));
  });

  it("holdDial keeps the hysteresis", () => {
    const w = leadersFitWidth(H, LABELS);
    const justShort = { width: Math.floor(w) - CALLOUT_HYSTERESIS + 2, height: H };
    expect(calloutModeFor(justShort, LABELS, undefined, { holdDial: true })).toBe("corners");
    expect(calloutModeFor(justShort, LABELS, "leaders", { holdDial: true })).toBe("leaders");
  });

  it("textScale reads the breakpoint in the scaled box", () => {
    const box = { width: 900, height: 300 };
    expect(calloutModeFor(box, LABELS, undefined, { textScale: 2 })).toBe(
      calloutModeFor({ width: 450, height: 150 }, LABELS),
    );
  });
});

describe("thin ring (ring: thin)", () => {
  const input = { domain: [-20_000, 20_000] as const, baseline: 5_000, value: 4_000 };
  it("draws a ring a tenth of its radius wide", () => {
    const g = gaugeGeometry({ ...input, ring: "thin" });
    expect(g.metrics.ringInner / g.metrics.ringOuter).toBeCloseTo(THIN_RING_INNER);
  });
  it("keeps each needle's clearance from the ring's inner edge", () => {
    const band = gaugeGeometry(input);
    const thin = gaugeGeometry({ ...input, ring: "thin" });
    expect(thin.metrics.ringInner - thin.metrics.valueNeedle).toBeCloseTo(band.metrics.ringInner - band.metrics.valueNeedle);
    expect(thin.metrics.ringInner - thin.metrics.baselineNeedle).toBeCloseTo(band.metrics.ringInner - band.metrics.baselineNeedle);
  });
  it("leaves the band ring as it was", () => {
    expect(gaugeGeometry(input).ring).toBe("band");
  });
});

describe("thin ring pills", () => {
  it("draws each band with two half-circle ends, the ring's width across", () => {
    const g = gaugeGeometry({ domain: [-20_000, 20_000], baseline: 0, value: 4_000, ring: "thin" });
    const half = (g.metrics.ringOuter - g.metrics.ringInner) / 2;
    for (const band of g.bands) {
      expect(band.path.match(new RegExp(`A ${half} ${half} 0 0 0`, "g"))?.length).toBe(2);
    }
  });
});

describe("cone ring", () => {
  it("draws each zone as a wedge from the pivot, the needles as on the band ring", () => {
    const input = { domain: [-20_000, 20_000] as const, baseline: 5_000, value: 4_000 };
    const band = gaugeGeometry(input);
    const cone = gaugeGeometry({ ...input, ring: "cone" });
    expect(cone.metrics.ringInner).toBe(0);
    expect(cone.metrics.valueNeedle).toBe(band.metrics.valueNeedle);
    expect(cone.metrics.baselineNeedle).toBe(band.metrics.baselineNeedle);
  });
});
