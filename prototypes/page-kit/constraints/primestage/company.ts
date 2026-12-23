// PrimeStage's constraints: the company, the types of app it builds, and SUI.
// This repo is public. Write design rules here, never a client's name, anyone's
// pay, a real figure, an internal address or how something is secured.
// "Claude" as the author marks a proposal nobody has agreed to yet.
import { appType, company, library, says } from "../model";

declare module "../model" {
  interface People { readonly Adlai: true; readonly Peter: true }
}

export const primestage = company("PrimeStage", {
  dates: says("Adlai", "Show dates as YYYY-MM-DD by default."),
  "date setting": says("Adlai", "Each person can choose another date format in a settings menu."),
  // Lists of things people can add to, change or delete from.
  "list label": says("Peter", "An editable list has its label at the top left."),
  "list add": says("Peter", "The button that adds an item is on the label's line."),
  "list add place": says("Claude", "The add button is at the far right of that line."),
  "list delete": says("Peter", "Each item that can be deleted has its own delete button, muted until its row is hovered."),
  "list edit": says("Peter", "Edit an item in place where a control allows it. Otherwise its edit button opens the full detail in a modal."),
  "list without hover": says("Claude", "Muted still means visible. Row buttons show in full on a touch screen, and when the keyboard is in the row."),
});
/** Company rules that any part of a page can break, for `needsOf`. A part that
 *  has nothing to do with one can't break it, so it holds there by itself. */
export const partRules = {
  dates: "parts", "list label": "parts", "list add": "parts", "list add place": "parts",
  "list delete": "parts", "list edit": "parts", "list without hover": "parts",
} as const satisfies Partial<Record<keyof typeof primestage.holds, "parts">>;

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

/** Our components. A constraint here holds for every component and for no app.
 *  A component is `within(sui, "Name", ...)`, and only needs an entry in
 *  COMPONENTS (index.ts) once it says or overrides something of its own. */
export const sui = library(primestage, "SUI", {
  adds: { sizing: says("Adlai", "In each direction a component either fills the space it's given or wraps its content.") },
});
