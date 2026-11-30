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

	it("opens on click and Enter, but a click on the keep box only keeps", () => {
		const onOpen = vi.fn();
		const onKept = vi.fn();
		const { getByRole } = render(() => (
			<SeriesTile title="FTIR.O_NH3" kept={false} onKeptChange={onKept} onOpen={onOpen} />
		));
		const tile = getByRole("button", { name: "Open FTIR.O_NH3" });
		fireEvent.click(tile);
		expect(onOpen).toHaveBeenCalledTimes(1);
		fireEvent.keyDown(tile, { key: "Enter" });
		expect(onOpen).toHaveBeenCalledTimes(2);
		fireEvent.click(getByRole("checkbox", { name: "Keep FTIR.O_NH3" }));
		expect(onKept).toHaveBeenCalledWith(true);
		expect(onOpen).toHaveBeenCalledTimes(2);
	});

	it("is not a button without onOpen", () => {
		const { queryByRole } = render(() => <SeriesTile title="MSI_F2" />);
		expect(queryByRole("button")).toBeNull();
	});
});
