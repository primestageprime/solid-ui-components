// A section's options as SUI's search found them on the last build
// (search.mjs writes the page's search.json). The page supplies demos, one
// per part, on its boxes' `options`; this file decides which are offered.
import type { Component } from "solid-js";
import { EmptyState, TextBody, TextTitle } from "../../src/index";
import type { Option } from "./blueprint";

export interface Search {
  /** The SUI commit searched, and staging's head when it was searched. */
  readonly sui: string | null;
  readonly staging: string | null;
  readonly sections: Readonly<Record<string, { readonly need: string; readonly parts: readonly { readonly part: string; readonly summary: string }[] }>>;
  /** Every part SUI marks deprecated, with the part it names instead. */
  readonly deprecated: Readonly<Record<string, string | null>>;
}

let search: Search | null = null;
export const useSearch = (s: Search): void => {
  search = s;
};
/** The SUI commit the page's options were searched on, if any. */
export const searchedOn = (): string | null => search?.sui ?? null;

const isDeprecated = (part: string) => search !== null && part in search.deprecated;

/** A found part the page has no demo for yet: shown, so it can't be missed. */
const newPart = (part: string, summary: string): Option => {
  const Demo: Component = () => (
    <EmptyState>
      <TextTitle>New on SUI staging: {part}</TextTitle>
      <TextBody>{summary || "No summary in SUI."} No demo on this page yet: add one to see it here.</TextBody>
    </EmptyState>
  );
  return { part, why: `Found by SUI's search on ${search?.sui ?? "staging"}; this page has no demo for it yet.`, demo: Demo, sizing: { w: "grows", h: "grows" } };
};

/** The options a section offers: in the search's order, the page's demo for
 *  each part it found (or a "new" stand-in), then the page's other demos.
 *  An option the page marks `best` comes first. A part SUI marks deprecated
 *  is never offered. A section with no need in
 *  needs.json offers the page's demos as they are, less deprecated parts. */
export const searchedOptions = (section: string, demos: readonly Option[] | undefined): readonly Option[] | undefined => {
  const current = demos?.filter((o) => !isDeprecated(o.part));
  const found = search?.sections[section];
  if (!found) return current;
  const byPart = new Map((current ?? []).map((o) => [o.part, o]));
  const fromSearch = found.parts.map((f) => byPart.get(f.part) ?? newPart(f.part, f.summary));
  const rest = (current ?? []).filter((o) => !found.parts.some((f) => f.part === o.part));
  const all = [...fromSearch, ...rest];
  return [...all.filter((o) => o.best), ...all.filter((o) => !o.best)];
};

/** Where a stored pick goes now: a move the page names, else the successor of
 *  a part SUI marks deprecated, else the pick as it was. */
export const movedPick = (
  section: string,
  part: string,
  moved: Readonly<Record<string, Readonly<Record<string, string>>>> | undefined,
): string => moved?.[section]?.[part] ?? (isDeprecated(part) ? search?.deprecated[part] ?? part : part);
