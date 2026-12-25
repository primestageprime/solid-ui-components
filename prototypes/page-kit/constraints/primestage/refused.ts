// What the compiler refuses. Each marked line must be an error, so type-checking
// this file is the test. Nothing imports it.
import { app, appType, dropped, law, nonBlank, replaced, says, sure, within } from "../model";
import { anonymous, authenticated, multiUser, primestage, sui } from "./company";
import { VIEWS } from "./index";

const because = "A reason.";
const breaks = "An example.";
const one = app([authenticated, multiUser], "One", { adds: { header: says("Claude", { problem: "A header.", breaks }) } });
const section = within(one, "Section");
const view = within(section, "View");


// @ts-expect-error an override with no reason
within(one, "X", { overrides: { header: replaced({ by: "Claude", today: "None.", breaks }) } });
// @ts-expect-error a blank reason
within(one, "X", { overrides: { header: dropped({ by: "Claude", because: "  " }) } });
// @ts-expect-error a hand-made override that skips the reason check
within(one, "X", { overrides: { header: { kind: "dropped", by: "Claude", because: "" } } });
// @ts-expect-error typed-in text that nobody checked
dropped({ by: "Claude", because: String(1) });
const typed = nonBlank(String(1));
if (typed) dropped({ by: "Claude", because: typed }); // once checked, it's fine
// @ts-expect-error an override of nothing: no such topic above
within(one, "X", { overrides: { headr: dropped({ by: "Claude", because }) } });
// @ts-expect-error restating an inherited topic without calling it an override
within(one, "X", { adds: { dates: says("Claude", { problem: "Some other way.", breaks }) } });
// @ts-expect-error a name nobody added to People
says("Adali", { problem: "A typo.", breaks });
// @ts-expect-error nothing nests inside a view
within(view, "X");
// @ts-expect-error a topic that doesn't hold on this view
VIEWS.timeline.holds.pins;
// @ts-expect-error an anonymous app has no profile to override
app([anonymous], "X", { overrides: { profile: dropped({ by: "Claude", because }) } });

const list = within(sui, "Some list", { overrides: { "list add": dropped({ by: "Claude", because }) } });
// @ts-expect-error a component can't speak of what only an app holds
within(sui, "X", { overrides: { saving: dropped({ by: "Claude", because }) } });
// @ts-expect-error a component override with no reason
within(sui, "X", { overrides: { sizing: replaced({ by: "Claude", today: "None.", breaks }) } });
// @ts-expect-error what holds for every component doesn't hold on a view
VIEWS.timeline.holds.sizing;
// @ts-expect-error nothing nests inside a component
within(list, "X");

const sharedScreen = appType(primestage, "Shared screen", { adds: { profile: says("Claude", { problem: "No profile shows.", breaks }) } });
// @ts-expect-error two types disagree on profile, and the app doesn't settle it
app([authenticated, sharedScreen], "X", {});
app([authenticated, sharedScreen], "X", { overrides: { profile: dropped({ by: "Claude", because }) } });

// @ts-expect-error only a person makes a law
law("Claude", { problem: "A law.", breaks });
// @ts-expect-error only a person overrides a law
sure({ by: "Claude", because, wrong: "Two figures disagree." });
// @ts-expect-error overriding a law without saying what goes wrong
sure({ by: "Adlai", because });
sure({ by: "Adlai", because, wrong: "Two figures disagree." });
// @ts-expect-error a constraint that nothing breaks
says("Adlai", { problem: "A problem." });
// @ts-expect-error a blank problem
says("Adlai", { problem: "", breaks });
// @ts-expect-error a new answer with no example that breaks it
replaced({ by: "Claude", today: "None.", because });
sure({ by: "Adlai", because, wrong: "Two figures disagree.", instead: { today: "Two folds.", breaks } });
