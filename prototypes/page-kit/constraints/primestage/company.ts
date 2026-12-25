// PrimeStage's constraints: the company, the types of app it builds, and SUI.
// This repo is public. Write design rules here, never a client's name, anyone's
// pay, a real figure, an internal address or how something is secured.
// "Claude" as the author marks a proposal nobody has agreed to yet, and
// `guessed` a problem Claude filled in: correct it when you know better.
import { appType, company, law, library, says, within } from "../model";

declare module "../model" {
  interface People { readonly Adlai: true; readonly Peter: true }
}

export const primestage = company("PrimeStage", {
  dates: says("Adlai", {
    problem: "When I read a date, I need to know which day it means without guessing the order of day and month.",
    today: "Show dates as YYYY-MM-DD by default.",
    breaks: "A list shows 03/04/2027.",
    guessed: true,
  }),
  "date setting": says("Adlai", {
    problem: "When I'm used to another date format, I'd like to read dates my way.",
    today: "Each person can choose another date format in a settings menu.",
    breaks: "I pick another format and one page still shows the default.",
    guessed: true,
  }),
  "one chart per kind": says("Adlai", {
    problem: "When I move between pages, I need the same kind of data, such as cash over time, to look and work the same everywhere.",
    today: "Each kind of data has one SUI chart, within reason. The one SUI Cash Flow chart shows a balance over time; a chart that does something completely different stays.",
    breaks: "A new page draws the balance over time with a second chart of its own.",
    guessed: true,
  }),
  "links out": says("Adlai", {
    problem: "When I click something that takes me to another screen, I need to land on exactly what I clicked.",
    today: "Every link out of a page names the screen it opens and what that screen must be able to show, also when the thing isn't saved yet. Each page settles this with its other constraints, before any layout.",
    breaks: "An option's arrow opens its builder on today instead of the option's own start day.",
    guessed: true,
  }),
  // Lists of things people can add to, change or delete from.
  "list label": says("Peter", {
    problem: "When I look at a page, I need to see what each list holds.",
    today: "An editable list has its label at the top left.",
    breaks: "A list of scenarios has no label.",
    guessed: true,
  }),
  "list add": says("Peter", {
    problem: "When I want to add to a list, I need to find the button without searching.",
    today: "The button that adds an item is on the label's line.",
    breaks: "The add button is under the last row, so it moves as the list grows.",
    guessed: true,
  }),
  "list add place": says("Claude", {
    problem: "When I go from one list to another, I'd like the add button to be in the same place.",
    today: "The add button is at the far right of the label's line.",
    breaks: "One list has it beside the label and another at the far right.",
  }),
  "list delete": says("Peter", {
    problem: "When I want to remove one item, I need to see which one I'm removing, and the buttons shouldn't distract me the rest of the time.",
    today: "Each item that can be deleted has its own delete button, muted until its row is hovered.",
    breaks: "One delete button above the list acts on a selected row.",
    guessed: true,
  }),
  "list edit": says("Peter", {
    problem: "When I want to change an item, I'd like to do it where I'm looking, with as few steps as possible.",
    today: "Edit an item in place where a control allows it. Otherwise its edit button opens the full detail in a modal.",
    breaks: "Changing a name opens a modal although the name could be typed in the row.",
    guessed: true,
  }),
  "list without hover": says("Claude", {
    problem: "When I'm on a touch screen or using the keyboard, I need the same row buttons as someone with a mouse.",
    today: "Muted buttons stay visible. They show in full on a touch screen, and when the keyboard is in the row.",
    breaks: "On a tablet there's no sign that a row can be deleted.",
  }),
});
/** Company rules that any part of a page can break, for `needsOf`. A part that
 *  has nothing to do with one can't break it, so it holds there by itself. */
export const partRules = {
  dates: "parts", "one chart per kind": "parts", "links out": "parts", "list label": "parts", "list add": "parts", "list add place": "parts",
  "list delete": "parts", "list edit": "parts", "list without hover": "parts",
} as const satisfies Partial<Record<keyof typeof primestage.holds, "parts">>;

export const authenticated = appType(primestage, "Authenticated", {
  adds: {
    profile: says("Adlai", {
      problem: "When I want my settings or to sign out, I need to find them in the same place in every app.",
      today: "The top right corner holds the signed-in person's profile, with their settings.",
      breaks: "One app keeps settings in a side menu.",
      guessed: true,
    }),
  },
});
export const multiUser = appType(primestage, "Multi-user on SpacetimeDB", {
  adds: {
    presence: says("Adlai", {
      problem: "When I'm working in a company, I need to know who else could be changing the same things.",
      today: "Show who else has this company open.",
      breaks: "A second person opens the company and nothing on my screen says so.",
      guessed: true,
    }),
    "presence privacy": law("Adlai", {
      problem: "When I'm shown as present, only people in my company should see me.",
      today: "Never show anyone from another company.",
      breaks: "A name from another company appears in the list.",
      guessed: true,
    }),
  },
});
/** No sign-in, so none of `authenticated`. */
export const anonymous = appType(primestage, "Anonymous");

