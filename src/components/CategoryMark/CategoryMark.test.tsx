import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { CategoryGlyph, CategoryMark } from "./CategoryMark";
import {
  type CategoryShape,
  categoryDescriptor,
  categoryOutline,
} from "./outline";

const SHAPES: readonly CategoryShape[] = [
  "triangle",
  "circle",
  "diamond",
  "square",
  "pentagon",
  "hexagon",
];

describe("categoryOutline", () => {
  it("draws a circle by radius and the others by their corners, centred", () => {
    expect(categoryOutline("circle", 4)).toEqual({ r: 3.8 });
    const corners = SHAPES.filter((s) => s !== "circle").map((s) => {
      const o = categoryOutline(s, 5);
      return "points" in o ? o.points.length : 0;
    });
    expect(corners).toEqual([3, 4, 4, 5, 6]);
  });
  it("gives a triangle its apex at the top and a diamond equal reach", () => {
    expect(categoryOutline("triangle", 5)).toEqual({
      points: [
        [0, -6],
        [5.5, 3.75],
        [-5.5, 3.75],
      ],
    });
    expect(categoryOutline("diamond", 10)).toEqual({
      points: [
        [0, -11.5],
        [11.5, 0],
        [0, 11.5],
        [-11.5, 0],
      ],
    });
  });
  it("gives each shape a path of its own for a chart Descriptor", () => {
    const paths = SHAPES.map((shape) => {
      const s = categoryDescriptor({ shape, color: "red" }).shape;
      return typeof s === "object" ? s.path : s;
    });
    expect(new Set(paths).size).toBe(SHAPES.length);
  });
});

describe("CategoryMark", () => {
  it("paints the look's colour last on a solid mark", () => {
    const { container } = render(() => (
      <CategoryMark look={{ shape: "square", color: "teal" }} />
    ));
    const passes = [...container.querySelectorAll("polygon")];
    expect(passes.map((x) => x.getAttribute("fill"))).toEqual([
      "var(--sui-bg-deep)",
      "var(--sui-bg-secondary)",
      "teal",
    ]);
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });
  it("paints the ground inside an outline, over the colour", () => {
    const { container } = render(() => (
      <svg>
        <CategoryGlyph
          look={{ shape: "circle", color: "teal" }}
          cx={5}
          cy={6}
          s={4.6}
          outline
        />
      </svg>
    ));
    const passes = [...container.querySelectorAll("circle")];
    expect(passes).toHaveLength(5);
    expect(passes[2]?.getAttribute("stroke")).toBe("teal");
    expect(passes[4]?.getAttribute("fill")).toBe("var(--sui-bg-secondary)");
    expect(passes[4]?.getAttribute("cx")).toBe("5");
  });
});
