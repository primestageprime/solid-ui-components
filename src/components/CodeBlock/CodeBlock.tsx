// ============================================
// CodeBlock — Atomic (Depth 1)
// Tags: shows:code, does:view, data:text, role:container
// Owns CSS (CodeBlock.css), no component imports.
// Recessed, dark, monospace block for raw code / JSON.
//   <CodeBlock>{someString}</CodeBlock>
// `copy` adds a copy button over the top right corner.
// Preserves whitespace/newlines, scrolls horizontally on
// overflow. Factory: createCodeBlock() for curried variants.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { mergeProps, splitProps, classText } from "../../internal/solid-compat";
import { COPY_GLYPHS, copySnippet } from "../../internal/copyCode";
import "./CodeBlock.css";

export interface CodeBlockProps extends JSX.HTMLAttributes<HTMLPreElement> {
  /** Text scale. Default "md". */
  size?: "sm" | "md" | "lg";
  /** A copy button for the whole block. Default off. */
  copy?: boolean;
}

export const CodeBlock: Component<CodeBlockProps> = (props) => {
  const [local, others] = splitProps(props, ["size", "class", "children", "copy"]);

  const classes = () => {
    const classList = ["sui-code-block"];
    classList.push(`sui-code-block--${local.size ?? "md"}`);
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  let pre!: HTMLPreElement;
  const block = () => (
    <pre ref={pre} class={classes()} {...others}>
      {local.children}
    </pre>
  );

  return (
    <Show when={local.copy} fallback={block()}>
      <div class="sui-copy-block">
        {block()}
        <button
          type="button"
          class="sui-copy"
          aria-label="Copy"
          innerHTML={COPY_GLYPHS}
          // native, not delegated: stopPropagation must shield a parent's listener
          ref={(button: HTMLButtonElement) =>
            button.addEventListener("click", (e) => {
              e.stopPropagation();
              copySnippet(button, pre.textContent ?? "");
            })
          }
        />
      </div>
    </Show>
  );
};

export function createCodeBlock(
  defaults: Partial<Omit<CodeBlockProps, "children">>,
): Component<CodeBlockProps> {
  return (props) => <CodeBlock {...mergeProps(defaults, props)} />;
}
