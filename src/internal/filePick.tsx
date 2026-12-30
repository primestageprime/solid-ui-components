// The hidden file input behind each picker, and the way to open it.
import type { JSX } from "@solidjs/web";
import { onCleanup } from "./solid-compat";
import { filter, join, map } from "../fn";
import { acceptedNames, isAccepted } from "./acceptedFile";

/** One file or more: a pick is never empty. */
export type PickedFiles = readonly [File, ...File[]];

export interface FilePickOptions {
  /** Dotted extensions and types: `[".csv", "text/csv"]`. */
  readonly accept: readonly string[];
  readonly multiple: boolean;
  readonly inert: () => boolean;
  readonly onFiles: (files: PickedFiles) => void;
  readonly onRefused: (reason: string) => void;
}

const refusalOf = (
  accept: readonly string[],
  refused: readonly File[],
): string =>
  `Choose a ${acceptedNames(accept)} file. Not read: ${join(
    ", ",
    map((f: File) => f.name, refused),
  )}.`;

/** One wrong file refuses the whole pick, so the caller never reads a part of it. */
export const createFilePick = (options: () => FilePickOptions) => {
  let input: HTMLInputElement | undefined;
  onCleanup(() => {
    input = undefined;
  });
  const take = (files: readonly File[]) => {
    const { accept, inert, onFiles, onRefused } = options();
    const [first, ...rest] = files;
    if (!first || inert()) return;
    const refused = filter((f: File) => !isAccepted(accept, f), files);
    if (refused.length > 0) onRefused(refusalOf(accept, refused));
    else onFiles([first, ...rest]);
  };
  return {
    open: () => {
      if (!options().inert()) input?.click();
    },
    input: (): JSX.Element => (
      // biome-ignore lint/a11y/noAriaHiddenOnFocusable: Solid 2 spells it `tabindex`, so the rule misses that it is out of the tab order.
      <input
        ref={input}
        type="file"
        accept={join(",", options().accept)}
        multiple={options().multiple}
        hidden
        // The control that opens it names the pick; this one is never reached.
        tabindex={-1}
        aria-hidden="true"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? []);
          // Cleared, so the same file picked again is a change.
          e.currentTarget.value = "";
          take(files);
        }}
      />
    ),
  };
};
