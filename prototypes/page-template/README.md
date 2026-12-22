# Page template

Copy this folder to `prototypes/<page>/` at step 0 of the `sui-page-design`
skill. It holds only the page's own files; everything else comes from
`../page-kit/` (see its README).

- `main.tsx`: the page's blueprint (an example, Scenarios at step 2; replace
  its sections) and `startPage`.
- `needs.json`: each section's need in words, searched in SUI on every build.
- `log.ts`, `friction.ts`, `notebook/main.tsx`: the run notebook's data and
  the prototype's link.
