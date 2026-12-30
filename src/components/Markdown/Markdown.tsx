// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Markdown — Atomic (Depth 1)
// Tags: shows:markdown, shows:text, does:view, data:markdown, role:container
// Owns CSS (Markdown.css), no component imports.
// Tiny markdown viewer supporting h1-h3, ul, **bold**, *italic*, `code`,
// and paragraph breaks; plus links (http/https/relative), images (relative or
// an allowed origin), GFM tables, fenced code and ~~strikethrough~~. Source is
// escaped first, so raw HTML is always text. Extracted from the inline SimpleMarkdown in
// dside-ui DesignView. `copyCode` puts a copy button on fenced blocks and inline commands.
// ============================================
import { ownedRef } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { mergeProps } from "../../internal/solid-compat";
import {
  COPY_GLYPHS,
  copySnippet,
  isInlineCommand,
} from "../../internal/copyCode";
import { stacksToCards } from "../Table/cards";
import "./Markdown.css";

export interface MarkdownProps {
  source: string;
  class?: string;
  /**
   * Origins (`scheme://host[:port]`) an absolute image `src` may come from. Relative image paths always render;
   * an absolute one from any other origin stays as text. Default: none.
   */
  imageOrigins?: readonly string[];
  /** A copy button on every fenced block and every inline code span that has a space. Default off. */
  copyCode?: boolean;
}

export interface MarkdownOptions {
  imageOrigins?: readonly string[];
  copyCode?: boolean;
}

const copyButton = (cls = ""): string =>
  `<button type="button" class="sui-copy${cls}" aria-label="Copy">${COPY_GLYPHS}</button>`;

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Undo `escapeHtml`, to judge a URL by what it really says. */
const unescapeHtml = (s: string): string =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const isAbsoluteHttp = (url: string): boolean =>
  /^https?:\/\/[^/\s]/i.test(url);
