// PrimeStage's constraints: the company, and the types of app it builds.
// This repo is public. Write design rules here, never a client's name, anyone's
// pay, a real figure, an internal address or how something is secured.
// "Claude" as the author marks a proposal nobody has agreed to yet.
import { appType, company, says } from "../model";

declare module "../model" {
  interface People { readonly Adlai: true; readonly Peter: true }
}

export const primestage = company("PrimeStage", {
  dates: says("Adlai", "Show dates as YYYY-MM-DD by default."),
  "date setting": says("Adlai", "Each person can choose another date format in a settings menu."),
});

export const authenticated = appType(primestage, "Authenticated", {
  adds: { profile: says("Adlai", "The top right corner holds the signed-in person's profile, with their settings.") },
});
export const multiUser = appType(primestage, "Multi-user on SpacetimeDB", {
  adds: {
    presence: says("Adlai", "Show who else has this company open."),
    "presence privacy": says("Claude", "Never show anyone from another company."),
  },
});
/** No sign-in, so none of `authenticated`. */
export const anonymous = appType(primestage, "Anonymous");
