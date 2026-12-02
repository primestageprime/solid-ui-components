import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { SeriesTile } from "./SeriesTile";

describe("SeriesTile", () => {
	it("shows the heading, the flag and the stats", () => {
		const { getByText } = render(() => (
			<SeriesTile
				title="SCR.JM_NOXo"
				subtitle="NOx out · ppm"
				flag={{ label: "Above max", tone: "violation" }}
				stats={[
					{ label: "min", value: "1.2" },
					{ label: "max", value: "9.8" },
				]}
			/>
		));
		expect(getByText("SCR.JM_NOXo")).toBeTruthy();
		expect(getByText("NOx out · ppm")).toBeTruthy();
		expect(getByText("Above max")).toBeTruthy();
		expect(getByText("9.8")).toBeTruthy();
	});

	it("puts the subtitle on the title's line", () => {
		const { getByText } = render(() => <SeriesTile title="FTIR.I_NO2" subtitle="Inlet NO₂ · ppm" />);
		const title = getByText("FTIR.I_NO2");
		const subtitle = getByText("Inlet NO₂ · ppm");
		expect(title.parentElement).toBe(subtitle.parentElement);
		expect(title.parentElement?.className).toContain("row");
	});

	it("opens on click, Enter and Space", () => {
		const onOpen = vi.fn();
		const { getByRole } = render(() => <SeriesTile title="FTIR.O_NH3" onOpen={onOpen} />);
		const tile = getByRole("button", { name: "Open FTIR.O_NH3" });
		fireEvent.click(tile);
		expect(onOpen).toHaveBeenCalledTimes(1);
		fireEvent.keyDown(tile, { key: "Enter" });
		expect(onOpen).toHaveBeenCalledTimes(2);
		fireEvent.keyDown(tile, { key: " " });
		expect(onOpen).toHaveBeenCalledTimes(3);
	});

	it("is not a button without onOpen", () => {
		const { queryByRole } = render(() => <SeriesTile title="MSI_F2" />);
		expect(queryByRole("button")).toBeNull();
	});
});
