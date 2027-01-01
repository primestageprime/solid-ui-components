// Sample data for the People bench (roundtuit #1003). Fixed values, no fetching.
import { APP, type People } from "./people-access.model";

export const TODAY = "2027-01-01";
export const ROLES = ["Owner", "Editor", "Viewer"];
export const SPACES = [
  { id: "ops", label: "Operations" },
  { id: "books", label: "Accounting" },
];

export const SAMPLE: People = {
  people: [
    {
      email: "dana@acme.co",
      name: "Dana Ortiz",
      invited: "2026-10-02",
      joined: "2026-10-02",
      lastActive: "2027-01-01",
    },
    {
      email: "lee@acme.co",
      name: "Lee Park",
      invited: "2026-11-15",
      joined: "2026-11-16",
      lastActive: "2026-12-29",
    },
    {
      email: "sam.whitfield@northharbor.example",
      name: "Sam Whitfield",
      invited: "2026-09-01",
      joined: "2026-09-03",
      lastActive: "2026-10-12",
      revoked: "2026-12-01",
    },
    { email: "mo@acme.co", invited: "2026-12-28" },
  ],
  grants: [
    { email: "dana@acme.co", scope: APP, role: "Owner" },
    { email: "dana@acme.co", scope: "ops", role: "Owner" },
    { email: "dana@acme.co", scope: "books", role: "Owner" },
    { email: "lee@acme.co", scope: APP, role: "Editor" },
    { email: "lee@acme.co", scope: "ops", role: "Editor" },
    { email: "sam.whitfield@northharbor.example", scope: APP, role: "Viewer" },
    { email: "mo@acme.co", scope: APP, role: "Viewer" },
    { email: "mo@acme.co", scope: "books", role: "Editor" },
  ],
};
