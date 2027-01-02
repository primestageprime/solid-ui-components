import { fireEvent, render } from "@solidjs/testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocalizationSettings, SharingSettings } from "./SettingsTabs";
import { TimeFormatSetting } from "./TimeFormatSetting";
import { WeekStartSetting } from "./WeekStartSetting";
import { localizationState, setLocalization, setSharing, sharingState } from "./settingsState";

beforeEach(() => {
  localStorage.clear();
  setLocalization({ locale: "en-US", hour12: false, weekStart: 1 });
  setSharing({ visibility: "private", allowEdit: false });
});

describe("generic settings tabs", () => {
  it("localization has no region choice, and driven by the app leaves the stub model alone", () => {
    const seen: unknown[] = [];
    const { getByText, queryByText } = render(() => (
      <LocalizationSettings value={{ locale: "en-US", hour12: true }} onChange={(p) => seen.push(p)} />
    ));
    expect(queryByText("en-GB")).toBeNull();
    fireEvent.click(getByText("24-hour"));
    expect(seen).toEqual([{ hour12: false }]);
    expect(localizationState().hour12).toBe(false);
  });

  it("time format shows the time now in the picked format, in the given zone", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T23:14:00.000Z"));
    const { getByText } = render(() => <TimeFormatSetting timeZone="America/Los_Angeles" />);
    expect(getByText("15:14")).toBeTruthy();
    fireEvent.click(getByText("AM/PM"));
    expect(getByText("3:14 PM")).toBeTruthy();
    vi.advanceTimersByTime(60_000);
    expect(getByText("3:15 PM")).toBeTruthy();
    vi.useRealTimers();
  });

  it("time format offers 24-hour and AM/PM and stores the choice", () => {
    const { getByText } = render(() => <TimeFormatSetting />);
    expect(getByText("24-hour").closest("button")?.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(getByText("AM/PM"));
    expect(localizationState().hour12).toBe(true);
    fireEvent.click(getByText("24-hour"));
    expect(localizationState().hour12).toBe(false);
  });

  it("time format driven by the app leaves the stub model alone", () => {
    const seen: boolean[] = [];
    const { getByText } = render(() => <TimeFormatSetting hour12={true} onChange={(h) => seen.push(h)} />);
    fireEvent.click(getByText("24-hour"));
    expect(seen).toEqual([false]);
    expect(localizationState().hour12).toBe(false);
  });

  it("first day of week offers Sunday and Monday and stores the choice", () => {
    const { getByText } = render(() => <WeekStartSetting />);
    expect(getByText("Monday").closest("button")?.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(getByText("Sunday"));
    expect(localizationState().weekStart).toBe(0);
    fireEvent.click(getByText("Monday"));
    expect(localizationState().weekStart).toBe(1);
  });

  it("first day of week driven by the app leaves the stub model alone", () => {
    const seen: number[] = [];
    const { getByText } = render(() => <WeekStartSetting weekStart={0} onChange={(d) => seen.push(d)} />);
    fireEvent.click(getByText("Monday"));
    expect(seen).toEqual([1]);
    expect(localizationState().weekStart).toBe(1);
  });

  it("sharing stores the visibility", () => {
    const { getByText } = render(() => <SharingSettings />);
    fireEvent.click(getByText("team"));
    expect(sharingState().visibility).toBe("team");
  });
});
