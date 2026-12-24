// Thorcasting (the app; this file keeps its old name): the app, its sections and their views. A constraint goes at the
// widest level where it's true. See company.ts for what may not be written here.
import { app, law, replaced, says, within } from "../model";
import { authenticated, multiUser } from "./company";

export const forecasting = app([authenticated, multiUser], "Thorcasting", {
  adds: {
    header: says("Adlai", {
      problem: "When I move between pages, the things that belong to the whole app should stay put.",
      today: "Every page shows the same Thorcasting header.",
      breaks: "The company switcher is missing on one page.",
      guessed: true,
    }),
    horizon: says("Adlai", {
      problem: "When I've chosen how far ahead to look, I shouldn't have to choose it again on the next page.",
      today: "The time horizon is sticky: a choice made on one page still holds on the next.",
      breaks: "I pick two years on Timeline, open Scenarios, and it shows one year.",
      guessed: true,
    }),
    // Adlai, 2026-12-23: app-wide; "We have a Horizon component that already
    // contains the start and end dates."
    "horizon dates": says("Adlai", {
      problem: "When I pick a horizon, I need to know which days it covers.",
      today: "Every horizon choice shows its start and end dates: SUI's HorizonRangePicker.",
      breaks: "It says \"1y\" and nothing else.",
    }),
    saving: says("Adlai", {
      problem: "When I work alone, I'd like to try things before they count, and not pay for a database write on every change. When someone else is there, we need to see each other's changes.",
      today: "Alone, changes wait for Save. With someone else there, each change saves by itself.",
      breaks: "Two people have the company open, and one of them has unsaved changes the other can't see.",
      guessed: true,
    }),
    "one fold": law("Peter", {
      problem: "When I compare two figures on a screen, they must come from the same forecast.",
      today: "Everything on a screen about one scenario and draft reads one fold result.",
      breaks: "A panel says cash runs out while the gauge beside it says solvent.",
    }),
    "time scale": law("Peter", {
      problem: "When I look from one time chart to another, the same day must be in the same place.",
      today: "Time charts that share a screen share one time scale and plot area.",
      breaks: "March starts 3 pixels further left on one chart than on the other.",
    }),
  },
  overrides: {
    dates: replaced({
      by: "Claude",
      today: "Show dates as YYYY-MM-DD by default, except month names along a chart's time axis.",
      breaks: "The day card beside the chart drops the year too.",
      because: "A full date on every tick doesn't fit, and people look for months on a cash flow chart.",
    }),
  },
});

const scenarios = within(forecasting, "Scenarios", {
  adds: {
    "cash flow place": says("Adlai", {
      problem: "When I change anything in a scenario, I need to see what it does to my cash.",
      today: "Cash flow is at the top of the page. The panels under it can change.",
      breaks: "Opening a builder replaces the cash flow chart.",
      guessed: true,
    }),
    "builder tabs": says("Adlai", {
      problem: "When I'm in one builder, I need to get to any other and back without losing my place.",
      today: "Every page shares the section's structure.",
      breaks: "One builder has no way back to the others.",
      guessed: true,
    }),
    "builder chart": law("Adlai", {
      problem: "When I set an option in a builder, I need to give it a date, so that it becomes an entry in the forecast.",
      today: "Every builder has one chart on exactly the Cash Flow x-axis. Any other chart may use its own.",
      breaks: "I pick March 1 on the builder's chart, and the change lands on another day in Cash Flow.",
    }),
  },
});

