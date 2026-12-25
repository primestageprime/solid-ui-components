import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { Sparkline } from "./Sparkline";
import { AreaSparkline } from "./variants";

describe("Sparkline", () => {
  it("line mode: one point per value, endpoints span the width", () => {
    const { container } = render(() => (
      <Sparkline values={[1, 3, 2, 5]} width={100} height={20} />
    ));
    const root = container.querySelector(".sui-sparkline")!;
    expect(root.classList.contains("sui-sparkline--line")).toBe(true);
    const pts = root
      .querySelector(".sui-sparkline__line")!
      .getAttribute("points")!
      .split(" ");
    expect(pts.length).toBe(4);
    expect(pts[0].startsWith("0.0,")).toBe(true);
    expect(pts[pts.length - 1].startsWith("100.0,")).toBe(true);
  });

  it("sawtooth mode: drops to baseline between samples", () => {
    const { container } = render(() => (
      <Sparkline values={[10, 20, 30]} mode="sawtooth" width={100} height={20} />
    ));
    const root = container.querySelector(".sui-sparkline")!;
    expect(root.classList.contains("sui-sparkline--sawtooth")).toBe(true);
    const pts = root
      .querySelector(".sui-sparkline__line")!
      .getAttribute("points")!
      .split(" ");
    // per sample: baseline + value point, plus a baseline return between samples
    expect(pts.length).toBe(3 * 2 + 2);
    const baselineY = pts[0].split(",")[1];
    expect(pts[2].endsWith(`,${baselineY}`)).toBe(true);
  });

  it("color prop drives the stroke; defaults to the accent token", () => {
    const { container } = render(() => (
      <>
        <Sparkline values={[1, 2]} color="var(--sui-danger)" />
        <Sparkline values={[1, 2]} />
      </>
    ));
    const lines = container.querySelectorAll(".sui-sparkline__line");
    expect(lines[0].getAttribute("stroke")).toBe("var(--sui-danger)");
    expect(lines[1].getAttribute("stroke")).toBe("var(--sui-accent)");
  });

  it("single value renders a midline; empty renders cleanly", () => {
    const { container } = render(() => (
      <>
        <Sparkline values={[42]} width={80} height={20} />
        <Sparkline values={[]} />
      </>
    ));
    const lines = container.querySelectorAll(".sui-sparkline__line");
    expect(lines[0].getAttribute("points")).toBe("0,10.0 80,10.0");
    expect(lines[1].getAttribute("points")).toBe("");
  });

  it("draws floor and goal rules on the line's scale, and folds them into it", () => {
    const { container } = render(() => (
      <Sparkline values={[100, 200]} floor={0} goal={400} width={100} height={44} endDot />
    ));
    const rules = container.querySelectorAll(".sui-sparkline__rule");
    expect(rules.length).toBe(2);
    const floorY = Number(rules[0]!.getAttribute("y1"));
    const goalY = Number(rules[1]!.getAttribute("y1"));
    // The scale runs 0..400, so the floor sits at the bottom pad and the
    // goal at the top pad, with the line between them.
    expect(floorY).toBeCloseTo(44 - 1.5, 1);
    expect(goalY).toBeCloseTo(1.5, 1);
    expect(rules[0]!.getAttribute("stroke")).toBe("var(--sui-danger)");
    expect(rules[1]!.getAttribute("stroke")).toBe("var(--sui-success)");
    const pts = container.querySelector(".sui-sparkline__line")!.getAttribute("points")!.split(" ");
    const lastY = Number(pts[1].split(",")[1]);
    expect(lastY).toBeGreaterThan(goalY);
    expect(lastY).toBeLessThan(floorY);
    const dot = container.querySelector(".sui-sparkline__end")!;
    expect(dot.getAttribute("cx")).toBe("100");
    expect(Number(dot.getAttribute("cy"))).toBeCloseTo(lastY, 1);
    expect(dot.getAttribute("fill")).toBe("var(--sui-accent)");
  });

  it("draws no rule and no dot unless asked, and none in sawtooth mode", () => {
    const { container } = render(() => (
      <>
        <Sparkline values={[1, 2]} />
        <Sparkline values={[1, 2]} mode="sawtooth" floor={0} goal={3} endDot />
      </>
    ));
    expect(container.querySelectorAll(".sui-sparkline__rule").length).toBe(0);
    expect(container.querySelectorAll(".sui-sparkline__end").length).toBe(0);
  });

  it('width="fill": the svg takes the container width and draws on a 100-unit viewBox', () => {
    const { container } = render(() => <Sparkline values={[1, 3, 2]} width="fill" height={24} />);
    const root = container.querySelector(".sui-sparkline")!;
    expect(root.classList.contains("sui-sparkline--fill")).toBe(true);
    const svg = root.querySelector("svg")!;
    expect(svg.getAttribute("width")).toBe("100%");
    expect(svg.getAttribute("viewBox")).toBe("0 0 100 24");
    const pts = root.querySelector(".sui-sparkline__line")!.getAttribute("points")!.split(" ");
    expect(pts[pts.length - 1].startsWith("100.0,")).toBe(true);
  });

  it("area fills under the line, closed to the baseline", () => {
    const { container } = render(() => (
      <Sparkline values={[1, 3]} width={100} height={20} area />
    ));
    const poly = container.querySelector("polygon.sui-sparkline__area");
    expect(poly?.getAttribute("points")?.startsWith("0,20 ")).toBe(true);
    expect(poly?.getAttribute("points")?.endsWith(" 100,20")).toBe(true);
  });

  it("draws no area without the flag", () => {
    const { container } = render(() => <Sparkline values={[1, 3]} />);
    expect(container.querySelector("polygon")).toBeNull();
  });

  it("AreaSparkline is a fill-width 80px area strip", () => {
    const { container } = render(() => <AreaSparkline values={[1, 3, 2]} />);
    expect(container.querySelector("svg")?.getAttribute("height")).toBe("80");
    expect(container.querySelector(".sui-sparkline--fill")).not.toBeNull();
    expect(container.querySelector("polygon.sui-sparkline__area")).not.toBeNull();
  });

  describe("derivedCount", () => {
    const lines = (c: HTMLElement) => ({
      derived: c.querySelector(".sui-sparkline__line--derived"),
      solid: c.querySelector(".sui-sparkline__line:not(.sui-sparkline__line--derived)"),
    });
    const pts = (e: Element | null) => e!.getAttribute("points")!.split(" ");

    it("splits into a dashed lead and a solid rest that share a joint point", () => {
      const { container } = render(() => (
        <Sparkline values={[1, 2, 3, 4, 5]} width={100} height={20} derivedCount={2} />
      ));
      const { derived, solid } = lines(container);
      expect(pts(derived)).toHaveLength(2);
      expect(pts(solid)).toHaveLength(4);
      expect(pts(derived)[1]).toBe(pts(solid)[0]);
    });

    it("draws all solid at 0 and when unset", () => {
      const { container } = render(() => (
        <>
          <Sparkline values={[1, 2, 3]} derivedCount={0} />
          <Sparkline values={[1, 2, 3]} />
        </>
      ));
      expect(container.querySelectorAll(".sui-sparkline__line--derived").length).toBe(0);
      expect(container.querySelectorAll(".sui-sparkline__line").length).toBe(2);
    });

    it("draws all dashed at or above values.length", () => {
      const { container } = render(() => (
        <>
          <Sparkline values={[1, 2, 3]} derivedCount={3} />
          <Sparkline values={[1, 2, 3]} derivedCount={9} />
        </>
      ));
      expect(container.querySelectorAll(".sui-sparkline__line--derived").length).toBe(2);
      expect(container.querySelectorAll(".sui-sparkline__line:not(.sui-sparkline__line--derived)").length).toBe(0);
    });

    it("one derived value leaves a solid line with no dashed part", () => {
      const { container } = render(() => <Sparkline values={[1, 2, 3]} derivedCount={1} />);
      const { derived, solid } = lines(container);
      expect(derived).toBeNull();
      expect(pts(solid)).toHaveLength(3);
    });
  });
});
