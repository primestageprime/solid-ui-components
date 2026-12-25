// ============================================
// DRAFT — SUI parts whose page is not settled yet (Adlai 2026-12-24).
//
// A SUI release takes everything on `staging`, so page A's release would also
// ship page B's half-finished parts. A new part for a page that is still being
// shaped lives under `src/draft/` and is exported only from this barrel, which
// the package does not publish (no `./draft` in package.json `exports`, and
// no file under `src/` outside this folder may import from here;
// `draft.test.ts` fails otherwise). Page prototypes import it from source
// (`../../src/draft`). The source files still ship in the tarball's `src/`;
// what a release leaves out is the export.
//
// When the part's page is settled (`prototypes/page-kit/settled.ts`), one
// commit moves it to `src/components/` and exports it from the root barrel.
// ============================================
// Empty: ActionPill moved to src/components/ when its page was settled.
export {};
