import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppTopBar, PageShell, ScrollingPageShell } from "./index";
import { PageBodyBox, PageFillChartBox } from "../Layout";
import { TimeChartStack } from "../TimeChartStack";
import { SpreadTopBarActions, TopBarActions } from "../TopBarActions";

describe("PageShell", () => {
  it("draws the top bar, the controls bar only when given, and the body", () => {
    const { getByText, queryByLabelText, unmount } = render(() => (
      <PageShell topBar={<AppTopBar title="T" actions="A" />}>
        {"Body"}
      </PageShell>
    ));
    expect(getByText("T")).toBeTruthy();
    expect(getByText("Body")).toBeTruthy();
    expect(queryByLabelText("Page controls")).toBeNull();
    unmount();
    const withControls = render(() => (
      <PageShell
        topBar={<AppTopBar title="T" />}
        controls={{ start: "Start", end: "End" }}
      >
        {"Body"}
      </PageShell>
    ));
    expect(withControls.getByLabelText("Page controls").textContent).toBe(
      "StartEnd",
    );
  });

  it("draws the alerts between the controls bar and the body", () => {
    render(() => (
      <PageShell
        topBar={<AppTopBar title="T" />}
        controls={{ start: "Start" }}
        alerts={<p>Watch out</p>}
      >
        {"Body"}
      </PageShell>
    ));
    const alert = screen.getByText("Watch out");
    expect(alert.previousElementSibling).toBe(screen.getByLabelText("Page controls"));
    expect(alert.nextElementSibling?.tagName).toBe("MAIN");
  });

  it("draws the foot after the body", () => {
    render(() => (
      <PageShell topBar={<AppTopBar title="T" />} foot={<p>Foot</p>}>
        {"Body"}
      </PageShell>
    ));
    const foot = screen.getByText("Foot");
    expect(foot.previousElementSibling?.tagName).toBe("MAIN");
    expect(foot.nextElementSibling).toBeNull();
  });

  it("builds each control once", () => {
    const made = vi.fn();
    const Start = () => {
      made();
      return <i>Start</i>;
    };
    render(() => (
      <PageShell topBar={<AppTopBar title="T" />} controls={{ start: <Start /> }}>
        {"Body"}
      </PageShell>
    ));
    expect(made).toHaveBeenCalledTimes(1);
  });

  it("tells the body it is below a sub-header only when controls are given", () => {
    const below = (controls?: { start: string }) => {
      const { container, unmount } = render(() => (
        <PageShell topBar={<AppTopBar title="T" />} controls={controls}>
          {"Body"}
        </PageShell>
      ));
      const has = container
        .querySelector("main")!
        .classList.contains("app-main--below-sub-header");
      unmount();
      return has;
    };
    expect(below({ start: "Start" })).toBe(true);
    expect(below()).toBe(false);
  });
});

describe("ScrollingPageShell", () => {
  it("scrolls its body only: the bars stay, and PageShell's body never scrolls", () => {
    const scrolls = (Shell: typeof PageShell) => {
      const { container, unmount } = render(() => (
        <Shell topBar={<AppTopBar title="T" />} controls={{ start: "S" }}>
          <PageBodyBox>Body</PageBodyBox>
        </Shell>
      ));
      const has = [...container.querySelectorAll(".app-main--scrolls")].map((e) => e.tagName);
      unmount();
      return has;
    };
    expect(scrolls(ScrollingPageShell)).toEqual(["MAIN"]);
    expect(scrolls(PageShell)).toEqual([]);
  });

  it("keeps a least height for the body and for a filling chart", () => {
    render(() => (
      <>
        <PageBodyBox>Body</PageBodyBox>
        <PageFillChartBox>Chart</PageFillChartBox>
      </>
    ));
    expect(screen.getByText("Body").style.minHeight).toBe("360px");
    expect(screen.getByText("Chart").style.minHeight).toBe("320px");
  });
});

