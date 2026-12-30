// ============================================
// CopyField — Composite (Depth 2)
// Tags: shows:field, shows:text, does:click, data:text, role:control
//
// A value to take away: an invite link, a one-time token, a command. The value
// is read-only text, and one button copies it.
//
// The button says "Copied" only after the browser confirms the write. When the
// browser refuses, or has no clipboard (plain http), the field selects its
// value and says to copy it by hand.
//
// The value is always monospace: each use is an exact string, and the reader
// may have to tell an l from a 1.
// ============================================
import { effectOn, attrValue } from "../../internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import { SmallOutlinedButton } from "../Button";
import { CodeLineInput } from "../Inputs/lineInputs";
import { ClusterRow, GrowColumn, TightStack } from "../Layout";
import { ReservedWidth } from "../ReservedWidth";
import { DangerSublabel, createText } from "../Text";
import "../../internal/style/settingTouch.css";
import { type CopyEvent, IDLE, nextCopyState, writeClipboard } from "./copyState";

/** How long the button says "Copied". */
const COPIED_MS = 2000;

const ScreenReaderText = createText({ as: "span", class: "sui-sr-only" });

export interface CopyFieldProps {
  /** What the value is, e.g. "Invite link". The accessible name of the field,
   *  and part of the button's. It is not drawn: put the field in a
   *  `SettingRow` with the same label, or under a line that says it. */
  label: string;
  /** The exact text to copy. */
  value: string;
}

/**
 * A read-only value with a Copy button.
 *
 * @example
 *   <SettingRow label="Invite link">
 *     <CopyField label="Invite link" value={inviteUrl()} />
 *   </SettingRow>
 */
export const CopyField: Component<CopyFieldProps> = (props) => {
  const [state, setState] = createSignal(IDLE);
  let input: HTMLInputElement | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let gone = false;

  const send = (event: CopyEvent): void => {
    clearTimeout(timer);
    const next = setState((state) => nextCopyState(state, event));
    if (next.kind === "copied") {
      timer = setTimeout(() => send({ kind: "expired" }), COPIED_MS);
    }
  };

  effectOn(() => props.value, () => send({ kind: "value-changed" }), { defer: true });
  onCleanup(() => {
    gone = true;
    clearTimeout(timer);
  });

  const copy = async (): Promise<void> => {
    const value = props.value;
    const event = await writeClipboard(value);
    // The answer is about a value that is no longer here.
    if (gone || value !== props.value) return;
    send(event);
    if (event.kind === "failed") {
      input?.focus();
      input?.select();
    }
  };

  const word = () => (state().kind === "copied" ? "Copied" : "Copy");

  return (
    <GrowColumn>
      <TightStack>
        <ClusterRow data-touch-room="">
          <CodeLineInput
            ref={ownedRef((el: HTMLInputElement) => {
              input = el;
            })}
            aria-label={attrValue(props.label)}
            readonly
            spellcheck={attrValue(false)}
            value={props.value}
            onFocus={(e) => e.currentTarget.select()}
            onClick={(e) => e.currentTarget.select()}
          />
          <SmallOutlinedButton aria-label={`${word()} ${props.label}`} onClick={() => void copy()}>
            <ReservedWidth widest="Copied">{word()}</ReservedWidth>
          </SmallOutlinedButton>
        </ClusterRow>
        <Show when={state().kind === "refused"}>
          <DangerSublabel role="alert">
            The browser did not allow the copy. The text is selected: copy it by hand.
          </DangerSublabel>
        </Show>
      </TightStack>
      <ScreenReaderText role="status">
        {state().kind === "copied" ? `${props.label} copied` : ""}
      </ScreenReaderText>
    </GrowColumn>
  );
};
