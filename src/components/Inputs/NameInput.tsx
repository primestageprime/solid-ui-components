// ============================================
// NameInput — Atomic (Depth 1)
// Tags: shows:field, shows:text, does:type, does:edit, data:text, role:control
// A text input for ENTITY names (scenario name, option name, a label you're
// authoring) that suppresses BOTH browser autofill (the "Contact Info" popup)
// AND password-manager suggestions. Use it for names that are NOT the user's
// own PII — i.e. not a person's name / email / address / phone. For real user
// info, use ThemedInput so autofill still helps.
//
// The anti-autofill pattern, layered because no single attribute is reliable:
//   • autocomplete="off" + a RANDOMIZED name — breaks the browser's heuristic
//     field-correlation (it keys off name/label).
//   • noAutofillTextAttrs() (./noAutofill.ts) — the library-wide opt-out set:
//     1Password, LastPass, Bitwarden, Dashlane, Proton Pass bow out, and
//     inputmode="search" stops NordPass, which reads the "Name" label and
//     ignores all the rest (tried in the browser, thorcasting 4530).
//   • readonly-until-focus — the reliable defeat for Chrome's contact autofill:
//     Chrome won't autofill a readonly field; we drop readonly the instant the
//     field is focused (including via autofocus), so typing is unaffected.
// Owns no CSS of its own — reuses ThemedInputs.css for visual parity.
//
// THE DIAL-NAME LOOK (`look`, Peter 2026-12-02): an in-place rename over a
// dial's name (MutationDial `nameEditor`). It takes the name row's place at
// the name's size — 16px tall, 13px, centred, a 1px accent border — so the
// head count under it never moves. `autoSelect` focuses the field and
// selects its text when it mounts. The curried variants are in
// nameInputs.tsx.
// ============================================
import { attrValue, splitProps, onMount } from "../../internal/solid-compat";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { type Component, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { GrowColumn } from "../Layout/variants";
import "./ThemedInputs.css";
import { pipe, filter, join } from "../../fn";
import { noAutofillTextAttrs } from "./noAutofill";

export interface NameInputProps
  extends Omit<
    JSX.InputHTMLAttributes<HTMLInputElement>,
    "autocomplete" | "name"
  > {
  label?: string;
  /**
   * `"dial-name"`: the in-place rename over a dial's name (13px, weight 600,
   * 16px tall, centred, accent border). `"dial-name-strong"`: the same at
   * weight 700. `"row-name"`: over a payroll row's name (`RowNameField`), in
   * the row's own type, with no box: only a focus outline. `"row-person"`: the
   * same over a person's name under it (`RowPersonField`). Omitted, the form
   * field.
   */
  look?: "dial-name" | "dial-name-strong" | "row-name" | "row-person";
  /** Focus the field and select its text when it mounts. */
  autoSelect?: boolean;
}

/** The class each `look` adds to the field. */
const LOOK_CLASS: Record<NonNullable<NameInputProps["look"]>, string> = {
  "dial-name": "themed-input--dial-name",
  "dial-name-strong": "themed-input--dial-name themed-input--strong",
  "row-name": "themed-input--row-name",
  "row-person": "themed-input--row-name themed-input--row-person",
};

export const NameInput: Component<NameInputProps> = (props) => {
  const [local, others] = splitProps(props, [
    "label",
    "class",
    "id",
    "look",
    "autoSelect",
    "ref",
    "readonly",
  ]);
  const [readOnly, setReadOnly] = createSignal(true);
  const fieldName = `nm-${createUniqueId()}`;
  const generatedId = createUniqueId();
  const inputId = () => local.id ?? generatedId;

  const classes = () =>
    pipe(
      [
        "themed-input",
        local.look === undefined ? undefined : LOOK_CLASS[local.look],
        local.class,
      ],
      filter(Boolean),
      join(" "),
    );

  let field: HTMLInputElement | undefined;
  /** Keep the field, and hand it to the consumer's `ref` too. */
  const bind = (el: HTMLInputElement): void => {
    field = el;
    const ref = local.ref;
    if (typeof ref === "function") ref(el);
  };
  // After mount, so the field is in the page and can take focus. Focus
  // drops `readonly` (below), so the selected text is typed over at once.
  onMount(() => {
    if (local.autoSelect !== true || field === undefined) return;
    field.focus();
    field.select();
  });

  // Field column composed from the GrowColumn Layout variant; label keeps its
  // own margin-bottom. Reuses ThemedInputs.css for visual parity.
  return (
    <GrowColumn class="themed-input-group">
      {local.label && (
        <label class="themed-input-label" for={inputId()}>
          {local.label}
        </label>
      )}
      <input
        {...others}
        ref={ownedRef(bind)}
        id={inputId()}
        class={classes()}
        name={fieldName}
        {...noAutofillTextAttrs({ type: others.type || undefined })}
        autocorrect="off"
        autocapitalize="off"
        spellcheck={attrValue(false)}
        readonly={readOnly() || local.readonly === true}
        onFocus={() => setReadOnly(false)}
      />
    </GrowColumn>
  );
};
