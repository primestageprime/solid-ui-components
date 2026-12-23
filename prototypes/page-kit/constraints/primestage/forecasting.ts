// Forecasting: the app, its sections and their views. A constraint goes at the
// widest level where it's true. See company.ts for what may not be written here.
import { app, replaced, says, within } from "../model";
import { authenticated, multiUser } from "./company";

export const forecasting = app([authenticated, multiUser], "Forecasting", {
  adds: {
    header: says("Adlai", "Every page shows the same Forecasting header."),
    horizon: says("Adlai", "The time horizon is sticky: a choice made on one page still holds on the next."),
    saving: says("Adlai", "Alone, changes wait for Save. With someone else there, each change saves by itself."),
    "one fold": says("Peter", "Everything on a screen about one scenario and draft reads one fold result."),
    "time scale": says("Peter", "Time charts that share a screen share one time scale and plot area."),
  },
  overrides: {
    dates: replaced({
      by: "Claude",
      says: "Show dates as YYYY-MM-DD by default, except month names along a chart's time axis.",
      because: "A full date on every tick doesn't fit, and people look for months on a cash flow chart.",
    }),
  },
});

const scenarios = within(forecasting, "Scenarios", {
  adds: {
    "cash flow place": says("Adlai", "Cash flow is at the top of the page. The panels under it can change."),
    "builder tabs": says("Adlai", "Every page shares the section's structure: get to each builder and back."),
  },
});

export const compose = within(scenarios, "Compose", {
  adds: {
    options: says("Adlai", "See the options I have: what each changes, to what, and from which day."),
    "option to builder": says("Adlai", "Go from an option to the builder that sets its value."),
    scenarios: says("Adlai", "See the scenarios I have, and each one's options in time order."),
    "scenario list": says("Adlai", "The scenarios list is the only place to create or delete a scenario. Its add button is at the far right of its label's line."),
    "take options": says("Adlai", "Put options into any number of scenarios, and take them out."),
    "nest scenarios": says("Adlai", "Put a scenario into another. The outer one then holds all of its options."),
    drag: says("Adlai", "Drag options into a scenario, and drag a scenario into another."),
    exclusion: says("Peter", "Never hold two options that exclude each other. The page asks which to keep."),
    "change in scenario": says("Adlai", "Changing an option in a scenario replaces it there, and the page asks which other scenarios should change too."),
    "change from list": says("Claude", "Changing an option from the list asks about each scenario, and none changes by itself."),
    "empty scenario": says("Adlai", "An empty scenario can't be saved."),
    pins: says("Adlai", "Pin the scenarios I care about, for the whole company, and see which are pinned."),
    "cash flow views": says("Adlai", "See every pinned scenario alike, one over the rest, or left against right."),
    "choose the view": says("Adlai", "Choose what the chart shows from the pinned cards: hover to look, click to keep."),
    figures: says("Claude", "Compare the pinned scenarios by cash at the end and the day it runs out."),
  },
});

export const payroll = within(scenarios, "Payroll", {
  adds: {
    "no scroll": says("Adlai", "Nothing on the page scrolls, not even the list of changes. A list says what it does when its rows don't fit."),
    "charts together": says("Adlai", "Cash flow and the builder's chart that shares its x-axis are always in view together."),
  },
});

export const licenses = within(scenarios, "Licenses", {
  overrides: {
    "time scale": replaced({
      by: "Claude",
      says: "License Mix keeps its own time axis, in its own card apart from Cash Flow.",
      because: "It counts whole months with quarter ticks, not the days Cash Flow draws.",
    }),
  },
});

export const timeline = within(within(forecasting, "Timeline"), "Timeline", {
  adds: {
    "cash flow overview": says("Adlai", "See my cash flow from a high level, over the whole horizon."),
    "one day": says("Adlai", "See what happens on any one day: money in, out, net and the balance."),
    "what fires": says("Adlai", "See what, if anything, fires on that day."),
    "other days": says("Adlai", "See what other days that item fires on."),
    why: says("Adlai", "See the context used to decide that it fires."),
    "pick scenario": says("Claude", "Choose which scenario I'm looking at."),
    "horizon dates": says("Claude", "See the dates the horizon covers."),
    "move day": says("Claude", "Move to any day: drag along the cash flow, or jump to a day an item fires."),
  },
});
