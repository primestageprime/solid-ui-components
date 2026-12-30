import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it } from "vitest";
import { map } from "../../fn";
import { ChartsTrayLayout } from "./ChartsTrayLayout";

afterEach(cleanup);

describe("ChartsTrayLayout", () => {
  it("puts the charts beside the dial in three parts, over the tray in two", () => {
    const { container } = render(() => (
      <ChartsTrayLayout
        above={<nav>tabs</nav>}
        charts={<p>charts</p>}
        dial={<p>dial</p>}
        tray={<p>tray</p>}
      />
    ));
    const part = (name: string) =>
      container.querySelector<HTMLElement>(
        `[data-charts-tray-part=${name}]`,
      ) as HTMLElement;
    expect(container.textContent).toBe("tabschartsdialtray");
    expect(
      map(
        (name: string) => part(name).textContent,
        ["top", "charts", "dial", "tray"],
      ),
    ).toEqual(["chartsdial", "charts", "dial", "tray"]);
    expect(part("top").style.flex).toMatch(/^3 1 0/);
    expect(part("tray").style.flex).toMatch(/^2 1 0/);
  });

  it("keeps the charts and the dial mounted when the tray's body changes", () => {
    const [body, setBody] = createSignal("one");
    const { getByText } = render(() => (
      <ChartsTrayLayout
        charts={<p>charts</p>}
        dial={<p>dial</p>}
        tray={<p>{body()}</p>}
      />
    ));
    const [charts, dial] = [getByText("charts"), getByText("dial")];
    setBody("two");
    expect(getByText("two")).toBeTruthy();
    expect(getByText("charts")).toBe(charts);
    expect(getByText("dial")).toBe(dial);
  });
});
