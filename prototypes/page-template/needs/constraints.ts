// STARTER: replace with your page's constraints. A neutral example: a team
// directory in an app of a made-up company. Each constraint goes at the widest
// level where it is true; a narrower level overrides it only by naming it, with
// a reason. Your own company's constraints live outside this public repo.
import { app, appType, company, replaced, says, within } from "../../page-kit/constraints/model";

declare module "../../page-kit/constraints/model" {
  interface People { readonly Sam: true }
}

const example = company("Example Co", {
  dates: says("Sam", {
    problem: "When I read a date, I need to know which day it means.",
    today: "Write dates as YYYY-MM-DD by default.",
    breaks: "A list shows 03/04/2027.",
  }),
});
const signedIn = appType(example, "Signed-in app", {
  adds: {
    profile: says("Sam", {
      problem: "When I want my settings, I need to find them in the same place on every page.",
      today: "The top right corner holds the signed-in person's profile.",
      breaks: "One page has settings in a side menu.",
    }),
  },
});
const directory = app([signedIn], "Directory", {
  adds: { "pick team": says("Sam", { problem: "I need to choose which team I'm looking at.", breaks: "The page shows a team and never names it." }) },
});
const people = within(directory, "People");
export const view = within(people, "Team", {
  adds: {
    "see people": says("Sam", { problem: "I need to see everyone on the team, with their role.", breaks: "Someone is listed without a role." }),
    "find person": says("Claude", {
      problem: "When the team is large, I need to find a person quickly.",
      today: "Type part of their name.",
      breaks: "I have to scroll through everyone.",
    }),
  },
  overrides: {
    dates: replaced({ by: "Sam", today: "Write start dates as the month and year only.", breaks: "A start date shows its day.", because: "Nobody needs the day someone joined." }),
  },
});
