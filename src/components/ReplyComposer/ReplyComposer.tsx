// ============================================
// ReplyComposer — Composite (Depth 2, zero CSS)
// Tags: shows:field, shows:button, shows:dialog, does:type, does:submit, does:dismiss, data:text, role:control
// Composes ThemedTextarea + Button variants + Kbd + Collapsible + DangerSurface
// + Layout variants + Text variants.
//
// The diddit HUD's reply box (Phase A task 7, diddit #4632): a multi-line
// textarea, the section's primary verb, Skip, and Cancel. Cancel swaps the
// actions row for an INLINE confirm, "Are you sure you want to throw this
// away?", with a danger "Throw away" and "Keep it". The confirm state is the
// pure `confirmStep` reducer (confirm.ts); this component only renders it and
// emits what it returns: `onSend(text)`, `onSkip(text)`, `onDiscard()`.
//
// Keys. The composer owns NO global keys: Cmd+Enter (send) and Esc (skip) are
// the HUD's, read on the document by the queue panel. The one key it handles
// is Esc INSIDE the composer while the confirm shows, which dismisses the
// confirm and stops propagating, so the HUD's Esc=skip does not fire on the
// same press (the spec: global keys are ignored while a confirm is showing).
// `sendHint` / `skipHint` are display-only <kbd> hints for those global keys.
//
// Focus. Opening the confirm focuses "Keep it" (the safe choice); dismissing
// it returns focus to the textarea. Both rows are `Collapsible`, so the
// hidden one is inert and out of the tab order while it slides shut.
//
// Sticky. The root is `StickyFooterBox` (`position: sticky; bottom: 0`), so
// the composer stays in view while the item's body scrolls above it.
// ============================================
import { attrValue, createSignal, mergeProps, splitProps } from "../../internal/solid-compat";
import { type Component, createUniqueId, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DangerButton, DefaultButton, GhostButton, PrimaryButton } from "../Button";
import { Collapsible } from "../HeightReveal";
import { ThemedTextarea } from "../Inputs";
import { Kbd } from "../Kbd";
import { ActionWrapRow, NarrowStack, StickyFooterBox, SpreadRow } from "../Layout";
import { DangerSurface } from "../Surface";
import { DangerTitle } from "../Text";
import { type ConfirmEvent, type ConfirmState, confirmStep } from "./confirm";

export const CONFIRM_QUESTION = "Are you sure you want to throw this away?";
export const THROW_AWAY_LABEL = "Throw away";
export const KEEP_LABEL = "Keep it";
export const SKIP_LABEL = "Skip";
export const CANCEL_LABEL = "Cancel";

export interface ReplyComposerProps
  extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "onInput" | "children"> {
  /** The draft. Omit it and the composer owns the draft itself. */
  value?: string;
  /** Every keystroke, with the whole draft. */
  onInput?: (value: string) => void;
  /** The primary verb's label: "Send answer", "Accept", "Give consent", ... */
  verb: string;
  placeholder?: string;
  /** The textarea's accessible name. Default "Reply". */
  label?: string;
  /** Display-only key hints beside the verb and Skip (the HUD owns the keys). */
  sendHint?: string;
  skipHint?: string;
  /** The primary verb was pressed; the draft is passed along. */
  onSend?: (text: string) => void;
  /** Skip was pressed; the draft is passed along so the caller can keep it. */
  onSkip?: (text: string) => void;
  /** "Throw away" was confirmed. The caller removes the item and the draft. */
  onDiscard?: () => void;
  /** The label of the button that opens the throw-away confirm. Default "Cancel". */
  discardLabel?: string;
  /** A secondary action between the verb and Skip, e.g. the HUD's "Accept recommendation" (diddit #4685). Omit it and
   *  nothing renders: a caller with nothing to offer leaves it out rather than disabling it. */
  extraAction?: ReplyComposerAction;
  /** Disables the textarea and every button (e.g. while a send is in flight). */
  disabled?: boolean;
  /** Textarea rows at rest (resizable). Default 3. */
  rows?: number;
}

/** The optional secondary action: its label, a display-only key hint, a tooltip, and what a press does. */
export interface ReplyComposerAction {
  label: string;
  hint?: string;
  title?: string;
  onPress: () => void;
}

