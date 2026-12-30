// AnsweredRow — a `SettingRow` whose field can be wrong. One line under it holds
// the hint, or what is wrong. Both have their room from the start, so an error
// moves nothing. `NumberSettingRow` and `SubmitFieldRow` draw it.
import { trackedEffect } from "./solid-compat";
import { ownedRef, createSignal } from "./solid-compat";
import { type Component, createUniqueId } from "solid-js";
import type { JSX } from "@solidjs/web";
import { FieldMessageBox, TightStack } from "../components/Layout";
import { SettingRow } from "../components/SettingsSection";
import { DangerSublabel, TextSublabel } from "../components/Text";
import { Swap } from "./Swap";
import { describeField, fieldsIn } from "./dom/nameField";
import "./style/invalidField.css";

export interface AnsweredRowProps {
  label: string;
  hint?: string;
  /** What is wrong, once it is time to say so. */
  problem?: string;
  /** The focus came into the row. */
  onEnter?: () => void;
  /** The focus went to another place in the page. */
  onLeave?: () => void;
  /** Gives the row's box. */
  ref?: (row: HTMLElement) => void;
  children: JSX.Element;
}

export const AnsweredRow: Component<AnsweredRowProps> = (props) => {
  const hintId = `answered-${createUniqueId()}`;
  const problemId = `${hintId}-problem`;
  const [row, setRow] = createSignal<HTMLElement>();

  trackedEffect(() => {
    const el = row();
    const field = el === undefined ? undefined : fieldsIn(el)[0];
    if (field === undefined) return;
    const wrong = props.problem !== undefined;
    describeField(field, hintId, !wrong && Boolean(props.hint));
    describeField(field, problemId, wrong);
    field.setAttribute("aria-invalid", String(wrong));
  });

  return (
    <TightStack
      ref={ownedRef((el: HTMLElement) => {
        setRow(el);
        props.ref?.(el);
      })}
      data-form-field=""
      onFocusIn={() => props.onEnter?.()}
      onFocusOut={(e: FocusEvent & { currentTarget: HTMLElement }) => {
        // Another window took the focus: the person did not leave the field.
        if (!document.hasFocus()) return;
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        props.onLeave?.();
      }}
    >
      <SettingRow label={props.label}>{props.children}</SettingRow>
      <FieldMessageBox>
        <Swap
          showing={props.problem === undefined ? "first" : "second"}
          first={<TextSublabel id={hintId}>{props.hint}</TextSublabel>}
          second={
            <DangerSublabel id={problemId} aria-live="polite">
              {props.problem}
            </DangerSublabel>
          }
        />
      </FieldMessageBox>
    </TightStack>
  );
};
