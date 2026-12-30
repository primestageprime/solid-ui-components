import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { Markdown, MarkdownEditor } from "../../src/components/Markdown";

/**
 * MarkdownEditor showcase — closes the showcase gap so the layout-purity
 * migration (the 50/50 `display:grid` editor → the `Grid` primitive) is
 * visually verifiable. The `.sui-markdown` prose + the preview's own scroll
 * stay intrinsic.
 */
/** The GFM additions: a link, an image, a table, fenced code and strikethrough. */
const GFM_SAMPLE = `A [relative link](#top), a bare link https://example.com, and ~~struck~~ text.

| Task | State | Minutes |
|:---|:---:|---:|
| attach | DONE | 9 |
| shot | \`wip\` | 12 |

\`\`\`ts
const shot = await runShot(cmd, poster); // verbatim, **not bold**
\`\`\`

![a 1x1 pixel](data:image/gif;base64,R0lGODlhAQABAAAAACw=) stays text: only relative or allowed-origin images render.`;

const SAMPLE = `# Markdown Editor

Type on the **left**, see the rendered preview on the **right**.

- bullet one
- bullet two

Inline \`code\` and _emphasis_ both render.`;

export const MarkdownEditorShowcase: Component = () => {
  const [value, setValue] = createSignal(SAMPLE);
  return (
    <div class="component-section">
      <h2>MarkdownEditor — Composed (Depth 2)</h2>
      <p class="text-meta">
        50/50 split: a monospace textarea beside a live <code>Markdown</code>{" "}
        preview. Two equal columns via the <code>Grid</code> primitive.
      </p>

      <div class="example-group">
        <h3>Markdown: links, tables, fenced code, strikethrough</h3>
        <Markdown source={GFM_SAMPLE} />
      </div>

      <div class="example-group">
        <h3>Editable</h3>
        <MarkdownEditor value={value()} onChange={setValue} />
      </div>
    </div>
  );
};