const isRelative = (url: string): boolean =>
  /^(\/(?!\/)|#|\.{1,2}\/)/.test(url);

/** A link target: http(s) or relative; never another scheme or a protocol-relative URL. */
const safeHref = (url: string): boolean =>
  isAbsoluteHttp(url) || isRelative(url);

const originOf = (url: string): string | null => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

/** An image source: relative, or absolute http(s) from an allowed origin. */
const safeImage = (url: string, origins: readonly string[]): boolean =>
  isRelative(url) ||
  (isAbsoluteHttp(url) && origins.includes(originOf(url) ?? "\uE000"));

const anchor = (href: string, inner: string): string =>
  `<a href="${href}" rel="noopener noreferrer"${isAbsoluteHttp(unescapeHtml(href)) ? ' target="_blank"' : ""}>${inner}</a>`;

/** Bold, italic and strikethrough on already-escaped text with no tokens left to protect. */
const emphasis = (s: string): string =>
  s
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");

const TOKEN = /\uE000(\d+)\uE000/g;

function renderInline(s: string, opts: MarkdownOptions = {}): string {
  const origins = opts.imageOrigins ?? [];
  const tokens: string[] = [];
  const keep = (html: string): string => `\uE000${tokens.push(html) - 1}\uE000`;
  // The placeholder mark is a private-use character; a source that carries one loses it.
  let out = escapeHtml(s.replace(/\uE000/g, ""));
  // Code spans first: nothing inside them is Markdown.
  out = out.replace(/`([^`]+)`/g, (_m, code: string) =>
    keep(
      opts.copyCode && isInlineCommand(code)
        ? `<code>${code}</code>${copyButton(" sui-copy--inline")}`
        : `<code>${code}</code>`,
    ),
  );
  // Images, then links: `![alt](src "title")` / `[text](href "title")`. A refused URL leaves the source as text.
  out = out.replace(
    /!\[([^\]]*)\]\(([^()\s]+)(?:\s+&quot;.*?&quot;)?\)/g,
    (m, alt: string, src: string) =>
      safeImage(unescapeHtml(src), origins)
        ? keep(`<img src="${src}" alt="${alt}" loading="lazy">`)
        : m,
  );
  out = out.replace(
    /\[([^\]]+)\]\(([^()\s]+)(?:\s+&quot;.*?&quot;)?\)/g,
    (m, text: string, href: string) =>
      safeHref(unescapeHtml(href)) ? keep(anchor(href, emphasis(text))) : m,
  );
  // Bare http(s) URLs; trailing sentence punctuation stays outside the link.
  out = out.replace(/\bhttps?:\/\/[^\s<\uE000]+/g, (url: string) => {
    const trail = /[.,;:!?)\]]+$/.exec(url)?.[0] ?? "";
    const href = trail ? url.slice(0, -trail.length) : url;
    return keep(anchor(href, href)) + trail;
  });
  out = emphasis(out);
  // Restore innermost-last: a link's text may hold a code span token.
  for (let i = 0; i < 3 && out.includes("\uE000"); i++)
    out = out.replace(TOKEN, (_m, n: string) => tokens[Number(n)] ?? "");
  return out;
}

type Align = "left" | "center" | "right" | null;

const SEPARATOR = /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?$/;

/** Split a table row on its pipes, keeping escaped pipes and pipes inside code spans in the cell. */
function cellsOf(line: string): string[] {
  const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let cur = "";
  let inCode = false;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === "\\" && body[i + 1] === "|") {
      cur += "|";
      i++;
    } else if (ch === "`") {
      inCode = !inCode;
      cur += ch;
    } else if (ch === "|" && !inCode) {
      cells.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

const alignOf = (cell: string): Align => {
  const c = cell.trim();
  const l = c.startsWith(":");
  const r = c.endsWith(":");
  return l && r ? "center" : r ? "right" : l ? "left" : null;
};

/** A header cell's words, for the label beside a value on a card. Already escaped. */
const labelOf = (cell: string): string =>
  renderInline(cell).replace(/<[^>]*>/g, "");

function renderTable(rows: string[], opts: MarkdownOptions): string {
  const aligns: Align[] = [];
  for (const c of cellsOf(rows[1] ?? "")) aligns.push(alignOf(c));
  const head = cellsOf(rows[0] ?? "");
  // Three columns or more draw as cards on a phone held upright (Markdown.css).
  const cards = stacksToCards(aligns.length) && rows.length > 2;
  const cardAttr = (i: number): string => {
    if (!cards) return "";
    if (i === 0) return ' data-card="title"';
    const label = labelOf(head[i] ?? "");
    return label ? ` data-label="${label}"` : "";
  };
  const row = (line: string, tag: "th" | "td"): string => {
    const cells = cellsOf(line);
    let html = "<tr>";
    for (let i = 0; i < aligns.length; i++) {
      const a = aligns[i];
      const attrs = `${a ? ` data-align="${a}"` : ""}${tag === "td" ? cardAttr(i) : ""}`;
      html += `<${tag}${attrs}>${renderInline(cells[i] ?? "", opts)}</${tag}>`;
    }
    return `${html}</tr>`;
  };
  let body = "";
  for (let i = 2; i < rows.length; i++) body += row(rows[i] ?? "", "td");
  return `<table${cards ? ' class="sui-markdown__cards"' : ""}><thead>${row(rows[0] ?? "", "th")}</thead>${body ? `<tbody>${body}</tbody>` : ""}</table>`;
}

export function renderMarkdownHtml(
  source: string,
  opts: MarkdownOptions = {},
): string {
  const lines = source.split("\n");
  const out: string[] = [];
  let inList = false;
  let paragraph: string[] = [];
  const flushParagraph = () => {
    if (paragraph.length > 0) {
      out.push(`<p>${renderInline(paragraph.join(" "), opts)}</p>`);
      paragraph = [];
    }
  };
  const closeList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i] ?? "";
    const line = raw.trim();
    // Fenced code: verbatim (escaped) to the closing fence or the end.
    if (line.startsWith("```")) {
      flushParagraph();
      closeList();
      const lang = line.slice(3).trim();
      let code = "";
      for (i++; i < lines.length; i++) {
        const next = lines[i] ?? "";
        if (next.trim().startsWith("```")) break;
        code += `${escapeHtml(next)}\n`;
      }
      const cls = /^[\w+#.-]+$/.test(lang) ? ` class="language-${lang}"` : "";
      const pre = `<pre><code${cls}>${code}</code></pre>`;
      out.push(
        opts.copyCode
          ? `<div class="sui-copy-block">${pre}${copyButton()}</div>`
          : pre,
      );
      continue;
    }
    // A GFM table: a pipe row followed by a separator row, then every pipe row after it.
    if (line.includes("|") && SEPARATOR.test((lines[i + 1] ?? "").trim())) {
      flushParagraph();
      closeList();
      const rows = [line, (lines[i + 1] ?? "").trim()];
      for (
        i += 2;
        i < lines.length &&
        (lines[i] ?? "").includes("|") &&
        (lines[i] ?? "").trim() !== "";
        i++
      )
        rows.push((lines[i] ?? "").trim());
      i--;
      out.push(renderTable(rows, opts));
      continue;
    }
    if (line === "") {
      flushParagraph();
      closeList();
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      flushParagraph();
      closeList();
      const lvl = h[1].length;
      out.push(`<h${lvl}>${renderInline(h[2], opts)}</h${lvl}>`);
      continue;
    }
    const li = line.match(/^[-*]\s+(.*)$/);
    if (li) {
      flushParagraph();
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${renderInline(li[1], opts)}</li>`);
      continue;
    }
    paragraph.push(line);
  }
  flushParagraph();
  closeList();
  return out.join("\n");
}

export const Markdown: Component<MarkdownProps> = (props) => {
  const cls = () => {
    const c = ["sui-markdown"];
    if (props.class) c.push(props.class);
    return c.join(" ");
  };
  // One delegated handler: the buttons live in innerHTML. The code is the element just before the button.
  const onClick = (e: MouseEvent) => {
    const button = (e.target as Element).closest<HTMLElement>("button.sui-copy");
    if (!button) return;
    e.preventDefault();
    e.stopPropagation();
    copySnippet(button, button.previousElementSibling?.textContent ?? "");
  };
  return (
    <div
      class={cls()}
      ref={ownedRef((el: HTMLDivElement) => el.addEventListener("click", onClick))}
      innerHTML={renderMarkdownHtml(props.source, {
        imageOrigins: props.imageOrigins,
        copyCode: props.copyCode,
      })}
    />
  );
};

export function createMarkdown(
  defaults: Partial<MarkdownProps>,
): Component<MarkdownProps> {
  return (props) => <Markdown {...mergeProps(defaults, props)} />;
}
