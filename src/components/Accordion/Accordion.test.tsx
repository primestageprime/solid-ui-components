import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { AccordionSection, OpenId } from ".";
import { Accordion, CalendarAccordion, CompactCalendarAccordion, PinnedAccordion } from "./variants";

const QUEUE: AccordionSection[] = [
  { id: "questions", name: "Questions", count: 3, tone: "client-1", icon: "?" },
  {
    id: "acceptance",
    name: "Acceptance",
    count: 1,
    tone: "success",
    icon: "✓",
  },
  { id: "consent", name: "Consent", count: 0, tone: "warning", icon: "!" },
  { id: "blocked", name: "Blocked", count: 2, tone: "danger", icon: "×" },
];

const isInert = (el: Element): boolean =>
  (el as HTMLElement & { inert?: boolean }).inert === true;

function mount(
  Comp = Accordion,
  initial: OpenId = "questions",
  sections = QUEUE,
) {
  const [open, setOpen] = createSignal<OpenId>(initial);
  const r = render(() => (
    <Comp sections={sections} open={open()} onOpen={setOpen} label="Queue">
      {(s) => <p>{s.name} body</p>}
    </Comp>
  ));
  const headers = () =>
    Array.from(
      r.container.querySelectorAll<HTMLButtonElement>(".sui-accordion__header"),
    );
  const expanded = () =>
    headers()
      .filter((h) => h.getAttribute("aria-expanded") === "true")
      .map(
        (h) => h.closest<HTMLElement>("[data-section-id]")?.dataset.sectionId,
      );
  const reveal = (id: string) =>
    r.container.querySelector(`[data-section-id="${id}"] .sui-height-reveal`)!;
  return { ...r, open, headers, expanded, reveal };
}

