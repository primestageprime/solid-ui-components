// People and access (roundtuit #1003). One record does both modules: a grant is
// person x scope x role. Without Spaces the only scope is APP; with it, spaces
// are more scopes. Pure: no I/O, no signals.

export const APP = "app";

export type Person = {
  email: string;
  name?: string;
  invited: string;
  joined?: string;
  lastActive?: string;
  revoked?: string;
};
export type Grant = { email: string; scope: string; role: string };
export type People = { people: Person[]; grants: Grant[] };
export type Status = "invited" | "active" | "revoked";
export type Sync = "live" | "save";

export type Edit =
  | { kind: "invite"; email: string; scope: string; role: string; at: string }
  | { kind: "resend"; email: string; at: string }
  | { kind: "accept"; email: string; at: string }
  | { kind: "role"; email: string; scope: string; role: string }
  | { kind: "leave"; email: string; scope: string }
  | { kind: "revoke"; email: string; at: string }
  | { kind: "restore"; email: string }
  | { kind: "delete"; email: string };

export type Result<T> = { ok: true; value: T } | { ok: false; refused: string };

const yes = <T>(value: T): Result<T> => ({ ok: true, value });
const no = <T>(refused: string): Result<T> => ({ ok: false, refused });

export const statusOf = (p: Person): Status =>
  p.revoked ? "revoked" : p.joined ? "active" : "invited";

const isActive = (s: People, email: string): boolean =>
  s.people.some((p) => p.email === email && statusOf(p) === "active");

/** Is `email` the only active owner of some scope? `roles[0]` is the owner. */
export const isSoleOwner = (roles: string[], s: People, email: string): boolean => {
  const owners = (scope: string) =>
    s.grants.filter((g) => g.scope === scope && g.role === roles[0] && isActive(s, g.email));
  return s.grants.some((g) => {
    const found = owners(g.scope);
    return g.email === email && found.length === 1 && found[0].email === email;
  });
};

const ownerlessAfter = (roles: string[], before: People, after: People): boolean =>
  before.grants.some((g) => {
    const owned = (s: People) =>
      s.grants.some((x) => x.scope === g.scope && x.role === roles[0] && isActive(s, x.email));
    return owned(before) && !owned(after);
  });

const patch = (s: People, email: string, change: Partial<Person>): People => ({
  ...s,
  people: s.people.map((p) => (p.email === email ? { ...p, ...change } : p)),
});

const without = (s: People, email: string, scope: string): Grant[] =>
  s.grants.filter((g) => !(g.email === email && g.scope === scope));

const invite = (s: People, e: Extract<Edit, { kind: "invite" }>): Result<People> => {
  const email = e.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return no("Not an email address");
  const known = s.people.find((p) => p.email === email);
  if (known?.revoked) return no("Revoked: restore first");
  if (s.grants.some((g) => g.email === email && g.scope === e.scope))
    return no("Already invited here");
  return yes({
    people: known ? s.people : [...s.people, { email, invited: e.at }],
    grants: [...s.grants, { email, scope: e.scope, role: e.role }],
  });
};

const change = (s: People, e: Exclude<Edit, { kind: "invite" }>): People => {
  switch (e.kind) {
    case "resend":
      return patch(s, e.email, { invited: e.at });
    case "accept":
      return patch(s, e.email, { joined: e.at, lastActive: e.at });
    case "role":
      return { ...s, grants: [...without(s, e.email, e.scope), { email: e.email, scope: e.scope, role: e.role }] };
    case "leave":
      return { ...s, grants: without(s, e.email, e.scope) };
    case "revoke":
      return patch(s, e.email, { revoked: e.at });
    case "restore":
      return patch(s, e.email, { revoked: undefined });
    case "delete":
      return {
        people: s.people.filter((p) => p.email !== e.email),
        grants: s.grants.filter((g) => g.email !== e.email),
      };
  }
};

export const apply = (roles: string[], s: People, e: Edit): Result<People> => {
  if (e.kind === "invite") return invite(s, e);
  const next = change(s, e);
  return ownerlessAfter(roles, s, next) ? no("The last owner stays") : yes(next);
};

// --- Sync: the same edits, published at once or at save --------------------

export type Book = { saved: People; draft: People };

export const open = (s: People): Book => ({ saved: s, draft: s });
export const save = (b: Book): Book => open(b.draft);
export const discard = (b: Book): Book => open(b.saved);

export const edit = (roles: string[], sync: Sync, b: Book, e: Edit): Result<Book> => {
  const r = apply(roles, b.draft, e);
  if (!r.ok) return no(r.refused);
  return yes(sync === "live" ? open(r.value) : { saved: b.saved, draft: r.value });
};

/** Headless observation: one line per person. */
export const dump = (s: People): string =>
  s.people
    .map((p) => {
      const grants = s.grants.filter((g) => g.email === p.email).map((g) => `${g.scope}:${g.role}`);
      return `${p.email} | ${statusOf(p)} | ${grants.join(", ")}`;
    })
    .join("\n");
