import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import {
  WeekCalendar,
  type WeekCalendarBlock,
  createWeekCalendar,
  parseWeekCalendarTime,
  parseWeekCalendarClockTime,
  DayClockWeekCalendar,
} from ".";

describe("parseWeekCalendarTime (dside 1–8 = PM convention)", () => {
  it("keeps 9–12 as AM/noon hours", () => {
    expect(parseWeekCalendarTime("9")).toBe(9);
    expect(parseWeekCalendarTime("12")).toBe(12);
  });

  it("shifts 1–8 into the afternoon", () => {
    expect(parseWeekCalendarTime("1")).toBe(13);
    expect(parseWeekCalendarTime("8")).toBe(20);
  });

  it("parses fractional minutes", () => {
    expect(parseWeekCalendarTime("9:30")).toBe(9.5);
    expect(parseWeekCalendarTime("4:15")).toBe(16.25); // 4 → 16 (PM) + 0.25
  });

  it("applies the PM rule to the hour field, whatever the minutes", () => {
    expect(parseWeekCalendarTime("0:450")).toBe(7.5);
    expect(parseWeekCalendarTime("8:60")).toBe(21);
    expect(parseWeekCalendarTime("8:30")).toBe(20.5);
  });

  it("defaults missing minutes to zero", () => {
    expect(parseWeekCalendarTime("10")).toBe(10);
  });
});

describe("WeekCalendar", () => {
  const days = ["Mon", "Tue"];
  const blocks: WeekCalendarBlock[] = [
    { day: "Mon", startAt: "10", durationInHrs: 2 },
    { day: "Tue", startAt: "1", durationInHrs: 1 }, // 1 PM
  ];
  const renderBlock = (b: WeekCalendarBlock) => <span>{b.startAt}</span>;

  it("renders a header per day", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={days}
        startHour={8}
        endHour={18}
        blocks={[]}
        renderBlock={renderBlock}
      />
    ));
    expect(
      [...container.querySelectorAll(".sui-week-calendar__day-header")].map(
        (h) => h.textContent,
      ),
    ).toEqual(["Mon", "Tue"]);
  });

  it("uses a custom dayLabel callback when provided", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={days}
        startHour={8}
        endHour={18}
        blocks={[]}
        renderBlock={renderBlock}
        dayLabel={(d, i) => `${d}#${i}`}
      />
    ));
    expect(
      [...container.querySelectorAll(".sui-week-calendar__day-header")].map(
        (h) => h.textContent,
      ),
    ).toEqual(["Mon#0", "Tue#1"]);
  });

  it("renders one column per day and places blocks in their day's column", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={days}
        startHour={8}
        endHour={18}
        blocks={blocks}
        renderBlock={renderBlock}
      />
    ));
    const columns = container.querySelectorAll(".sui-week-calendar__column");
    expect(columns.length).toBe(2);
    // Each day has exactly one block.
    expect(container.querySelectorAll(".sui-week-calendar__block").length).toBe(2);
  });

  it("positions a block by parsed start time and duration (px = hours × pxPerHour + inset)", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={["Mon"]}
        startHour={8}
        endHour={18}
        pxPerHour={60}
        blocks={[{ day: "Mon", startAt: "10", durationInHrs: 2 }]}
        renderBlock={renderBlock}
      />
    ));
    const block = container.querySelector<HTMLElement>(
      ".sui-week-calendar__block",
    )!;
    // top = (10 - 8) * 60 + TOP_INSET(8) = 128; height = 2 * 60 = 120.
    expect(block.style.top).toBe("128px");
    expect(block.style.height).toBe("120px");
  });

  it("marks the highlighted block", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={["Mon"]}
        startHour={8}
        endHour={18}
        blocks={[{ day: "Mon", startAt: "10", durationInHrs: 1 }]}
        renderBlock={renderBlock}
        highlight={{ day: "Mon", startAt: "10" }}
      />
    ));
    expect(
      container
        .querySelector(".sui-week-calendar__block")
        ?.classList.contains("sui-week-calendar__block--highlight"),
    ).toBe(true);
  });

  it("renders an hour mark for each hour from startHour to endHour inclusive", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={["Mon"]}
        startHour={9}
        endHour={12}
        blocks={[]}
        renderBlock={renderBlock}
      />
    ));
    // 9,10,11,12 → 4 gutter marks.
    expect(
      container.querySelectorAll(".sui-week-calendar__gutter-mark").length,
    ).toBe(4);
  });

  it("createWeekCalendar bakes defaults into the merged props", () => {
    // Bake a non-default pxPerHour; the block position proves it was applied.
    const Baked = createWeekCalendar({ pxPerHour: 100 });
    const { container } = render(() => (
      <Baked
        days={["Mon"]}
        startHour={8}
        endHour={10}
        blocks={[{ day: "Mon", startAt: "9", durationInHrs: 1 }]}
        renderBlock={renderBlock}
      />
    ));
    const block = container.querySelector<HTMLElement>(
      ".sui-week-calendar__block",
    )!;
    // top = (9 - 8) * 100 + TOP_INSET(8) = 108 (would be 68 at the default 60).
    expect(block.style.top).toBe("108px");
    expect(block.style.height).toBe("100px");
  });
});

describe("24h clock and day options", () => {
  const renderBlock = (b: WeekCalendarBlock) => <span>{b.startAt}</span>;
  const all = <T extends Element>(c: Element, part: string) => [
    ...c.querySelectorAll<T & HTMLElement>(`.sui-week-calendar__${part}`),
  ];
  const day = () =>
    render(() => (
      <DayClockWeekCalendar
        days={["Mon", "Tue"]}
        startHour={0}
        endHour={24}
        blocks={[
          { day: "Mon", startAt: "7:30", durationInHrs: 1 },
          { day: "Tue", startAt: "0:30", durationInHrs: 1 },
        ]}
        renderBlock={renderBlock}
      />
    )).container;

  it("reads hours 1 to 8 as morning", () => {
    expect(parseWeekCalendarClockTime("7:30")).toBe(7.5);
    expect(parseWeekCalendarClockTime("0:30")).toBe(0.5);
    expect(parseWeekCalendarClockTime("13")).toBe(13);
    // top = hour * 96 + inset(8)
    expect(all(day(), "block").map((b) => b.style.top)).toEqual([
      "728px",
      "56px",
    ]);
  });

  it("labels hours so morning and afternoon differ", () => {
    const labels = all(day(), "gutter-mark").map((m) => m.textContent);
    expect([labels[0], labels[1], labels[13], labels[24]]).toEqual([
      "00:00",
      "01:00",
      "13:00",
      "24:00",
    ]);
  });

  it("keeps the old labels without the 24h clock", () => {
    const { container } = render(() => (
      <WeekCalendar
        days={["Mon"]}
        startHour={12}
        endHour={13}
        blocks={[]}
        renderBlock={renderBlock}
      />
    ));
    expect(all(container, "gutter-mark").map((m) => m.textContent)).toEqual([
      "12:00",
      "1:00",
    ]);
    expect(all(container, "half-line")).toHaveLength(0);
    expect(all(container, "column--shade")).toHaveLength(0);
  });

  it("draws half-hour lines, alternates shading and pins the header", () => {
    const container = day();
    expect(all(container, "half-line")).toHaveLength(48);
    expect(all(container, "column--shade")).toHaveLength(1);
    expect(all(container, "column--shade-strong")).toHaveLength(1);
    expect(
      container.querySelector(".sui-week-calendar--pinned-header"),
    ).not.toBeNull();
  });
});
