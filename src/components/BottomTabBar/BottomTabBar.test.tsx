import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { badgeText, BottomTabBar, createBottomTabBar } from ".";

const items = [
  { href: "/", label: "Home", icon: "M3 11l9-7 9 7" },
  { href: "/books", label: "Books" },
];

describe("BottomTabBar", () => {
  it("renders one link per tab inside a named nav, marking the active one", () => {
    const { getByRole, getAllByRole } = render(() => (
      <BottomTabBar items={items} active="/books" />
    ));
    expect(getByRole("navigation").getAttribute("aria-label")).toBe("Sections");
    const links = getAllByRole("link");
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/", "/books"]);
    expect(links[1].getAttribute("aria-current")).toBe("page");
    expect(links[0].hasAttribute("aria-current")).toBe(false);
    expect(links[0].querySelector("path")?.getAttribute("d")).toBe(
      "M3 11l9-7 9 7",
    );
    expect(links[1].querySelector("svg")).toBeNull();
  });

  it("createBottomTabBar bakes the landmark name", () => {
    const Bar = createBottomTabBar({ label: "Main" });
    const { getByRole } = render(() => <Bar items={items} />);
    expect(getByRole("navigation").getAttribute("aria-label")).toBe("Main");
  });

  it("badges a tab with its count and says it in the tab's name; 0 or absent shows none", () => {
    const { getAllByRole } = render(() => (
      <BottomTabBar
        items={[
          { href: "/q", label: "Queue", badge: 14 },
          { href: "/w", label: "Week", badge: 0 },
          { href: "/t", label: "Tasks" },
        ]}
      />
    ));
    const badge = (a: HTMLElement) =>
      a.querySelector(".sui-bottom-tab-bar__badge")?.textContent;
    const [queue, week, tasks] = getAllByRole("link");
    expect(badge(queue)).toBe("14");
    expect(queue.getAttribute("aria-label")).toBe("Queue, 14");
    expect(badge(week)).toBeUndefined();
    expect(week.hasAttribute("aria-label")).toBe(false);
    expect(badge(tasks)).toBeUndefined();
  });

  it("badgeText: whole counts to 99, then 99+; nothing at 0, below, or absent", () => {
    expect([undefined, -1, 0, 1, 99, 100].map(badgeText)).toEqual([
      null,
      null,
      null,
      "1",
      "99",
      "99+",
    ]);
  });
});
