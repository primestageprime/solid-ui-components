// STARTER: replace with your page's constraints. A neutral example: a team
// directory in an app of a made-up company. Each constraint goes at the widest
// level where it is true; a narrower level overrides it only by naming it, with
// a reason. Your own company's constraints live outside this public repo.
import { app, appType, company, replaced, says, within } from "../../page-kit/constraints/model";

declare module "../../page-kit/constraints/model" {
  interface People { readonly Sam: true }
}

const example = company("Example Co", {
  dates: says("Sam", "Write dates as YYYY-MM-DD by default."),
});
const signedIn = appType(example, "Signed-in app", {
  adds: { profile: says("Sam", "The top right corner holds the signed-in person's profile.") },
});
const directory = app([signedIn], "Directory", {
  adds: { "pick team": says("Sam", "Choose which team I'm looking at.") },
});
const people = within(directory, "People");
export const view = within(people, "Team", {
  adds: {
    "see people": says("Sam", "See everyone on the team, with their role."),
    "find person": says("Claude", "Find a person by typing part of their name."),
  },
  overrides: {
    dates: replaced({ by: "Sam", says: "Write start dates as the month and year only.", because: "Nobody needs the day someone joined." }),
  },
});