describe("AppTopBar", () => {
  it("puts beforeActions first in the actions group", () => {
    render(() => <AppTopBar title="T" beforeActions={<i>who</i>} actions={<b>bell</b>} />);
    expect(screen.getByText("who").nextElementSibling).toBe(screen.getByText("bell"));
  });

  afterEach(() => vi.unstubAllGlobals());

  /** Every observed element reports this width: jsdom has no layout. */
  const setBarWidth = (width: number) =>
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly report: ResizeObserverCallback) {}
        observe(target: Element) {
          const box = [{ inlineSize: width, blockSize: 56 }];
          this.report(
            [{ target, borderBoxSize: box } as unknown as ResizeObserverEntry],
            this as unknown as ResizeObserver,
          );
        }
        unobserve() {}
        disconnect() {}
      },
    );

  const setup = (width: number, switcher?: string, beforeActions?: string) => {
    setBarWidth(width);
    const onModeChange = vi.fn();
    const onOpenSettings = vi.fn();
    render(() => (
      <AppTopBar
        title="Brand"
        switcher={switcher}
        beforeActions={beforeActions}
        actions={
          <TopBarActions
            notifications={{ items: [] }}
            mode="light"
            onModeChange={onModeChange}
            onOpenSettings={onOpenSettings}
            onSignIn={() => {}}
            onSignOut={() => {}}
          />
        }
      />
    ));
    return { onModeChange, onOpenSettings };
  };
  const buttons = () =>
    screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"));

  it("keeps the theme choice and Settings in the account menu", async () => {
    const { onModeChange, onOpenSettings } = setup(390);
    await waitFor(() =>
      expect(buttons()).toEqual(["Notifications", "Account menu"]),
    );
    const choose = (name: string) => {
      fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
      fireEvent.click(screen.getByText(name));
    };
    choose("Dark");
    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("dark");
    expect(onOpenSettings).not.toHaveBeenCalled();
    choose("Settings");
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it("folds the spread actions into the account menu when narrow", async () => {
    setBarWidth(390);
    render(() => (
      <AppTopBar
        title="Brand"
        actions={
          <SpreadTopBarActions mode="light" onModeChange={() => {}} onOpenSettings={() => {}}
            onSignIn={() => {}} onSignOut={() => {}} />
        }
      />
    ));
    await waitFor(() => expect(buttons()).toEqual(["Account menu"]));
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getByText("Settings")).toBeTruthy();
    expect(screen.getByText("Dark")).toBeTruthy();
  });

  it("lets the switcher stand in for the title when narrow", async () => {
    setup(390, "Acme");
    await waitFor(() => expect(screen.queryByText(/Brand/)).toBeNull());
    expect(screen.getByText(/Acme/)).toBeTruthy();
  });

  it("keeps the title when narrow with no switcher", async () => {
    setup(390);
    await waitFor(() => expect(buttons()).toHaveLength(2));
    expect(screen.getByText(/Brand/)).toBeTruthy();
  });

  it("moves who else is here into the account menu when narrow", async () => {
    setup(390, "Acme", "Sam is here");
    await waitFor(() => expect(screen.queryByText("Sam is here")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getAllByText("Sam is here")).toHaveLength(1);
  });

  it("shows who else is here once, in the bar, when it is not narrow", async () => {
    setup(820, "Acme", "Sam is here");
    await new Promise((done) => requestAnimationFrame(done));
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    expect(screen.getAllByText(/Sam is here/)).toHaveLength(1);
  });

  it("keeps every part in a bar that is not narrow", async () => {
    setup(820, "Acme");
    await new Promise((done) => requestAnimationFrame(done));
    expect(screen.getByText(/Brand/)).toBeTruthy();
    expect(buttons()).toHaveLength(2);
  });
});

describe("TimeChartStack", () => {
  it("hands every chart the same plot lock", () => {
    const seen: unknown[] = [];
    render(() => (
      <TimeChartStack
        charts={[1, 2, 3].map((n) => ({
          id: `c${n}`,
          title: `Chart ${n}`,
          body: (lock) => {
            seen.push(lock);
            return <p>{`body ${n}`}</p>;
          },
        }))}
      />
    ));
    expect(seen).toHaveLength(3);
    expect(new Set(seen).size).toBe(1);
  });
});