/** Our components. A constraint here holds for every component and for no app.
 *  A component is `within(sui, "Name", ...)`, and only needs an entry in
 *  COMPONENTS (index.ts) once it says or overrides something of its own. */
export const sui = library(primestage, "SUI", {
  adds: {
    sizing: says("Adlai", {
      problem: "When I place a component, I need to know how much room it will take.",
      today: "In each direction a component either fills the space it's given or wraps its content.",
      breaks: "A chart keeps a fixed height inside a taller frame and leaves a gap.",
      guessed: true,
    }),
    "selection size": says("Adlai", {
      problem: "When I select something, the page shouldn't move under my pointer.",
      today: "Selecting something never changes its size or moves its neighbours, unless there is a reason it should.",
      breaks: "A selected tab turns bold and pushes the next tab along.",
      guessed: true,
    }),
    curried: says("Adlai", {
      problem: "When a component is agreed, no page should be able to make it look or work differently by accident.",
      today: "A composed component takes only data and callbacks. Every option is already applied, so a page never passes one.",
      breaks: "A page passes a chart height.",
      guessed: true,
    }),
    "one meaning": says("Adlai", {
      problem: "When two things mean the same, they should look and work the same everywhere.",
      today: "One meaning, one component. The theme and the place it sits set its look, never a variant prop.",
      breaks: "Two pages use two different tab components for the same job.",
      guessed: true,
    }),
    "light and dark": says("Adlai", {
      problem: "When I switch theme, I need to find everything where it was.",
      today: "Light and dark show the same structure: the same borders and separators.",
      breaks: "A divider in dark mode is missing in light mode.",
      guessed: true,
    }),
  },
});

/** The one app header (Adlai: "I don't care which we pick as long as it's
 *  consistent. Pick the better one."). Claude picked folding in place. */
export const appTopBar = within(sui, "AppTopBar", {
  adds: {
    "narrow header": says("Claude", {
      problem: "When I use any of our apps in a narrow window, I'd like to find the page links the same way.",
      today: "The page nav folds in place into its own menu. No hamburger, in every app.",
      breaks: "One app shows a hamburger menu at the right.",
    }),
  },
});

/** Agreed with Adlai on 2026-12-24, one drawn version at a time. */
export const datedChoiceCards = within(sui, "DatedChoiceCards", {
  adds: {
    "choices by start": says("Adlai", {
      problem: "When I plan for one thing, I need to see everything I could change about it, and when each change would start.",
      today: "One card per thing, with its choices under the day they start.",
      breaks: "One person's raise and shorter week are on two cards.",
      guessed: true,
    }),
    "press to put in": says("Adlai", {
      problem: "When I try out a plan, I need to put a choice in or take it out in one step, and to see at a glance what is in.",
      today: "A press on a choice puts it in, and a second press takes it out. A choice that is in is highlighted.",
      breaks: "I have to find a small plus button to put a choice in.",
      guessed: true,
    }),
    "nothing open": says("Adlai", {
      problem: "When nothing is open to put a choice in, a press can't do anything, and I need to know why.",
      today: "While nothing is open, no choice can be pressed, and each one says what to open first.",
      breaks: "I press a choice and nothing happens.",
      guessed: true,
    }),
    "what replaces what": says("Adlai", {
      problem: "When I put a choice in, I need to know first if it would push out another one.",
      today: "A choice that excludes another one has a circle. A choice on its own has a square.",
      breaks: "Two salaries for one person look as if both could be in.",
      guessed: true,
    }),
    "edit and delete": says("Adlai", {
      problem: "When a choice is wrong or no longer needed, I need to fix it or remove it where I see it.",
      today: "Each choice has its own edit and delete. A card with more than one choice has Delete all as well.",
      breaks: "A card with one choice has two delete buttons that do the same.",
      guessed: true,
    }),
  },
});

/** Adlai picked the drawn version with the day beside each clause, 2026-12-24. */
export const linkedRule = within(sui, "LinkedRule", {
  adds: {
    "why at a glance": says("Adlai", {
      problem: "When something fires or doesn't, I need to see which part of its rule decided that, and what the day was.",
      today: "Each part of the rule is marked met or not met, next to the day's own value.",
      breaks: "I have to hover over each part to find the one that wasn't met.",
      guessed: true,
    }),
    "both ways": says("Adlai", {
      problem: "When the rule and the day are in two panels, I need to see which fact goes with which part.",
      today: "Pointing at a part lights the facts it reads, and pointing at a fact lights its part. A tap or the keyboard does the same.",
      breaks: "Pointing at a fact lights nothing in the rule.",
      guessed: true,
    }),
    "no false link": says("Claude", {
      problem: "When something looks linked, I expect pointing at it to do something.",
      today: "Only words with another half are underlined.",
      breaks: "The money out is underlined, and pointing at it does nothing.",
    }),
  },
});