export const compose = within(scenarios, "Compose", {
  adds: {
    options: says("Adlai", {
      problem: "I need to see the options I have: what each one changes, to what, and from which day.",
      breaks: "An option is listed by name only, with no start day.",
    }),
    "option to builder": says("Adlai", {
      problem: "From an option, I need to get to the builder that sets its value.",
      breaks: "I have to find the right builder myself.",
    }),
    scenarios: says("Adlai", {
      problem: "I need to see the scenarios I have, and each one's options in time order.",
      breaks: "A scenario's options are in the order they were added.",
    }),
    "scenario list": says("Adlai", {
      problem: "When I want to create or delete a scenario, there should be one place to do it.",
      today: "The scenarios list is that place. Its add button is at the far right of its label's line.",
      breaks: "A second \"New scenario\" button at the top of the page.",
      guessed: true,
    }),
    "take options": says("Adlai", {
      problem: "I need to put options into any number of scenarios, and take them out.",
      breaks: "Putting an option into a second scenario removes it from the first.",
    }),
    "nest scenarios": says("Adlai", {
      problem: "I need to put a scenario into another, so the outer one holds all of its options.",
      breaks: "The outer scenario leaves out one of the inner one's options.",
    }),
    drag: says("Adlai", {
      problem: "When I build a scenario, I'd like to move things straight to where they belong.",
      today: "Drag options into a scenario, and drag a scenario into another.",
      breaks: "A scenario can only be nested through a menu.",
      guessed: true,
    }),
    exclusion: law("Peter", {
      problem: "When two options can't both be true, a scenario mustn't give me a forecast that holds both.",
      today: "A scenario never holds two options that exclude each other. The page asks which to keep.",
      breaks: "Bob is paid two different salaries from the same day, and the chart draws anyway.",
      guessed: true,
    }),
    "change in scenario": says("Adlai", {
      problem: "When I change an option in one scenario, I need to decide whether the others change too.",
      today: "It's replaced there, and the page asks which other scenarios should change too.",
      breaks: "Editing it in one scenario silently changes three others.",
      guessed: true,
    }),
    "change from list": says("Claude", {
      problem: "When I change an option from the list, I need to know every scenario it affects before anything changes.",
      today: "The page asks about each scenario, and none changes by itself.",
      breaks: "Every scenario that uses it changes at once.",
    }),
    "empty scenario": says("Adlai", {
      problem: "When I see a scenario in the list, it should say something the baseline doesn't.",
      today: "An empty scenario can't be saved.",
      breaks: "A saved scenario with no options draws the baseline under another name.",
      guessed: true,
    }),
    pins: says("Adlai", {
      problem: "I need the whole company to see which scenarios we care about.",
      today: "Pins are shared by the company, and the page shows which scenarios are pinned.",
      breaks: "I pin a scenario and a colleague doesn't see it pinned.",
    }),
    "cash flow views": says("Adlai", {
      problem: "I need to see every pinned scenario alike, one over the rest, or left against right.",
      breaks: "Two scenarios can be compared only by switching between them.",
    }),
    "choose the view": says("Adlai", {
      problem: "When I compare scenarios, I'd like to try a view before I settle on it.",
      today: "Choose what the chart shows from the pinned cards: hover to look, click to keep.",
      breaks: "Hovering loses the view I had chosen.",
      guessed: true,
    }),
    figures: says("Claude", {
      problem: "When I compare scenarios, I need to know which one leaves me better off without reading it off the chart.",
      today: "Compare the pinned scenarios by cash at the end and the day it runs out.",
      breaks: "Only the lines are shown, and two of them end close together.",
    }),
  },
});

export const payroll = within(scenarios, "Payroll", {
  adds: {
    "no scroll": says("Adlai", {
      problem: "When I change pay, I need to see everything the change affects at once.",
      today: "Nothing on the page scrolls, not even the list of changes. A list says what it does when its rows don't fit.",
      breaks: "The ninth pay row is below the edge, and nothing says it's there.",
      guessed: true,
    }),
    "charts together": says("Adlai", {
      problem: "When I move a pay date, I need to see pay and cash change together.",
      today: "Cash flow and the builder's chart that shares its x-axis are always in view together.",
      breaks: "On a short window the Pay Levels chart is pushed off the page.",
      guessed: true,
    }),
  },
});

export const licenses = within(scenarios, "Licenses");

export const timeline = within(within(forecasting, "Timeline"), "Timeline", {
  adds: {
    "cash flow overview": says("Adlai", {
      problem: "I need to see my cash flow from a high level, over the whole horizon.",
      breaks: "Only part of the horizon fits, and the rest is out of view.",
    }),
    "one day": says("Adlai", {
      problem: "I need to see what happens on any one day: money in, out, net and the balance.",
      breaks: "The day shows its balance but not what came in.",
    }),
    "what fires": says("Adlai", {
      problem: "I need to see what, if anything, fires on that day.",
      breaks: "Nothing fires, and the panel is blank instead of saying so.",
    }),
    "other days": says("Adlai", {
      problem: "I need to see what other days that item fires on.",
      breaks: "Only the next day is shown.",
    }),
    why: says("Adlai", {
      problem: "I need to see the context used to decide that it fires.",
      breaks: "The item says it fired, but not which rule or date caused it.",
    }),
    // Adlai, 2026-12-23: "the whole point of it is that it's a debug page. It
    // allows me to see precisely what fires on given days and why."
    "pick scenario": says("Adlai", {
      problem: "When a scenario behaves in a way I don't expect, I need to switch to it right on this page, to see what fires on given days and why.",
      today: "Choose the scenario on the page.",
      breaks: "The page shows one scenario, and switching means going to another page.",
    }),
    // Adlai, 2026-12-23: "both for the moment".
    "move day": says("Adlai", {
      problem: "When something on one day raises a question, I need to get to the day that answers it.",
      today: "Drag along the cash flow, or jump to a day an item fires.",
      breaks: "I have to drag day by day to reach the next payment.",
    }),
    // Adlai, 2026-12-24, card: "Yes, like the app".
    "every owner": says("Adlai", {
      problem: "I need to see everything that moves cash on the day, not only my config lines.",
      today: "The day's list holds every line of the forecast (with the option that made it, where there is one) and every open receivable or payable, each marked by kind.",
      breaks: "The day's total counts an open invoice that the list doesn't show.",
    }),
    // Adlai, 2026-12-24, card: "Yes, open where it's set" (company constraint `links out`).
    "open where set": says("Adlai", {
      problem: "Once I see why an item fires wrongly, I need to go fix it.",
      today: "Each item opens the screen where it is set (its builder tab, or Configure), on that exact item, in the same scenario, also when the scenario isn't saved.",
      breaks: "The arrow opens the builder on its first tab, and I hunt for the item.",
    }),
  },
});
