// The page's data: one typed model, written right after the constraints and
// before any layout (sui-page-design step 1, item 7). Types only. The views
// read only this model; the prototype fills it from sample data in named
// states (sample.ts), the app from its engine. See prototypes/timeline/page.ts.

/** Anything the engine has not answered yet, or could not. A view draws
 *  pending as pending and failed with its reason, never a fallback. */
export type Read<T> =
  | { readonly kind: "pending" }
  | { readonly kind: "failed"; readonly reason: string }
  | { readonly kind: "ready"; readonly value: T };

/** Everything the page reads. */
export interface PageReads {}

/** Everything the page sends, and how a send can be refused. */
export interface PageSends {}

export interface Page { readonly reads: PageReads; readonly sends: PageSends }
