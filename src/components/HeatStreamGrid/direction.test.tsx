import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { HeatStreamGrid } from "./HeatStreamGrid";

const heads = (direction: "right" | "down") => {
	const { container } = render(() => (
		<HeatStreamGrid direction={direction} rows={["pump"]} columns={["Jan", "Feb"]} keys={["A"]} data={() => []} />
	));
	const text = (query: string) => Array.from(container.querySelectorAll(query), (e) => e.textContent).filter(Boolean);
	return {
		across: text(".jtf-heatstream-grid__header"),
		along: text(".jtf-heatstream-grid__row-label"),
	};
};

describe("HeatStreamGrid direction", () => {
	it("heads its columns with time rightward and labels its rows with it downward", () => {
		expect(heads("right")).toEqual({ across: ["Jan", "Feb"], along: ["pump"] });
		expect(heads("down")).toEqual({ across: ["pump"], along: ["Jan", "Feb"] });
	});
});
