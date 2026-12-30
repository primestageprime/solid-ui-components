// ============================================
// Modal Curried Variants — Depth 1/2 (zero CSS)
// Tags: shows:dialog, shows:button, does:dismiss, does:submit, data:scalar, role:overlay
// Visual config (corners/variant/size, and the destructive confirm tone)
// is baked; open/onClose/onConfirm/title/children stay runtime.
// ============================================
import { createModal } from "./Modal";
import type { ModalDataProps } from "./Modal";
import { createConfirmationModal } from "./ConfirmationModal";
import type { ConfirmationModalDataProps } from "./ConfirmationModal";
import type { Component } from "solid-js";

/** Default modal. */
export const Modal: Component<ModalDataProps> = createModal({});
/** Small modal (360px): one field or one short list. */
export const SmallModal: Component<ModalDataProps> = createModal({
  size: "sm",
});
/** Large modal. */
export const LargeModal: Component<ModalDataProps> = createModal({
  size: "lg",
});
/** LargeModal that becomes a bottom sheet on a screen 760px wide or less. */
export const LargeSheetModal: Component<ModalDataProps> = createModal({
  size: "lg",
  narrow: "sheet",
});
/** Fullscreen modal. */
export const FullscreenModal: Component<ModalDataProps> = createModal({
  size: "fullscreen",
});

/** Standard confirm dialog (primary confirm). */
export const ConfirmationModal: Component<ConfirmationModalDataProps> =
  createConfirmationModal({});
/** Destructive confirm dialog — danger-toned confirm button + accent. Opens with focus on Cancel. */
export const DangerConfirmationModal: Component<ConfirmationModalDataProps> =
  createConfirmationModal({
    confirmVariant: "danger",
    variant: "danger",
    initialFocus: "cancel",
  });
/** Small destructive confirm dialog (360px): one question and one sentence. Opens with focus on Cancel. */
export const SmallDangerConfirmationModal: Component<ConfirmationModalDataProps> =
  createConfirmationModal({
    size: "sm",
    confirmVariant: "danger",
    variant: "danger",
    initialFocus: "cancel",
  });
/** Small confirm dialog (360px) for a step that is hard to take back. Opens with focus on Cancel. */
export const SmallConfirmationModal: Component<ConfirmationModalDataProps> =
  createConfirmationModal({
    size: "sm",
    initialFocus: "cancel",
  });

/** Compact primary confirm dialog — md size, clipped corners, primary accent. */
export const PrimaryConfirmationModal: Component<ConfirmationModalDataProps> =
  createConfirmationModal({
    size: "md",
    corners: "clip",
    variant: "primary",
  });

/** Large primary confirm dialog — lg size, otherwise identical to PrimaryConfirmationModal. */
export const LargePrimaryConfirmationModal: Component<ConfirmationModalDataProps> =
  createConfirmationModal({
    size: "lg",
    corners: "clip",
    variant: "primary",
  });
