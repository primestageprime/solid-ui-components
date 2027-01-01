import { describe, expect, it } from "vitest";
import { apply, dump, isSoleOwner, open, save, discard, edit, statusOf, type People } from "./people-access.model";

const ROLES = ["Owner", "Member"];
const AT = "2027-01-01";
const base: People = {
  people: [
    { email: "dana@x.co", name: "Dana", invited: AT, joined: AT },
    { email: "lee@x.co", name: "Lee", invited: AT, joined: AT },
  ],
  grants: [
    { email: "dana@x.co", scope: "app", role: "Owner" },
    { email: "lee@x.co", scope: "app", role: "Member" },
  ],
};
const ok = (r: ReturnType<typeof apply>): People => {
  if (!r.ok) throw new Error(r.refused);
  return r.value;
};
const refusal = (r: ReturnType<typeof apply>) => (r.ok ? "" : r.refused);

describe("invite", () => {
  it("adds an invited person with one grant", () => {
    const s = ok(apply(ROLES, base, { kind: "invite", email: " Mo@X.co ", scope: "app", role: "Member", at: AT }));
    expect(statusOf(s.people[2])).toBe("invited");
    expect(s.grants).toContainEqual({ email: "mo@x.co", scope: "app", role: "Member" });
  });
  it("adds only a grant when the person exists", () => {
    const s = ok(apply(ROLES, base, { kind: "invite", email: "lee@x.co", scope: "ops", role: "Owner", at: AT }));
    expect(s.people).toHaveLength(2);
    expect(s.grants).toHaveLength(3);
  });
  it("refuses a bad address, a repeat and a revoked person", () => {
    const invite = (state: People, email: string) =>
      refusal(apply(ROLES, state, { kind: "invite", email, scope: "app", role: "Member", at: AT }));
    expect(invite(base, "nope")).toBe("Not an email address");
    expect(invite(base, "lee@x.co")).toBe("Already invited here");
    const revoked = ok(apply(ROLES, base, { kind: "revoke", email: "lee@x.co", at: AT }));
    expect(invite(revoked, "lee@x.co")).toBe("Revoked: restore first");
  });
});

describe("revoke and delete", () => {
  it("revoke keeps the person and grants; restore brings access back", () => {
    const s = ok(apply(ROLES, base, { kind: "revoke", email: "lee@x.co", at: AT }));
    expect(statusOf(s.people[1])).toBe("revoked");
    expect(s.grants).toHaveLength(2);
    expect(statusOf(ok(apply(ROLES, s, { kind: "restore", email: "lee@x.co" })).people[1])).toBe("active");
  });
  it("delete removes the person and grants", () => {
    const s = ok(apply(ROLES, base, { kind: "delete", email: "lee@x.co" }));
    expect(s.people).toHaveLength(1);
    expect(s.grants).toHaveLength(1);
  });
});

describe("last owner", () => {
  it("cannot be revoked, deleted, demoted or removed from the place", () => {
    expect(isSoleOwner(ROLES, base, "dana@x.co")).toBe(true);
    for (const e of [
      { kind: "revoke", email: "dana@x.co", at: AT },
      { kind: "delete", email: "dana@x.co" },
      { kind: "role", email: "dana@x.co", scope: "app", role: "Member" },
      { kind: "leave", email: "dana@x.co", scope: "app" },
    ] as const)
      expect(refusal(apply(ROLES, base, e))).toBe("The last owner stays");
  });
  it("can go once another active owner exists; an invited owner does not count", () => {
    const invited = ok(apply(ROLES, base, { kind: "invite", email: "mo@x.co", scope: "app", role: "Owner", at: AT }));
    expect(isSoleOwner(ROLES, invited, "dana@x.co")).toBe(true);
    const two = ok(apply(ROLES, base, { kind: "role", email: "lee@x.co", scope: "app", role: "Owner" }));
    expect(refusal(apply(ROLES, two, { kind: "delete", email: "dana@x.co" }))).toBe("");
  });
});

describe("sync", () => {
  const promote = { kind: "role", email: "lee@x.co", scope: "app", role: "Owner" } as const;
  const roleSeen = (s: People) => s.grants.find((g) => g.email === "lee@x.co")?.role;
  it("live publishes each edit", () => {
    const b = edit(ROLES, "live", open(base), promote);
    expect(b.ok && roleSeen(b.value.saved)).toBe("Owner");
  });
  it("on save publishes only at save, and discard drops the draft", () => {
    const b = edit(ROLES, "save", open(base), promote);
    if (!b.ok) throw new Error(b.refused);
    expect(roleSeen(b.value.saved)).toBe("Member");
    expect(roleSeen(b.value.draft)).toBe("Owner");
    expect(roleSeen(save(b.value).saved)).toBe("Owner");
    expect(roleSeen(discard(b.value).draft)).toBe("Member");
  });
});

it("dumps the state as text", () => {
  expect(dump(base)).toBe("dana@x.co | active | app:Owner\nlee@x.co | active | app:Member");
});
