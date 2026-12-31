// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// ConfirmationModal — Depth 2 (zero CSS)
// Tags: shows:dialog, shows:button, does:submit, does:dismiss, data:text, role:overlay
// Composes Modal (Atomic) + Button (Atomic).
// Confirmation dialog with Cancel/Confirm footer, plus any `alternatives`.
// One answer runs at a time: while a promise from it is pending, every button
// is disabled and the pressed one spins, so a second press sends nothing. The
// dialog also stays open: Escape and the overlay do nothing until it settles.
// It draws no ×: Cancel says the same in a word.
// ============================================
import { attrValue, splitProps, mergeProps } from "../../internal/solid-compat";
import { type Component, For, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { Modal } from "./Modal";
import { Button } from "../Button/Button";
import { type Phrase, PhraseText } from "../PhraseText";
import type { ColorVariant, CornerStyle } from "../../types";
import "../../internal/style/settingTouch.css";

/** One more answer to the question, drawn between Cancel and the confirm button. */
export interface ConfirmationAlternative {
  readonly label: string;
  /** Runs on click. While a promise it returns is pending, every button is disabled. */
  readonly onSelect: () => unknown;
  /** This answer loses work or data, so its button takes the danger tone. */
  readonly destructive?: boolean;
  readonly disabled?: boolean;
}

export interface ConfirmationModalProps {
  /** Whether the modal is open */
  open: boolean;
  /** Called when the modal is closed (via overlay, escape, or cancel) */
  onClose: () => void;
  /**
   * Called when the confirm button is clicked, or on Enter in a body field.
   * Return a promise and the button spins, and the dialog stays open, until it settles.
   */
  onConfirm: () => unknown;
  /** More answers than Cancel and Confirm ("Keep draft and leave"). Enter never runs one from a field. */
  alternatives?: readonly ConfirmationAlternative[];
  /** Modal title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Description text shown above the body content */
  description?: Phrase;
  /** Modal size (default: "lg"). With `alternatives` the dialog is at least as wide
   *  as its buttons need on one line: "md" for three, "lg" for more. */
  size?: "sm" | "md" | "lg" | "xl";
  /** Corner decoration style (default: "clip") */
  corners?: CornerStyle;
  /** Accent color variant (default: "primary") */
  variant?: ColorVariant;
  /** Label for the confirm button (default: "Confirm") */
  confirmLabel?: string;
  /** Label shown on confirm button when loading (default: confirmLabel) */
  loadingLabel?: string;
  /** Label for the cancel button (default: "Cancel") */
  cancelLabel?: string;
  /** Whether a confirm action is in progress */
  loading?: boolean;
  /** Grays out the confirm button; Enter in a body field then does nothing. */
  confirmDisabled?: boolean;
  /** Confirm button variant (default: "primary") */
  confirmVariant?: "primary" | "danger";
  /**
   * The button that has focus on open when the body has no field. "confirm"
   * (default): Enter confirms at once. "cancel": Enter closes the dialog, so a
   * second press of the key that opened it never confirms.
   */
  initialFocus?: "confirm" | "cancel";
  /** Body content (e.g. a table of records to review) */
  children?: JSX.Element;
}

type ConfirmationSize = NonNullable<ConfirmationModalProps["size"]>;
const SIZES: readonly ConfirmationSize[] = ["sm", "md", "lg", "xl"];

/** The width that holds the buttons on one line, or the caller's if that is wider.
 *  HUD draws the words in capitals, so four of them need "lg". */
const sizeFor = (asked: ConfirmationSize, alternatives: number): ConfirmationSize => {
  const needed = alternatives === 0 ? 0 : alternatives === 1 ? 1 : 2;
  return SIZES[Math.max(SIZES.indexOf(asked), needed)];
};

export const ConfirmationModal: Component<ConfirmationModalProps> = (props) => {
  const [local, _others] = splitProps(props, [
    "open",
    "onClose",
    "onConfirm",
    "title",
    "subtitle",
    "description",
    "size",
    "corners",
    "variant",
    "confirmLabel",
    "loadingLabel",
    "cancelLabel",
    "loading",
    "confirmDisabled",
    "confirmVariant",
    "initialFocus",
    "alternatives",
    "children",
  ]);

  /** The answer that is pending: the confirm, or the index of an alternative. */
  const [pending, setPending] = createSignal<"confirm" | number | null>(null);
  const confirming = () => (local.loading ?? false) || pending() === "confirm";
  const busy = () => confirming() || pending() !== null;
  /**
   * Run one answer. A press while an answer is pending does nothing.
   * `finally`, not a handler for the rejection: a handler here would mark the
   * caller's error as handled, and a failed delete would report nothing.
   */
  const answer = (which: "confirm" | number, work: () => unknown): void => {
    if (busy()) return;
    const result = work();
    if (!(result instanceof Promise)) return;
    setPending(which);
    void result.finally(() => setPending(null));
  };
  /** Cancel, Escape and the overlay. A running answer keeps its dialog. */
  const close = (): void => {
    if (!busy()) local.onClose();
  };

  const confirmText = () => {
    if (confirming() && local.loadingLabel) return local.loadingLabel;
    return local.confirmLabel ?? "Confirm";
  };

  const manyAnswers = () => (local.alternatives?.length ?? 0) > 0;

  const buttons = () => (
    <>
      {/* Modal's own .sui-modal__footer already lays out a right-aligned
          12px-gap button row — no wrapper needed. */}
      <Button
        size="sm"
        onClick={close}
        disabled={busy()}
        data-autofocus-fallback={attrValue(local.initialFocus === "cancel" ? "" : undefined)}
      >
        {local.cancelLabel ?? "Cancel"}
      </Button>
      <For each={local.alternatives}>
        {(option, index) => (
          <Button
            size="sm"
            variant={option.destructive ? "danger" : undefined}
            disabled={busy() || option.disabled}
            loading={pending() === index()}
            onClick={() => answer(index(), () => option.onSelect())}
          >
            {option.label}
          </Button>
        )}
      </For>
      <Button
        variant={local.confirmVariant ?? "primary"}
        size="sm"
        type="submit"
        disabled={busy() || local.confirmDisabled}
        loading={confirming()}
      >
        {confirmText()}
      </Button>
    </>
  );

  return (
    <Modal
      open={local.open}
      onClose={close}
      showClose={false}
      title={local.title}
      subtitle={local.subtitle}
      size={sizeFor(local.size ?? "lg", local.alternatives?.length ?? 0)}
      corners={local.corners ?? "clip"}
      variant={local.variant ?? "primary"}
      onSubmit={() => answer("confirm", () => local.onConfirm())}
      footer={
        <Show when={manyAnswers()} fallback={buttons()}>
          <div class="sui-confirmation-modal__answers" data-touch-room="">
            {buttons()}
          </div>
        </Show>
      }
    >
      <div class="sui-confirmation-modal__body" data-page-margin={attrValue(manyAnswers() ? "" : undefined)}>
        <Show when={local.description}>
          {(words) => <p class="sui-confirmation-modal__description"><PhraseText of={words()} /></p>}
        </Show>
        {local.children}
      </div>
    </Modal>
  );
};

/** Visual overrides — locked at variant-definition time (incl. the destructive confirm tone). */
export type ConfirmationModalOverrides = Pick<
  ConfirmationModalProps,
  "size" | "corners" | "variant" | "confirmVariant" | "initialFocus"
>;

/** Props available to consumers of a curried ConfirmationModal variant. */
export type ConfirmationModalDataProps = Omit<
  ConfirmationModalProps,
  keyof ConfirmationModalOverrides
>;

export function createConfirmationModal(
  defaults: Partial<ConfirmationModalProps>,
): Component<ConfirmationModalDataProps> {
  return (props) => <ConfirmationModal {...mergeProps(defaults, props)} />;
}
