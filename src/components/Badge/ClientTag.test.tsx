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
