// ============================================
// FilePickerButton — Composite (Depth 2)
// Tags: shows:button, does:upload, does:click, data:file, role:control
// Composes SmallPrimaryButton / InteractiveCard + ReservedWidth + a hidden
// file input.
//
// A control that opens the system's file dialog and hands over what was
// picked. It owns the hidden input, so a caller holds no ref. Every pick is
// checked against `accept` (the dialog only suggests its filter); a wrong
// file goes to `onRefused` with a sentence for the user, and nothing is read.
// Reading, uploading and results belong to the caller.
//
//   FilePickerButton  — one file: `onFile(file)`.
//   FilesPickerButton — one or more: `onFiles([file, ...])`, never empty.
//   FilesPickerCard   — the same pick from a choice card with a title and a
//                       note, for a page whose choices are cards.
//
// While `busy` the control is disabled and says `busyLabel`, in a width held
// for both words. For a target that also takes a drop, use FileDropZone.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { SmallPrimaryButton } from "../Button";
import { TightStack } from "../Layout/variants";
import { ReservedWidth } from "../ReservedWidth";
import { InteractiveCard } from "../Surface/variants";
import { TextBody, TextSublabel } from "../Text/variants";
import { type PickedFiles, createFilePick } from "../../internal/filePick";

interface PickerCommon {
  /** Dotted extensions and types: `[".csv", "text/csv"]`. */
  accept: readonly string[];
  /** A picked file is not one of `accept`: a sentence that says so. */
  onRefused: (reason: string) => void;
  /** What a pick does, in words. */
  label: string;
  /** The words while the caller reads the pick. */
  busyLabel: string;
  busy?: boolean;
}

interface ButtonCommon extends PickerCommon {
  disabled?: boolean;
}

export interface FilePickerButtonProps extends ButtonCommon {
  onFile: (file: File) => void;
}

export interface FilesPickerButtonProps extends ButtonCommon {
  onFiles: (files: PickedFiles) => void;
}

export interface FilesPickerCardProps extends PickerCommon {
  /** The line under the title: which files it takes. */
  note: string;
  onFiles: (files: PickedFiles) => void;
}

const PickerButton: Component<
  FilesPickerButtonProps & { multiple: boolean }
> = (props) => {
  const inert = () => (props.busy ?? false) || (props.disabled ?? false);
  const pick = createFilePick(() => ({
    accept: props.accept,
    multiple: props.multiple,
    inert,
    onFiles: props.onFiles,
    onRefused: props.onRefused,
  }));
  return (
    <>
      {pick.input()}
      <SmallPrimaryButton
        disabled={inert()}
        aria-busy={attrValue(props.busy || undefined)}
        onClick={pick.open}
      >
        <ReservedWidth
          widest={
            <ReservedWidth widest={props.busyLabel}>
              {props.label}
            </ReservedWidth>
          }
        >
          {props.busy ? props.busyLabel : props.label}
        </ReservedWidth>
      </SmallPrimaryButton>
    </>
  );
};

/** A button that opens the file dialog and hands over the one file picked. */
export const FilePickerButton: Component<FilePickerButtonProps> = (props) => (
  <PickerButton
    {...props}
    multiple={false}
    onFiles={([file]) => props.onFile(file)}
  />
);

/** A button that opens the file dialog and hands over the files picked, one or more. */
export const FilesPickerButton: Component<FilesPickerButtonProps> = (props) => (
  <PickerButton {...props} multiple={true} />
);

/** A choice card that opens the file dialog, for a page whose choices are cards. */
export const FilesPickerCard: Component<FilesPickerCardProps> = (props) => {
  const busy = () => props.busy ?? false;
  const pick = createFilePick(() => ({
    accept: props.accept,
    multiple: true,
    inert: busy,
    onFiles: props.onFiles,
    onRefused: props.onRefused,
  }));
  return (
    <>
      {pick.input()}
      <InteractiveCard
        role="button"
        tabindex={0}
        aria-disabled={attrValue(busy() || undefined)}
        aria-busy={attrValue(busy() || undefined)}
        onClick={pick.open}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          pick.open();
        }}
      >
        <TightStack>
          <TextBody>{busy() ? props.busyLabel : props.label}</TextBody>
          <TextSublabel>{props.note}</TextSublabel>
        </TightStack>
      </InteractiveCard>
    </>
  );
};
