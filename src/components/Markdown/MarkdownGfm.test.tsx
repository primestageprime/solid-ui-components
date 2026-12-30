import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { Markdown, renderMarkdownHtml } from "./Markdown";

const md = renderMarkdownHtml;

describe("links", () => {
  it("renders http(s) and relative links; absolute ones open in a new tab", () => {
    expect(md("see [docs](https://example.com/a?b=1&c=2)")).toContain(
      '<a href="https://example.com/a?b=1&amp;c=2" rel="noopener noreferrer" target="_blank">docs</a>',
    );
    expect(md("[wiki](/wiki/plan)")).toContain(
      '<a href="/wiki/plan" rel="noopener noreferrer">wiki</a>',
    );
    expect(md("[top](#top)")).toContain(
      '<a href="#top" rel="noopener noreferrer">top</a>',
    );
  });
  it("refuses other schemes and protocol-relative URLs (left as text)", () => {
    for (const u of [
      "javascript:alert(1)",
      "data:text/html,x",
      "//evil.example/x",
      "vbscript:x",
    ]) {
      const html = md(`[x](${u})`);
      expect(html).not.toContain("<a ");
      expect(html).toContain("[x]");
    }
  });
  it("autolinks bare http(s) URLs, leaving trailing punctuation outside", () => {
    expect(md("go to https://example.com/x.")).toContain(
      '<a href="https://example.com/x" rel="noopener noreferrer" target="_blank">https://example.com/x</a>.',
    );
  });
  it("emphasis inside link text, but a URL's * and _ stay intact", () => {
    expect(md("[**b**](https://e.com/a*b*c)")).toContain(
      '<a href="https://e.com/a*b*c" rel="noopener noreferrer" target="_blank"><strong>b</strong></a>',
    );
  });
});

describe("images", () => {
  it("relative src renders with alt", () => {
    expect(md("![head shot](/attachment/abc)")).toContain(
      '<img src="/attachment/abc" alt="head shot" loading="lazy">',
    );
  });
  it("an absolute src renders only when its origin is allowed", () => {
    const src = "http://app.localhost:2361/attachment/abc";
    expect(md(`![a](${src})`)).not.toContain("<img");
    expect(
      md(`![a](${src})`, { imageOrigins: ["http://app.localhost:2361"] }),
    ).toContain(`<img src="${src}" alt="a"`);
    expect(
      md(`![a](${src})`, { imageOrigins: ["http://app.localhost:9999"] }),
    ).not.toContain("<img");
  });
  it("never a script URL, and alt text is escaped", () => {
    expect(
      md("![x](javascript:alert(1))", { imageOrigins: ["javascript:"] }),
    ).not.toContain("<img");
    expect(md('![a"b<c](/x.png)')).toContain('alt="a&quot;b&lt;c"');
  });
});

describe("tables", () => {
  it("renders a GFM table with alignment", () => {
    const html = md(
      "| Task | State | N |\n|:---|:---:|---:|\n| T9 | DONE | 3 |\n| T15 | `wip` | 4 |",
    );
    expect(html).toContain('<table class="sui-markdown__cards">');
    expect(html).toContain(
      '<th data-align="left">Task</th><th data-align="center">State</th><th data-align="right">N</th>',
    );
    expect(html).toContain(
      '<td data-align="left" data-card="title">T15</td><td data-align="center" data-label="State"><code>wip</code></td><td data-align="right" data-label="N">4</td>',
    );
    expect(html.match(/<tr>/g)!.length).toBe(3);
  });
  it("pipes inside code spans and escaped pipes stay in the cell", () => {
    const html = md("| a | b |\n|---|---|\n| `x|y` | c \\| d |");
    expect(html).toContain("<td><code>x|y</code></td><td>c | d</td>");
  });
  it("a separator needs only one dash per column, as GFM allows", () => {
    const html = md("| a | b |\n|-|--:|\n| 1 | 2 |");
    expect(html).toContain("<table>");
    expect(html).toContain('<th>a</th><th data-align="right">b</th>');
    expect(md("| a |\n|:-:|\n| 1 |")).toContain('<td data-align="center">1</td>');
    expect(md("x | y\n-|-\n1 | 2")).toContain("<table>");
  });
  it("a list item under a pipe line is not a separator", () => {
    expect(md("a | b\n- item")).not.toContain("<table>");
  });
  it("a pipe line without a separator row is just a paragraph", () => {
    expect(md("a | b")).toContain("<p>a | b</p>");
  });
});

describe("fenced code", () => {
  it("keeps contents verbatim and escaped, with the language as a class", () => {
    const html = md("```ts\nconst a = 1 < 2;\n  **not bold**\n```");
    expect(html).toContain(
      '<pre><code class="language-ts">const a = 1 &lt; 2;\n  **not bold**\n</code></pre>',
    );
  });
  it("an unclosed fence runs to the end; a weird language is dropped", () => {
    expect(md('```"><script>\nx')).toContain("<pre><code>x\n</code></pre>");
  });
});

describe("strikethrough and raw HTML", () => {
  it("~~x~~ is del", () => {
    expect(md("~~gone~~ kept")).toContain("<del>gone</del> kept");
  });
  it("raw HTML is always text", () => {
    const html = md(
      '<img src=x onerror=alert(1)> <script>x</script> [a](https://e.com "t")',
    );
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("Markdown component", () => {
  it("passes imageOrigins through", () => {
    const { container } = render(() => (
      <Markdown
        source="![a](http://h.localhost:1/attachment/x)"
        imageOrigins={["http://h.localhost:1"]}
      />
    ));
    expect(
      container.querySelector(".sui-markdown img")!.getAttribute("src"),
    ).toBe("http://h.localhost:1/attachment/x");
  });
});
