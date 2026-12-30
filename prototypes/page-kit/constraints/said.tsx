// Answers given in the thread, shown on the open page at once (Adlai
// 2026-12-23: the wait between an answer and seeing it was too long). Claude
// writes each one to the page's store the moment it is given, before building
// anything; the page follows the store live, so it shows "answered, being
// built" with no rebuild. Once a piece of behaviour is built and published,
// Claude takes its answer off this list.
//
// Claude writes, with db_write on the page's artifact:
//   set answers/<key>-said  { value: JSON.stringify(Said[]) }
import { attrValue } from "../../../src/internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { createKept } from "./kept";

export interface Said { readonly ask: string; readonly answer: string; readonly by: string; readonly at: string }

const isSaid = (x: unknown): x is Said =>
  typeof x === "object" && x !== null && ["ask", "answer", "by", "at"].every((k) => typeof (x as Record<string, unknown>)[k] === "string");

/** The answers being built for this page (`key` as in createNeedsPage). */
export const createSaid = (key: string) => createKept<readonly Said[]>(`${key}-said`, (raw) => (Array.isArray(raw) ? raw.filter(isSaid) : []));

export const BeingBuilt: Component<{ said: readonly Said[] }> = (p) => (
  <Show when={p.said.length}>
    <section class="nd-building">
      <b>{`Answered, being built (${p.said.length})`}</b>
      <ul>
        <For each={p.said}>{(s) => (
          <li><span class="nd-muted">{s.ask}</span> {s.answer} <span class="nd-by" data-by={attrValue(s.by)}>{`${s.by}, ${s.at}`}</span></li>
        )}</For>
      </ul>
    </section>
  </Show>
);
