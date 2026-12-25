// TrayPinnedBox: a sticky cell that paints the tray tint of its colour.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { TrayPinnedBox, trayTint } from "./index";

describe("TrayPinnedBox", () => {
	it("sticks to the top above the rows and paints the tray tint", () => {
		const { container } = render(() => (
			<TrayPinnedBox color="#94a3b8">header</TrayPinnedBox>
		));
		const box = container.firstElementChild as HTMLElement;
		expect(box.style.position).toBe("sticky");
		expect(box.style.top).toBe("0px");
		expect(box.style.zIndex).toBe("2");
		expect(box.style.background).toBe(trayTint("#94a3b8"));
		expect(box.textContent).toBe("header");
	});
});
