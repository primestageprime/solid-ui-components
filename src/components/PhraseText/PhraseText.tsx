// ============================================
// PhraseText — Atomic (Depth 1)
// Tags: shows:text, does:view, data:text, role:inline
// Owns PhraseText.css; no component imports.
//
// A sentence in which the names stand out from the words around them. It takes the
// size and the colour of the text it stands in, so it fits in any line. The dialogs
// (`FormDialog`, `ConfirmListDialog`, `Modal`'s subtitle) draw their words with it.
//
//   There is nothing in [Lean year] for [Raise Bob 10%] to change.
//
// Data-only: `of` is call-site data, so there is no factory.
// ============================================
import { type Component, For } from "solid-js";
import { type Phrase, partsOf } from "./phrase";
import "./PhraseText.css";

export interface PhraseTextProps {
  of: Phrase;
}

export const PhraseText: Component<PhraseTextProps> = (props) => (
  <For each={partsOf(props.of)}>
    {(part) => (typeof part === "string" ? part : <span class="sui-phrase-name">{part.name}</span>)}
  </For>
);
