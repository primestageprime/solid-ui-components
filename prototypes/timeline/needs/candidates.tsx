// The SUI parts that could meet each need, live on the Timeline sample data.
// Each says which needs it meets, where it goes over (does what no need asks
// for), and where it falls short.
import type { Component } from "solid-js";
import { ForecastingHeader } from "../../forecasting/header";
import { DetailComposed, HorizonComposed, HorizonRange, ItemsComposed } from "../compositions";
import { DayRegion, ScenarioPicker, TimelineChart } from "../regions";
import type { Candidate } from "../../page-kit/constraints/needs";
import { DATES_CHECKED } from "../../page-kit/dayText";
import type { Id } from "./constraints";

const Header: Component = () => <ForecastingHeader page="#timeline" />;

export const CANDIDATES: readonly Candidate<Id>[] = [
  {
    part: "CashflowChartCard",
    covers: ["cash flow overview", "move day"],
    over: ["y-axis lock dialog", "full screen button"],
    short: [],
    breaks: [],
    why: "The cash line over the horizon, a scrub window you drag to move the day, markers on an item's fire days, and a strip of day cells.",
    demo: TimelineChart,
  },
  {
    part: "DTable (day facts)",
    covers: ["one day"],
    over: [],
    short: [],
    breaks: [],
    evidence: { dates: DATES_CHECKED },
    why: "One row per fact of the focused day: date, in, out, net, balance. The facts a rule clause read light up here.",
    demo: DayRegion,
  },
  {
    part: "Items list (SUI List, composed)",
    covers: ["what fires"],
    over: ["filter box", "\"show all\" toggle"],
    short: [],
    breaks: [],
    why: "The items that fire on the focused day, grouped by bucket; click one to pick it. Composed from SUI parts: no single SUI part does this yet.",
    demo: ItemsComposed,
  },
  {
    part: "Item detail (composed)",
    covers: ["other days", "why"],
    over: [],
    short: [],
    breaks: [],
    evidence: { dates: DATES_CHECKED },
    why: "The picked item's rule in plain words, its effect, and a table of every day it fires; click a date to jump there. Composed from SUI parts.",
    demo: DetailComposed,
  },
  {
    part: "Picker",
    covers: ["pick scenario"],
    over: [],
    short: [],
    breaks: [],
    why: "SUI's one pick-one drop-down, a colour dot per scenario.",
    demo: ScenarioPicker,
  },
  {
    part: "HorizonRangePicker",
    covers: ["horizon", "horizon dates"],
    over: [],
    short: [],
    breaks: [],
    why: "The horizon lengths and the dates they cover, in one control.",
    demo: HorizonRange,
  },
  {
    part: "HorizonPicker",
    covers: ["horizon"],
    over: [],
    short: [{ need: "horizon dates", lacks: "the dates the horizon covers" }],
    breaks: [],
    why: "The horizon lengths alone.",
    demo: HorizonComposed,
  },
  {
    part: "AppTopBar (Thorcasting)",
    covers: ["header", "profile", "presence", "date setting"],
    over: [],
    short: [],
    breaks: [],
    why: "The app header every Thorcasting page shares: brand, company, page tabs, who else is here (AlsoHere), bell, theme, settings, user. The date format is app-wide, in Settings > Display, opened from its gear.",
    demo: Header,
  },
];