export const ReplyComposer: Component<ReplyComposerProps> = (rawProps) => {
  const props = mergeProps(
    { label: "Reply", rows: 3, discardLabel: CANCEL_LABEL },
    rawProps,
  );
  const [local, others] = splitProps(props, [
    "value",
    "onInput",
    "verb",
    "placeholder",
    "label",
    "sendHint",
    "skipHint",
    "onSend",
    "onSkip",
    "onDiscard",
    "discardLabel",
    "extraAction",
    "disabled",
    "rows",
    "class",
  ]);

  const confirmId = createUniqueId();
  const [ownDraft, setOwnDraft] = createSignal("");
  const draft = () => local.value ?? ownDraft();
  const [state, setState] = createSignal<ConfirmState>("idle");
  const confirming = () => state() === "confirming";

  let textarea: HTMLTextAreaElement | undefined;
  let keepButton: HTMLButtonElement | undefined;

  /** Run one reducer step, emit what it says, and move focus for the swap. */
  const dispatch = (event: ConfirmEvent) => {
    const before = state();
    const next = confirmStep(before, event);
    setState(next.state);
    if (next.emit === "send") local.onSend?.(draft());
    if (next.emit === "skip") local.onSkip?.(draft());
    if (next.emit === "discard") local.onDiscard?.();
    if (next.state !== before) {
      if (next.state === "confirming") keepButton?.focus();
      else if (!next.emit) textarea?.focus({ preventScroll: true });
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !confirming()) return;
    e.preventDefault();
    e.stopPropagation();
    dispatch("escape");
  };

  const rootClass = () =>
    local.class ? `sui-reply-composer ${local.class}` : "sui-reply-composer";

  return (
    <StickyFooterBox
      {...others}
      class={rootClass()}
      data-confirm={attrValue(state())}
      // Native, not delegated: Solid's delegated handlers run on the
      // document, where stopPropagation is too late to shield a document
      // keydown listener (the HUD's global keys) from the same press.
      ref={(el: HTMLElement) => el.addEventListener("keydown", onKeyDown)}
    >
      <NarrowStack>
        <ThemedTextarea
          ref={textarea}
          aria-label={attrValue(local.label)}
          rows={local.rows}
          placeholder={local.placeholder}
          value={draft()}
          disabled={local.disabled}
          onInput={(e) => {
            const v = e.currentTarget.value;
            setOwnDraft(v);
            local.onInput?.(v);
          }}
        />
        <Collapsible when={!confirming()}>
          <SpreadRow class="sui-reply-composer__actions">
            <ActionWrapRow>
              <PrimaryButton
                type="button"
                disabled={local.disabled}
                onClick={() => dispatch("send")}
              >
                {local.verb}
                {local.sendHint && <Kbd>{local.sendHint}</Kbd>}
              </PrimaryButton>
              <Show when={local.extraAction}>
                {(action) => (
                  <DefaultButton
                    type="button"
                    title={action().title}
                    disabled={local.disabled}
                    onClick={() => action().onPress()}
                  >
                    {action().label}
                    {action().hint && <Kbd>{action().hint}</Kbd>}
                  </DefaultButton>
                )}
              </Show>
              <DefaultButton
                type="button"
                disabled={local.disabled}
                onClick={() => dispatch("skip")}
              >
                {SKIP_LABEL}
                {local.skipHint && <Kbd>{local.skipHint}</Kbd>}
              </DefaultButton>
            </ActionWrapRow>
            <GhostButton
              type="button"
              disabled={local.disabled}
              onClick={() => dispatch("cancel")}
            >
              {local.discardLabel}
            </GhostButton>
          </SpreadRow>
        </Collapsible>
        <Collapsible when={confirming()}>
          <DangerSurface
            class="sui-reply-composer__confirm"
            role="alertdialog"
            aria-label="Confirm throw away"
            aria-describedby={`${confirmId}-q`}
          >
            <SpreadRow>
              <DangerTitle id={`${confirmId}-q`}>
                {CONFIRM_QUESTION}
              </DangerTitle>
              <ActionWrapRow>
                <DangerButton type="button" onClick={() => dispatch("throw")}>
                  {THROW_AWAY_LABEL}
                </DangerButton>
                <DefaultButton
                  type="button"
                  ref={keepButton}
                  onClick={() => dispatch("keep")}
                >
                  {KEEP_LABEL}
                </DefaultButton>
              </ActionWrapRow>
            </SpreadRow>
          </DangerSurface>
        </Collapsible>
      </NarrowStack>
    </StickyFooterBox>
  );
};

/** Overrides locked at variant-definition time. */
export type ReplyComposerOverrides = Pick<ReplyComposerProps, "rows">;

/** Props left to consumers of a curried variant. */
export type ReplyComposerDataProps = Omit<ReplyComposerProps, keyof ReplyComposerOverrides>;

/** Factory: a composer with its rows baked. */
export function createReplyComposer(
  overrides: ReplyComposerOverrides = {},
): Component<ReplyComposerDataProps> {
  return (props) => <ReplyComposer {...mergeProps(overrides, props)} />;
}