describe("Accordion — semantics", () => {
  it("is a labelled section of header buttons, each controlling a labelled body", () => {
    const { container, headers } = mount();
    const host = container.firstElementChild as HTMLElement;
    expect(host.tagName).toBe("SECTION");
    expect(host.getAttribute("aria-label")).toBe("Queue");
    expect(headers()).toHaveLength(4);
    for (const h of headers()) {
      expect(h.tagName).toBe("BUTTON");
      expect(h.hasAttribute("aria-expanded")).toBe(true);
      const body = container.querySelector(
        `#${h.getAttribute("aria-controls")}`,
      );
      expect(body?.tagName).toBe("SECTION");
      expect(body?.getAttribute("aria-labelledby")).toBe(h.id);
    }
  });

  it("renders every header slot: icon (decorative), name and count", () => {
    const { headers } = mount();
    const h = headers()[0];
    expect(
      h.querySelector(".sui-accordion__icon")?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(h.querySelector(".sui-accordion__name")?.textContent).toBe(
      "Questions",
    );
    expect(h.querySelector(".sui-accordion__count")?.textContent).toBe("3");
  });

  it("renders summary and aside slots and no count when count is undefined (a calendar day); title is the header's hover name", () => {
    const days: AccordionSection[] = [
      { id: "mon", name: "M", title: "Monday", summary: "4 done", aside: "24 Nov" },
      { id: "tue", name: "T", summary: "2 done", aside: "25 Nov" },
    ];
    const { headers } = mount(Accordion, "tue", days);
    const h = headers()[0];
    expect(h.getAttribute("title")).toBe("Monday");
    expect(headers()[1].getAttribute("title")).toBeNull();
    expect(h.querySelector(".sui-accordion__summary")?.textContent).toBe(
      "4 done",
    );
    expect(h.querySelector(".sui-accordion__aside")?.textContent).toBe(
      "24 Nov",
    );
    expect(h.querySelector(".sui-accordion__count")).toBeNull();
    expect(h.getAttribute("aria-disabled")).toBeNull();
  });

  it("exactly the open section is aria-expanded, carries the open class and tone class", () => {
    const { container, expanded } = mount();
    expect(expanded()).toEqual(["questions"]);
    const sec = container.querySelector('[data-section-id="questions"]')!;
    expect(sec.classList.contains("sui-accordion__section--open")).toBe(true);
    expect(sec.classList.contains("sui-accordion__section--client-1")).toBe(
      true,
    );
  });

  it("every body stays mounted; only the open one is not inert", () => {
    const { container, reveal } = mount();
    expect(container.querySelectorAll("p")).toHaveLength(4);
    expect(isInert(reveal("questions"))).toBe(false);
    expect(isInert(reveal("blocked"))).toBe(true);
    expect(reveal("blocked").getAttribute("aria-hidden")).toBe("true");
  });
});

describe("Accordion — calendar form (diddit #4678)", () => {
  const days: AccordionSection[] = [
    { id: "mon", name: "M", title: "Monday", summary: "4 done", summaryKind: "count", aside: "Nov 30", muted: true },
    { id: "tue", name: "T", summary: "2 done", summaryKind: "count", pill: "Now 11:04 AM", aside: "Dec 1", tone: "now" },
    { id: "thu", name: "T", summary: "Everyone off for Thanksgiving", summaryKind: "note", aside: "Dec 3" },
  ];
  const mountCal = () => {
    const [open, setOpen] = createSignal<OpenId>("tue");
    const r = render(() => (
      <CalendarAccordion sections={days} open={open()} onOpen={setOpen} label="Week" lead={<p data-testid="lead">Peter Adlai Sara</p>}>
        {(s) => <p>{s.name} body</p>}
      </CalendarAccordion>
    ));
    return r.container;
  };

  it("renders the lead once above the sections, inset like the content", () => {
    const c = mountCal();
    const lead = c.querySelector(".sui-accordion__lead");
    expect(lead?.querySelector("[data-testid='lead']")?.textContent).toBe("Peter Adlai Sara");
    expect(lead?.nextElementSibling?.classList.contains("sui-accordion__section")).toBe(true);
  });

  it("big names, pill in the tone, summary kinds and muted are classes and text, never colour alone", () => {
    const c = mountCal();
    expect(c.querySelector(".sui-accordion")?.classList.contains("sui-accordion--big-names")).toBe(true);
    const [mon, tue, thu] = [...c.querySelectorAll(".sui-accordion__section")];
    expect(mon.classList.contains("sui-accordion__section--muted")).toBe(true);
    expect(mon.querySelector(".sui-accordion__summary--count")?.textContent).toBe("4 done");
    expect(tue.classList.contains("sui-accordion__section--now")).toBe(true);
    expect(tue.querySelector(".sui-accordion__pill")?.textContent).toBe("Now 11:04 AM");
    expect(mon.querySelector(".sui-accordion__pill")).toBeNull();
    expect(thu.querySelector(".sui-accordion__summary--note")?.textContent).toBe("Everyone off for Thanksgiving");
  });
});

describe("Accordion — single open", () => {
  it("clicking a closed openable header opens it and closes the other", () => {
    const { headers, expanded, open } = mount();
    fireEvent.click(headers()[3]);
    expect(open()).toBe("blocked");
    expect(expanded()).toEqual(["blocked"]);
  });

  it("clicking the open header is a no-op", () => {
    const { headers, open } = mount();
    fireEvent.click(headers()[0]);
    expect(open()).toBe("questions");
  });

  it("an empty section is aria-disabled, focusable, and a click on it is a no-op", () => {
    const { headers, open, expanded } = mount();
    const consent = headers()[2];
    expect(consent.getAttribute("aria-disabled")).toBe("true");
    expect(consent.disabled).toBe(false);
    expect(
      consent
        .closest("[data-section-id]")
        ?.classList.contains("sui-accordion__section--empty"),
    ).toBe(true);
    fireEvent.click(consent);
    expect(open()).toBe("questions");
    expect(expanded()).toEqual(["questions"]);
  });

  it("an open id the sections no longer carry shows nothing open", () => {
    const { expanded } = mount(Accordion, "gone");
    expect(expanded()).toEqual([]);
  });
});

describe("Accordion — keyboard", () => {
  it("every header is in the tab order; Down/Up move focus between them, clamped; Home/End jump", () => {
    const { container, headers } = mount();
    const hs = headers();
    for (const h of hs) expect(h.tabIndex).toBe(0);
    const host = container.firstElementChild as HTMLElement;
    hs[0].focus();
    fireEvent.keyDown(host, { key: "ArrowDown" });
    expect(document.activeElement).toBe(hs[1]);
    fireEvent.keyDown(host, { key: "ArrowDown" });
    expect(document.activeElement).toBe(hs[2]); // the empty one is still reachable
    fireEvent.keyDown(host, { key: "End" });
    expect(document.activeElement).toBe(hs[3]);
    fireEvent.keyDown(host, { key: "ArrowDown" });
    expect(document.activeElement).toBe(hs[3]);
    fireEvent.keyDown(host, { key: "Home" });
    expect(document.activeElement).toBe(hs[0]);
    fireEvent.keyDown(host, { key: "ArrowUp" });
    expect(document.activeElement).toBe(hs[0]);
  });

  it("moving focus does not open anything; Enter on a button is a click (native)", () => {
    const { container, headers, open } = mount();
    const host = container.firstElementChild as HTMLElement;
    headers()[0].focus();
    fireEvent.keyDown(host, { key: "ArrowDown" });
    expect(open()).toBe("questions");
    fireEvent.click(document.activeElement!);
    expect(open()).toBe("acceptance");
  });
});

describe("Accordion — variants and CSS contract", () => {
  it("PinnedAccordion carries the pinned class; Accordion does not", () => {
    expect(
      mount(PinnedAccordion).container.firstElementChild?.classList.contains(
        "sui-accordion--pinned",
      ),
    ).toBe(true);
    expect(
      mount(Accordion).container.firstElementChild?.classList.contains(
        "sui-accordion--pinned",
      ),
    ).toBe(false);
  });

  const css = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "Accordion.css"),
    "utf8",
  )
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ");

  it("has no hardcoded lengths, colours or durations: every value is a token", () => {
    const declarations = css
      .split(/[;{]/)
      .map((l) => l.trim())
      .filter((l) => /^[a-z-]+:/.test(l) && !l.startsWith("--"));
    for (const line of declarations) {
      expect(line, line).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      expect(line, line).not.toMatch(/\b\d+(\.\d+)?(px|rem|em|ms|s)\b/);
      expect(line, line).not.toMatch(/\brgba?\(/);
    }
  });

  it("motion runs on the theme tokens and has no reduced-motion rule of its own", () => {
    expect(css).toMatch(
      /transition:[\s\S]*var\(--sui-duration-reveal\) var\(--sui-ease\)/,
    );
    expect(css).not.toMatch(/prefers-reduced-motion/);
  });

  it("the now tone and the pill read theme tokens only (diddit #4678)", () => {
    expect(css).toMatch(/--now \{ --sui-accordion-tone: var\(--sui-now/);
    expect(css).toMatch(/__pill \{[^}]*color: var\(--sui-accordion-tone\)/);
  });

  it("the closed icon is about 12% of the tone over the muted ink; the open one is the full tone", () => {
    expect(css).toMatch(
      /__icon \{[^}]*color-mix\( in srgb, var\(--sui-accordion-tone\) 12%, var\(--sui-text-muted\) \)/,
    );
    expect(css).toMatch(
      /--open \.sui-accordion__icon \{[^}]*color: var\(--sui-accordion-tone\)/,
    );
  });
});

describe("CompactCalendarAccordion (diddit #4713)", () => {
  it("is content-sized with its own class; the pinned CalendarAccordion does not carry it", () => {
    const days = [{ id: "w", name: "W", pill: "Now 11:05 AM", tone: "now" as const }];
    const classOf = (C: typeof CalendarAccordion) =>
      render(() => (
        <C sections={days} open="w" onOpen={() => {}} label="Week">
          {() => <p>body</p>}
        </C>
      )).container.querySelector(".sui-accordion")?.className;
    expect(classOf(CompactCalendarAccordion)).toBe("sui-accordion sui-accordion--compact-calendar");
    expect(classOf(CalendarAccordion)).toBe("sui-accordion sui-accordion--pinned sui-accordion--big-names");
  });
});
