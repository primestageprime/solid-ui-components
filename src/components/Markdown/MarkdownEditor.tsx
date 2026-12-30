// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// MarkdownEditor — Composed (Depth 2)
// Tags: shows:markdown, shows:field, does:edit, does:type, data:markdown, role:panel
// Composes Markdown for preview. 50/50 split: textarea | preview.
// ============================================
import type { Component } from "solid-js";
import { mergeProps } from "../../internal/solid-compat";
import { Grid } from "../Layout/Grid";
import { Markdown } from "./Markdown";
import { noAutofillAttrs } from "../Inputs/noAutofill";

export interface MarkdownEditorProps {
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  class?: string;
}

export const MarkdownEditor: Component<MarkdownEditorProps> = (props) => {
  const cls = () => {
    const c = ["sui-markdown-editor"];
    if (props.class) c.push(props.class);
    return c.join(" ");
  };
  return (
    <Grid columns="1fr 1fr" gap="md" class={cls()}>
      <textarea
        {...noAutofillAttrs()}
        class="sui-markdown-editor__textarea"
        rows={props.rows ?? 12}
        value={props.value}
        onInput={(e) => props.onChange(e.currentTarget.value)}
      />
      <div class="sui-markdown-editor__preview">
        <Markdown source={props.value} />
      </div>
    </Grid>
  );
};

export function createMarkdownEditor(
  defaults: Partial<MarkdownEditorProps>,
): Component<MarkdownEditorProps> {
  return (props) => <MarkdownEditor {...mergeProps(defaults, props)} />;
}
