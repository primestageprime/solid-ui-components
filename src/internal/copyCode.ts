// The copy button shared by Markdown and CodeBlock: what it copies, how it looks, and the click.
import "./copyCode.css";

/** A leading shell prompt. `#`, `>` and `%` stay: they are as often comments, quotes or redirects. */
const PROMPT = /^[$❯] /gm;

/** A snippet as pasted: no prompts, and no final newline that would run it on paste. */
export const commandText = (code: string): string =>
  code.replace(PROMPT, "").replace(/\n+$/, "");

/** An inline span reads as a command when it has a space; a lone identifier or path gets no button. */
export const isInlineCommand = (code: string): boolean => /\s/.test(code.trim());

const svg = (cls: string, path: string): string =>
  `<svg class="${cls}" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${path}</svg>`;

export const COPY_GLYPHS =
  svg(
    "sui-copy__idle",
    '<rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 3.5v-1h-8v8h1"/>',
  ) + svg("sui-copy__done", '<path d="M3 8.5l3.5 3.5L13 4.5"/>');

export const COPIED_MS = 1500;

/** Writes the snippet, then shows the check on the button; a refused write shows nothing. */
export function copySnippet(button: HTMLElement, code: string): void {
  void navigator.clipboard?.writeText(commandText(code)).then(
    () => {
      button.setAttribute("data-copied", "");
      setTimeout(() => button.removeAttribute("data-copied"), COPIED_MS);
    },
    () => {},
  );
}
