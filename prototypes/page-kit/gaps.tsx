// What a page does that SUI doesn't yet (Adlai 2026-12-23: a fast change on the
// page must make its way back into the SUI component it comes from). Each page
// keeps one typed list beside its code. The page changes first and its entry
// goes in with it, so the list never slows a change. A page with an entry still
// "only here" is not ready to port.
import { attrValue } from "../../src/internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import "./gaps.css";

export type GapState =
  /** Built in this page only. */
  | "only here"
  /** Being built in SUI, in its own thread, for the developer's review. */
  | "building in SUI"
  /** On SUI staging; the page uses it from there. */
  | "on staging";

export interface Gap {
  /** What the page does, in words. */
  readonly what: string;
  /** The SUI component it belongs in, or the new part it needs. */
  readonly belongsIn: string;
  readonly state: GapState;
  /** The staging commit, once it is there. */
  readonly sha?: string;
}

/** True only when nothing is left "only here". */
export const readyToPort = (gaps: readonly Gap[]): boolean => gaps.every((g) => g.state !== "only here");
export const onlyHere = (gaps: readonly Gap[]): readonly Gap[] => gaps.filter((g) => g.state === "only here");

export const SuiGaps: Component<{ gaps: readonly Gap[] }> = (p) => (
  <details class="bp-gaps" data-ready={attrValue(readyToPort(p.gaps) ? "" : undefined)}>
    <summary>
      {readyToPort(p.gaps)
        ? `Ready to port: nothing here differs from SUI${p.gaps.length ? ` (${p.gaps.length} on its way or on staging)` : ""}`
        : `Not ready to port: ${onlyHere(p.gaps).length} only on this page, not in SUI yet`}
    </summary>
    <Show when={p.gaps.length} fallback={<p>Every part on this page is straight SUI.</p>}>
      <ul>
        <For each={p.gaps}>{(g) => (
          <li data-state={attrValue(g.state)}><b>{g.state}</b> {g.what} <span>{`belongs in ${g.belongsIn}${g.sha ? `, staging ${g.sha}` : ""}`}</span></li>
        )}</For>
      </ul>
    </Show>
  </details>
);
