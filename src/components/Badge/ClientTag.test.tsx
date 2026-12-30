import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { ClientTag } from "./ClientTag";
import { clientSlot } from "./clientSlot";

describe("ClientTag", () => {
  it("renders the client slug as the pill label", () => {
    const { container } = render(() => <ClientTag tag={{ client: "acme" }} />);
    expect(container.querySelector(".sui-tag-pill")?.textContent).toBe("acme");
  });

  it("applies a pinned slot through data-slot", () => {
    const { container } = render(() => <ClientTag tag={{ client: "acme", slot: 5 }} />);
    expect(container.firstElementChild!.getAttribute("data-slot")).toBe("5");
  });

  it("derives the slot from the slug when none is pinned", () => {
    const { container } = render(() => <ClientTag tag={{ client: "globex" }} />);
    expect(container.firstElementChild!.getAttribute("data-slot")).toBe(String(clientSlot("globex")));
  });

  it("honours the consumer's slots map", () => {
    const { container } = render(() => <ClientTag tag={{ client: "globex" }} slots={{ globex: 2 }} />);
    expect(container.firstElementChild!.getAttribute("data-slot")).toBe("2");
  });

  it("draws a decorative dot that assistive tech skips", () => {
    const { container } = render(() => <ClientTag tag={{ client: "acme" }} />);
    expect(container.querySelector(".sui-client-tag__dot")?.getAttribute("aria-hidden")).toBe("true");
  });

  it("active flag reaches both the wrapper and the pill", () => {
    const { container } = render(() => <ClientTag tag={{ client: "acme", active: true }} />);
    expect(container.firstElementChild!.className).toMatch(/--active/);
    expect(container.querySelector(".sui-tag-pill")?.className).toMatch(/--active/);
  });
});

describe("ClientTag colour opt-in (diddit #4675)", () => {
  it("is monochrome by default and colored sets data-sui-color=on", () => {
    const plain = render(() => <ClientTag tag={{ client: "acme" }} />);
    expect(plain.container.querySelector(".sui-client-tag")?.hasAttribute("data-sui-color")).toBe(false);
    const hued = render(() => <ClientTag tag={{ client: "acme" }} colored />);
    expect(hued.container.querySelector(".sui-client-tag")?.getAttribute("data-sui-color")).toBe("on");
  });
});

describe("ClientTag icon (diddit #4725)", () => {
  const html = (over: Partial<Parameters<typeof ClientTag>[0]>, icon?: "anchor") =>
    render(() => <ClientTag tag={{ client: "acme", icon }} {...over} />).container.firstElementChild as HTMLElement;

  it("without an icon the tag is the markup it always was, iconOnly or not", () => {
    const slot = clientSlot("acme");
    const before = `<span class="sui-client-tag" data-slot="${slot}"><span class="sui-client-tag__dot" aria-hidden="true"></span><span class="sui-tag-pill">acme</span></span>`;
    // Solid 2 leaves empty comment markers between nodes
    const bare = (el: Element) => el.outerHTML.replace(/<!---->/g, "");
    expect(bare(html({}))).toBe(before);
    expect(bare(html({ iconOnly: true }))).toBe(before);
  });

  it("an icon takes the dot's place, and the short form keeps the name as text and title", () => {
    const tag = html({}, "anchor");
    expect(tag.querySelector(".sui-client-tag__dot")).toBeNull();
    expect(tag.querySelector("svg")?.parentElement?.getAttribute("aria-hidden")).toBe("true");
    expect(tag.hasAttribute("title")).toBe(false);
    for (const [iconOnly, cls] of [[true, "sui-client-tag--icon-only"], ["narrow", "sui-client-tag--icon-narrow"]] as const) {
      const short = html({ iconOnly }, "anchor");
      expect([short.classList.contains(cls), short.textContent, short.title]).toEqual([true, "acme", "acme"]);
    }
  });
});
