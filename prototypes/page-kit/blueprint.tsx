// BESPOKE (pending SUI): the blueprint box model, level 0. Raw boxes that
// tile the whole page with no gaps, no padding and no rounding. Each box
// says how it sizes on each axis and whether it scrolls, so a glance tells
// how the sections move and resize. Mirrors the SUI layout parts the page
// will use (PageShell, FillColumn/HalfFillColumn, RegionGrid).
import { attrValue, trackedEffect, mergeProps, onMount } from "../../src/internal/solid-compat";
import { ownedRef, createSignal, onCleanup } from "../../src/internal/solid-compat";
import { ownedRef } from "../../src/internal/solid-compat";
import { type Component, Show } from "solid-js";
import { createContext, useContext } from "../../src/internal/solid-compat";
import { type JSX, Dynamic, Portal } from "@solidjs/web";
import { type RegionArrangement, arrangementAt } from "../../src/index";
import { type Search, movedPick, searchedOptions, useSearch } from "./searched";
import "./blueprint.css";

/** A finger can't hover: a tap opens the section, and no hover card shows. */
const canHover = window.matchMedia("(hover: hover)").matches;

/** How a box sizes along one axis. */
export type Size =
  | { readonly kind: "fixed"; readonly px: number }
  | { readonly kind: "range"; readonly min: number; readonly max: number }
  | { readonly kind: "grow"; readonly share: number }
  | { readonly kind: "fill" }
  /** As big as its content (CSS auto): the box sizes to what is in it. */
  | { readonly kind: "shrinkWrap" };

export const fixed = (px: number): Size => ({ kind: "fixed", px });
export const range = (min: number, max: number): Size => ({ kind: "range", min, max });
export const grow = (share = 1): Size => ({ kind: "grow", share });
export const fill: Size = { kind: "fill" };
export const shrinkWrap: Size = { kind: "shrinkWrap" };

/** Whether a box scrolls its own content (drawn only when it does). */
export type Overflow = "scrolls" | "fits";

/** One thing a section holds, in one or two lines. */
export interface Feature {
  readonly kind: string;
  readonly text: string;
}

const sizeLabel = (s: Size): string => {
  switch (s.kind) {
    case "fixed": return `${s.px}px`;
    case "range": return `${s.min}–${s.max}px`;
    case "grow": return `grow ${s.share}`;
    case "fill": return "fill";
    case "shrinkWrap": return "shrink wrap";
  }
};

/** The flex rule for a size along the parent's main axis. */
const flexOf = (s: Size): JSX.CSSProperties => {
  switch (s.kind) {
    case "fixed": return { flex: `0 0 ${s.px}px` };
    case "range": return { flex: `1 1 ${s.min}px`, "min-width": `${s.min}px`, "max-width": `${s.max}px` };
    case "grow": return { flex: `${s.share} 1 0` };
    case "fill": return { flex: "1 1 0" };
    case "shrinkWrap": return { flex: "0 0 auto" };
  }
};

/** The component chosen for each section, by section name: an option's
 *  part name, or COMPOSED for the section's composition. Kept across reloads
 *  where storage is allowed. */
export const COMPOSED = "(composed)";
/** Every page served from one origin shares its storage (Claude artifacts
 *  do), so picks are kept under the page's own name: one map for all pages
 *  let Scenarios' picks or a Reset there empty Timeline (2026-12-24). */
const [pageName, setPageName] = createSignal("");
const picksKey = (): string => `bp-picks:${pageName()}`;
/** A page's own data for the kit, given once before it renders. */
export interface PageSetup {
  /** The page's own name, unique among the pages that share an origin. */
  readonly page: string;
  /** The page's `search.json`, rewritten by `suiSearch()` on every build. */
  readonly search?: Search;
  /** Parts already settled, by section name: each starts in its box. */
  readonly picks?: Readonly<Record<string, string>>;
  /** A stored pick that moved, per section: old part -> its successor. A pick
   *  of a part SUI marks deprecated follows the successor SUI names. */
  readonly moved?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}
const readPicks = (setup: PageSetup): Readonly<Record<string, string>> => {
  try {
    // The stored map is the whole state once the reviewer has picked or reset:
    // a section missing from it has nothing picked. The page's settled picks
    // are only where a first visit starts.
    const stored = localStorage.getItem(picksKey());
    if (stored === null) return { ...setup.picks };
    const saved = JSON.parse(stored) as Record<string, string>;
    return Object.fromEntries(Object.entries(saved).map(([section, part]) => [section, movedPick(section, part, setup.moved)] as const));
  } catch {
    return { ...setup.picks };
  }
};
const [picks, setPicks] = createSignal<Readonly<Record<string, string>>>({});
/** Call once in a page's main.tsx, before `render`. */
export const startPage = (setup: PageSetup): void => {
  setPageName(setup.page);
  if (setup.search) useSearch(setup.search);
  setPicks(readPicks(setup));
  setUndoable(readUndo() !== null);
  // A pick made in the width frame (another document) reaches this one.
  window.addEventListener("storage", (e) => {
    if (e.key === picksKey()) setPicks(readPicks(setup));
  });
};
/** Back to the bare blueprint: every section, the app header too, has
 *  nothing picked (Adlai 2026-12-22). The width and the Blueprint switch are
 *  viewing settings and stay. Reloading also restarts the sample data. */
/** The picks a Reset cleared, kept until Undo or the next pick (Adlai
 *  2026-12-22: "reset should have an undo once it's been clicked"). */
const undoKey = (): string => `bp-picks-before-reset:${pageName()}`;
const readUndo = (): string | null => {
  try {
    return localStorage.getItem(undoKey());
  } catch {
    return null;
  }
};
const [undoable, setUndoable] = createSignal(false);
const dropUndo = (): void => {
  setUndoable(false);
  try {
    localStorage.removeItem(undoKey());
  } catch {
    // Storage is best-effort in a sandboxed frame.
  }
};
const resetPage = (): void => {
  try {
    localStorage.setItem(undoKey(), JSON.stringify(picks()));
    localStorage.setItem(picksKey(), "{}");
  } catch {
    // Storage is best-effort in a sandboxed frame.
  }
  location.reload();
};
/** Puts back the picks Reset cleared. The sample data stays as it is now. */
const undoReset = (): void => {
  const before = readUndo();
  dropUndo();
  if (before === null) return;
  try {
    localStorage.setItem(picksKey(), before);
  } catch {
    // Storage is best-effort in a sandboxed frame.
  }
  setPicks(JSON.parse(before) as Record<string, string>);
};
const choose = (section: string, part: string | null): void => {
  const { [section]: _, ...rest } = picks();
  const next = part === null ? rest : { ...rest, [section]: part };
  setPicks(next);
  dropUndo();
  try {
    localStorage.setItem(picksKey(), JSON.stringify(next));
  } catch {
    // Storage is best-effort in a sandboxed frame.
  }
};

/** The option picked for a section, by the section's name. */
export const pickOf = (section: string): string | undefined => picks()[section];

/** The component a section's pick names, if it still exists. */
const pickedOf = (b: BoxSpec): { part: string; render: Component; sizing: Sizing } | null => {
  const part = picks()[b.name];
  if (part === undefined) return null;
  if (part === COMPOSED) return b.composed ? { part: `${b.name} (composed)`, render: b.composed.demo, sizing: b.composed.sizing } : null;
  const o = b.options?.find((x) => x.part === part);
  return o ? { part: o.part, render: o.demo, sizing: o.sizing } : null;
};

/** A section's candidates, best first: its composition when it has one (no
 *  single component fits, so the rest are close cousins), then its options. */
const candidatesOf = (b: BoxSpec): readonly string[] => [
  ...(b.composed ? [COMPOSED] : []),
  ...(b.options ?? []).map((o) => o.part),
];

/** The strip in a box's top-right corner: the section's name (opens it),
 *  "0" for the bare blueprint, then one numbered button per candidate. */
/** The section that last took a click: it owns the arrow and digit keys. */
const [active, setActive] = createSignal<string | null>(null);

/** Blueprint marks on or off. Off shows the page as its components only:
 *  no lines, rules, letters, strips, hover cards or modals. Kept across reloads. */
const readMarks = (): boolean => {
  try {
    return localStorage.getItem("bp-marks") !== "off";
  } catch {
    return true;
  }
};
const [marks, setMarks] = createSignal(readMarks());
/** The page drawn at a chosen width inside the width bar's frame (see BpViewport). */
const FRAME_PARAM = "bp-frame";
const inFrame = new URLSearchParams(location.search).has(FRAME_PARAM);
const applyMarks = (on: boolean) => {
  setMarks(on);
  document.documentElement.dataset.bpMarks = on ? "on" : "off";
};
const showMarks = (on: boolean) => {
  applyMarks(on);
  try {
    localStorage.setItem("bp-marks", on ? "on" : "off");
  } catch {
    // Storage is best-effort in a sandboxed frame.
  }
  // The page in the width frame follows the bar's switch.
  for (const f of document.querySelectorAll<HTMLIFrameElement>("iframe.bp-iframe")) f.contentWindow?.postMessage({ bpMarks: on }, "*");
};
applyMarks(marks());
if (inFrame) {
  window.addEventListener("message", (e: MessageEvent<{ bpMarks?: boolean }>) => {
    if (e.source === window.parent && typeof e.data?.bpMarks === "boolean") applyMarks(e.data.bpMarks);
  });
}

/** The floating switch, bottom right of the page. Prefer BpViewport, which
 *  holds this switch in its bar; keep this only for a page without one. */
export const BpMarksToggle: Component = () => (
  <button
    class="bp-marks-toggle"
    aria-pressed={attrValue(marks())}
    aria-label="Blueprint"
    title={marks() ? "Hide the blueprint and show the components only" : "Show the blueprint"}
    onClick={() => showMarks(!marks())}
  >
    {canHover ? (marks() ? "Blueprint on" : "Blueprint off") : "◧"}
  </button>
);

/** The viewport wrapper (Adlai 2026-12-22): a bar above the page sets the
 *  page's width, so a phone size shows on a desktop, and holds the Blueprint
 *  switch out of the page's way. On a real phone the bar would cost the page
 *  its height, so it shrinks to one small switch in the bottom-left corner.
 *  Both settings are kept across reloads. A page reads its width from
 *  `pageWidth()`, never from the window. */
const WIDTHS: readonly { label: string; px: number | null }[] = [
  { label: "Fit", px: null },
  { label: "1440", px: 1440 },
  { label: "1280", px: 1280 },
  { label: "1024", px: 1024 },
  { label: "768", px: 768 },
  { label: "Phone 390", px: 390 },
  { label: "360", px: 360 },
];
const readWidth = (): number | null => {
  const v = Number(localStorage.getItem("bp-width"));
  return WIDTHS.some((w) => w.px === v) ? v : null;
};
const [chosenWidth, setChosenWidth] = createSignal<number | null>(readWidth());
const chooseWidth = (px: number | null) => {
  setChosenWidth(px);
  localStorage.setItem("bp-width", px === null ? "" : String(px));
};
const [frameW, setFrameW] = createSignal(window.innerWidth);
/** The page's width: the chosen width, or the window's on Fit. */
export const pageWidth = frameW;
/** The width below which a page takes its phone layout. */
export const PHONE_MAX = 600;
const [winW, setWinW] = createSignal(window.innerWidth);
window.addEventListener("resize", () => setWinW(window.innerWidth));
const onPhone = () => winW() < PHONE_MAX;

/** The address of this page drawn at `px` wide, for the width frame. */
const frameSrc = (px: number): string => {
  const u = new URL(location.href);
  u.searchParams.set(FRAME_PARAM, String(px));
  return u.href;
};

/** The width bar and the page. Fit draws the page in this window. A chosen
 *  width draws it in a frame of that width, a document of its own, so every
 *  part that reads the window's width (a media query, matchMedia) sees the
 *  chosen width, as on that device (2026-12-22). Inside that frame, and on a
 *  real phone, there is no bar. */
/** The page's named hard states (skill step 6): each is a sample model the
 *  page can be drawn in, picked from the viewport bar beside the widths. */
export interface BpStates {
  readonly names: readonly string[];
  readonly now: () => string;
  readonly pick: (name: string) => void;
}

export const BpViewport: Component<{ children: JSX.Element; states?: BpStates }> = (p) => {
  const framed = () => !inFrame && !onPhone() && chosenWidth() !== null;
  const ref = (el: HTMLDivElement) => {
    const ro = new ResizeObserver(([e]) => setFrameW(Math.round(e!.contentRect.width)));
    ro.observe(el);
    onCleanup(() => ro.disconnect());
  };
  return (
    <div class="bp-viewport">
      <Show when={onPhone() && !inFrame}>
        <button
          class="bp-marks-chip"
          aria-pressed={attrValue(marks())}
          aria-label={attrValue(marks() ? "Hide the blueprint" : "Show the blueprint")}
          onClick={() => showMarks(!marks())}
        >
          ◧
        </button>
      </Show>
      <div class="bp-viewbar" role="toolbar" aria-label="Prototype viewport" hidden={onPhone() || inFrame}>
        <span class="bp-viewbar-label">Width</span>
        {WIDTHS.map((w) => (
          <button class="bp-viewbar-btn" aria-pressed={attrValue(chosenWidth() === w.px)} onClick={() => chooseWidth(w.px)}>
            {w.label}
          </button>
        ))}
        <span class="bp-viewbar-now">{framed() ? chosenWidth() : frameW()}px</span>
        <Show when={p.states}>
          {(st) => (
            <>
              <span class="bp-viewbar-label">State</span>
              {st().names.map((n) => (
                <button class="bp-viewbar-btn" aria-pressed={attrValue(st().now() === n)} onClick={() => st().pick(n)}>
                  {n}
                </button>
              ))}
            </>
          )}
        </Show>
        <span class="bp-viewbar-gap" />
        <Show
          when={undoable()}
          fallback={
            <button class="bp-viewbar-btn bp-viewbar-reset" title="Set every section to nothing picked and restart the sample data" onClick={resetPage}>
              Reset
            </button>
          }
        >
          <button class="bp-viewbar-btn bp-viewbar-reset" title="Put back the picks Reset cleared (the sample data stays as it is)" onClick={undoReset}>
            Undo
          </button>
        </Show>
        <button
          class="bp-viewbar-btn"
          aria-pressed={attrValue(marks())}
          title={marks() ? "Hide the blueprint and show the components only" : "Show the blueprint"}
          onClick={() => showMarks(!marks())}
        >
          Blueprint {marks() ? "on" : "off"}
        </button>
      </div>
      <div class="bp-stage">
        <Show
          when={framed()}
          fallback={
            <div ref={ownedRef(ref)} class="bp-frame" data-phone={attrValue(frameW() < PHONE_MAX ? "" : undefined)} style={{ width: "100%" }}>
              {p.children}
            </div>
          }
        >
          <iframe
            class="bp-frame bp-iframe"
            title={`The page at ${chosenWidth()}px`}
            src={frameSrc(chosenWidth()!)}
            style={{ width: `${chosenWidth()}px` }}
            onLoad={(e) => e.currentTarget.contentWindow?.postMessage({ bpMarks: marks() }, "*")}
          />
        </Show>
      </div>
    </div>
  );
};

/** The section whose options modal is open, if any. One at a time, so Tab
 *  can carry the modal from section to section. */
const [modalFor, setModalFor] = createSignal<string | null>(null);

/** Tab and Shift+Tab move through the sections in page order, wrapping
 *  (Adlai 2026-12-22: "I should be able to tab through the sections"). The
 *  section Tab lands on takes the arrow and digit keys, as after a click;
 *  Enter opens its options. With a modal open, Tab moves the modal to the
 *  next section that has one. One press skips a live component's own tab
 *  stops. With the blueprint off, or in a text field, Tab is the browser's. */
const sectionsInOrder = (withModal: boolean): readonly string[] => [
  ...new Set(
    [...document.querySelectorAll<HTMLElement>(withModal ? ".bp-box[data-bp-section]" : "[data-bp-section]")].map((el) => el.dataset.bpSection!),
  ),
];
window.addEventListener("keydown", (e) => {
  if (!marks() || e.metaKey || e.ctrlKey || e.altKey) return;
  const inModal = modalFor() !== null;
  if (e.key === "Enter" && !inModal) {
    const a = active();
    if (a === null || ownsKeys(e.target, true) || (e.target as HTMLElement | null)?.closest?.("button, a")) return;
    if (document.querySelector(`.bp-box[data-bp-section="${CSS.escape(a)}"]`) === null) return;
    setModalFor(a);
    e.preventDefault();
    return;
  }
  if (e.key !== "Tab") return;
  if (!inModal && ownsKeys(e.target, false)) return;
  const order = sectionsInOrder(inModal);
  if (order.length === 0) return;
  const at = order.indexOf(modalFor() ?? active() ?? "");
  const step = e.shiftKey ? -1 : 1;
  const next = order[at < 0 ? (step > 0 ? 0 : order.length - 1) : (at + step + order.length) % order.length]!;
  setActive(next);
  if (inModal) setModalFor(next);
  (document.activeElement as HTMLElement | null)?.blur?.();
  e.preventDefault();
});

/** True when the key belongs to what has focus: a text field takes digits and
 *  arrows; a tablist, menu, listbox, slider, radio group or grid takes arrows. */
const ownsKeys = (t: EventTarget | null, arrow: boolean): boolean => {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable || t.closest("input, textarea, select")) return true;
  return arrow && t.closest('[role="tablist"], [role="tab"], [role="menu"], [role="menuitem"], [role="listbox"], [role="option"], [role="slider"], [role="radiogroup"], [role="radio"], [role="grid"], [role="tree"]') !== null;
};

const PickStrip: Component<{ spec: BoxSpec; onOpen: (e: MouseEvent) => void }> = (p) => {
  const current = () => picks()[p.spec.name];
  const label = (part: string) => (part === COMPOSED ? `${p.spec.name} (composed)` : part);
  // Frame 0 is the blueprint (no pick); frame i is candidate i - 1.
  const frames = (): readonly (string | null)[] => [null, ...candidatesOf(p.spec)];
  const at = () => Math.max(0, frames().indexOf(current() ?? null));
  const go = (i: number) => {
    const n = frames().length;
    choose(p.spec.name, frames()[((i % n) + n) % n] ?? null);
  };
  // The section you last clicked in owns the keys: arrows step through its
  // frames (wrapping), a digit jumps to that frame. Keys a live component
  // needs itself (typing, arrows inside a tablist, menu, slider...) stay
  // with that component, and the section modal keeps its own keys.
  const onKey = (e: KeyboardEvent) => {
    if (active() !== p.spec.name || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!marks() || document.querySelector(".bp-backdrop")) return;
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    const digit = /^[0-9]$/.test(e.key) ? Number(e.key) : -1;
    if (step === 0 && digit < 0) return;
    if (ownsKeys(e.target, step !== 0)) return;
    if (step !== 0) go(at() + step);
    else if (digit < frames().length) go(digit);
    else return;
    e.preventDefault();
  };
  window.addEventListener("keydown", onKey);
  onCleanup(() => window.removeEventListener("keydown", onKey));
  // A finger gets a mark that says which option is in, or how many there are.
  // It takes no tap: with the blueprint on, the whole box opens its options.
  if (!canHover) return <span class="bp-count">{at() === 0 ? `${frames().length - 1} ▸` : `${at()} ▸`}</span>;
  return (
    <div
      class="bp-strip"
      data-picked={attrValue(current() !== undefined ? "" : undefined)}
      onClick={(e) => e.stopPropagation()}
    >
      <button class="bp-strip-name" title={`Open ${p.spec.id} ${p.spec.name}`} onClick={p.onOpen}>
        ▸
      </button>
      {frames().map((part, i) => (
        <button
          title={part === null ? "Blueprint box" : label(part)}
          data-on={attrValue(at() === i ? "" : undefined)}
          onClick={() => {
            go(i);
            setActive(p.spec.name);
          }}
        >
          {i}
        </button>
      ))}
    </div>
  );
};


/** How a component sizes on one axis (Adlai 2026-12-21): it GROWS to fill
 *  the room it is given (at least one of its parts has no max), or it HUGS
 *  its content (every part has a max), and is then shrink-wrapped by a
 *  wrapper of its own size, so it never leaves an unexplained gap. A
 *  component that does neither is a SUI bug. */
export type Axis = "grows" | "hugs";
export interface Sizing {
  readonly w: Axis;
  readonly h: Axis;
}
const sizingWords = (z: Sizing): string =>
  `width ${z.w === "grows" ? "grows to fill" : "hugs its content"} · height ${z.h === "grows" ? "grows to fill" : "hugs its content"}`;

/** A live render, wrapped per its sizing: a hugging axis shrink-wraps (the
 *  dashed outline shows the wrap), a growing one takes the whole box. */
/** Where a component sits on an axis where it HUGS. Logical (start/end, not
 *  left/right), the CSS box-alignment words SUI's Row/Stack/Grid already use.
 *  Stretch is not a placement: a component that fills an axis GROWS on it. */
export type Pos = "start" | "center" | "end";
/** A slot's placement of its child: the parent's decision, like CSS
 *  `place-self`, never the component's. x is the inline axis, y the block. */
export interface Place {
  readonly x: Pos;
  readonly y: Pos;
}
export const PLACE_DEFAULT: Place = { x: "start", y: "start" };
const flexPos: Record<Pos, string> = { start: "flex-start", center: "center", end: "flex-end" };
const placeWords = (pl: Place): string => `placed x: ${pl.x}, y: ${pl.y}`;

/** Whether a render is the one on the page, or a sample in a section's modal.
 *  What the page's components share (one time axis) a sample must not join. */
const OnPage = createContext(false);
export const useOnPage = (): boolean => useContext(OnPage);

const Live: Component<{ render: Component; sizing: Sizing; place: Place }> = (p) => (
  <div class="bp-slot" style={{ "align-items": flexPos[p.place.x], "justify-content": flexPos[p.place.y] }}>
    <div class="bp-wrap" data-w={attrValue(p.sizing.w)} data-h={attrValue(p.sizing.h)} title={`${sizingWords(p.sizing)} · ${placeWords(p.place)}`}>
      <Dynamic component={p.render} />
    </div>
  </div>
);

/** One complete SUI component offered for a section, rendered live. */
export interface Option {
  readonly part: string;
  /** Why it is the pick, or for a cousin what it lacks or adds. */
  readonly why: string;
  readonly demo: Component;
  readonly sizing: Sizing;
  /** The page's recommended option: offered first, whatever the search's order. */
  readonly best?: boolean;
  /** The size it takes on the page, when it isn't the section's own: one
   *  component that fills two sections, say. */
  readonly px?: (section: Px) => Px;
}
interface Px { readonly w: number; readonly h: number }

/** What SUI has for a section: a complete component, parts to compose one
 *  from (maybe plus an atomic to build), or nothing. */
export type Fit =
  | { readonly kind: "component"; readonly options: number }
  | { readonly kind: "compose"; readonly parts: number; readonly build: boolean }
  | { readonly kind: "build" };

export const fitOf = (b: BoxSpec): Fit | null =>
  b.options?.length && !b.composed
    ? { kind: "component", options: b.options.length }
    : b.parts?.length
      ? { kind: "compose", parts: b.parts.length, build: b.missing !== undefined }
      : b.missing !== undefined
        ? { kind: "build" }
        : null;

const fitGlyph = (f: Fit): string => (f.kind === "component" ? "■" : f.kind === "compose" ? "◧" : "□");

/** Short words for the box on the page; the modal says it in full. */
const fitShort = (f: Fit): string =>
  f.kind === "component"
    ? `SUI${f.options > 1 ? ` · ${f.options} options` : ""}`
    : f.kind === "compose"
      ? `compose · ${f.parts} parts${f.build ? " + build" : ""}`
      : "build";

const fitLong = (f: Fit): string =>
  f.kind === "component"
    ? f.options > 1
      ? `Complete SUI component: the best pick and ${f.options - 1} close cousin${f.options > 2 ? "s" : ""}, rendered below.`
      : "Complete SUI component: one fits, rendered below."
    : f.kind === "compose"
      ? `No complete SUI component: compose one from ${f.parts} SUI parts${f.build ? ", plus one atomic SUI lacks (build it)" : ""}.`
      : "Nothing in SUI: build it from scratch.";

const FitTag: Component<{ spec: BoxSpec; long?: boolean }> = (p) => (
  <Show when={fitOf(p.spec)}>
    {(f) => (
      <div class="bp-fit-tag" data-fit={attrValue(f().kind)} title={fitLong(f())}>
        <span class="bp-fit-glyph">{fitGlyph(f())}</span> <span class="bp-fit-text">{p.long ? fitLong(f()) : fitShort(f())}</span>
      </div>
    )}
  </Show>
);

/** SUI's spacing scale steps (--sui-space-N). */
export type SpaceStep = 1 | 2 | 3 | 4 | 5 | 6;
const space = (n?: SpaceStep): string => (n === undefined ? "0" : `var(--sui-space-${n})`);

export const placeOf = (b: { place?: Partial<Place> }): Place => ({ ...PLACE_DEFAULT, ...b.place });


export interface BoxSpec {
  /** The section's letter, so it can be named in conversation ("split C 1:2"). */
  readonly id: string;
  readonly name: string;
  /** Size along the parent's main axis. */
  readonly size: Size;
  /** Size across it (default: fill). */
  readonly cross?: Size;
  /** Where a hugging component sits in this box (default start, start). */
  readonly place?: Partial<Place>;
  /** Room between the box's walls and its component, per axis, as a SUI
   *  space step (--sui-space-N). A slot property, like place. */
  readonly inset?: { readonly x?: SpaceStep; readonly y?: SpaceStep };
  readonly overflow?: Overflow;
  readonly features?: readonly Feature[];
  /** Complete SUI components that fulfil the section: the best pick first,
   *  then its close cousins. Each renders live in the modal. */
  readonly options?: readonly Option[];
  /** Otherwise: a composition of SUI parts, drawn as if it were one finished
   *  component, and the parts it is built from. */
  readonly composed?: { readonly demo: Component; readonly sizing: Sizing };
  readonly parts?: readonly { readonly part: string; readonly role: string }[];
  /** What SUI is missing outright for this section. */
  readonly missing?: string;
}

/** A leaf region: a raw box with its width rule along the top edge, its
 *  height rule along the left edge, a scrollbar on the right edge only when
 *  it scrolls, and its title and contents a third of the way down. */
export const BpBox: Component<BoxSpec & { axis: "row" | "column" }> = (raw) => {
  // The options SUI's search found for this section (search.json), less any
  // part SUI marks deprecated; a found part with no demo shows as new.
  const p = mergeProps(raw, { get options() { return searchedOptions(raw.name, raw.options); } });
  const w = () => (p.axis === "row" ? p.size : p.cross ?? fill);
  const h = () => (p.axis === "column" ? p.size : p.cross ?? fill);
  const [pop, setPop] = createSignal<{ x: number; y: number; w: number; h: number } | null>(null);
  const [px, setPx] = createSignal({ w: 320, h: 180 });
  const picked = () => pickedOf(p);
  const openModal = (e: MouseEvent) => {
    e.stopPropagation();
    setActive(p.name);
    setModalFor(p.name);
  };
  const ratio = () => px().w / Math.max(1, px().h);
  let box!: HTMLDivElement;
  const open = () => modalFor() === p.name;
  const measure = () => {
    const r = box.getBoundingClientRect();
    setPx({ w: r.width, h: r.height });
  };
  // A modal opened from the keyboard (Tab or Enter) takes this box's shape.
  trackedEffect(() => {
    if (open()) {
      measure();
      setPop(null);
      setPinned(false);
    }
  });
  // Pin a hover card so it stays for the annotation tool: press P while it
  // shows, or hold Shift as the pointer leaves. Esc or P again unpins.
  const [pinned, setPinned] = createSignal(false);
  const onKey = (e: KeyboardEvent) => {
    if (!pop()) return;
    if (e.key === "p" || e.key === "P") setPinned((v) => !v);
    if (e.key === "Escape") {
      setPinned(false);
      setPop(null);
    }
  };
  window.addEventListener("keydown", onKey);
  onCleanup(() => window.removeEventListener("keydown", onKey));
  let content!: HTMLDivElement;
  // Hover shows the whole box when its contents don't fit (clipped, or a
  // short bar that hides its list).
  const clipped = () =>
    content.scrollHeight > content.clientHeight + 1 ||
    content.scrollWidth > content.clientWidth + 1 ||
    [...content.querySelectorAll("li")].some((li) => li.offsetParent === null || li.scrollWidth > li.clientWidth + 1);
  const enter = (e: MouseEvent) => {
    if (!clipped()) return;
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    // Keep the box's proportions where they leave room for its text; a long,
    // thin bar would give a card too short for its own list, which then spilled
    // over the page (Adlai 2026-12-22: the card must be opaque). So the card is
    // never under 200px tall, and its face clips and scrolls inside it.
    const scaled = scaledTo(r.width, r.height, 360, 160, window.innerWidth * 0.9, window.innerHeight * 0.6);
    const w = Math.max(scaled.w, Math.min(360, window.innerWidth - 8));
    const h = Math.min(Math.max(scaled.h, 200), window.innerHeight - 8);
    const x = Math.min(r.left, window.innerWidth - w - 4);
    const y = r.bottom + 4 + h > window.innerHeight ? Math.max(4, r.top - h - 4) : r.bottom + 4;
    setPop({ x: Math.max(4, x), y, w, h });
  };
  const list = () => (
    <ul class="bp-list">
      {(p.features ?? []).map((f) => (
        <li>
          <b>{f.kind}</b> {f.text}
        </li>
      ))}
    </ul>
  );
  return (
    <div
      class="bp-box"
      data-bp-section={attrValue(p.name)}
      data-overflow={attrValue(p.overflow ?? "fits")}
      style={flexOf(p.size)}
      data-shrink-wrap={attrValue(p.size.kind === "shrinkWrap" ? "" : undefined)}
      data-active={attrValue(active() === p.name ? "" : undefined)}
      onPointerDown={() => setActive(p.name)}
      onMouseEnter={(e) => {
        if (canHover && marks() && !pinned() && !picked()) enter(e);
      }}
      onMouseLeave={(e) => {
        if (e.shiftKey) setPinned(true);
        if (!pinned()) setPop(null);
      }}
      ref={box}
      data-picked={attrValue(picked() ? "" : undefined)}
      onClick={() => {
        // Touch: blueprint on picks (a tap opens the options, the component
        // is still); blueprint off uses the page.
        if ((picked() && canHover) || !marks()) return;
        setModalFor(p.name);
      }}
    >
      <span class="bp-id" title={`Section ${p.id}`}>{p.id}</span>
      <Show
        when={picked()}
        fallback={
          <>
            <Dim axis="x" size={w()} place={placeOf(p)} />
            <Dim axis="y" size={h()} />
            <div class="bp-content" ref={content}>
              <div class="bp-name">{p.name}</div>
              {list()}
            </div>
            <FitTag spec={p} />
          </>
        }
      >
        {(k) => (
          <>
            <div class="bp-filled" inert={!canHover && marks()} style={{ padding: `${space(p.inset?.y)} ${space(p.inset?.x)}`, "box-sizing": "border-box" }}>
              <OnPage value={true}>
                <Live render={k().render} sizing={k().sizing} place={placeOf(p)} />
              </OnPage>
            </div>
          </>
        )}
      </Show>
      <Show when={candidatesOf(p).length}>
        <PickStrip spec={p} onOpen={openModal} />
      </Show>
      <Show when={open()}>
        <Portal>
          <BpModal {...p} w={w()} h={h()} ratio={ratio()} px={px()} onClose={() => setModalFor(null)} />
        </Portal>
      </Show>
      <Show when={pop()}>
        {(at) => (
          <Portal>
            <div
              class="bp-pop"
              data-pinned={attrValue(pinned() ? "" : undefined)}
              style={{ left: `${at().x}px`, top: `${at().y}px`, width: `${at().w}px`, height: `${at().h}px` }}
            >
              <BoxFace class="bp-zoom bp-pop-face" name={`${p.id} · ${p.name}`} w={w()} h={h()} overflow={p.overflow} features={p.features} />
            </div>
          </Portal>
        )}
      </Show>
    </div>
  );
};

/** Scale a w×h box up, keeping its proportions, until it is at least
 *  minW wide or minH tall (whichever needs more), then down to fit maxW×maxH. */
const scaledTo = (w: number, h: number, minW: number, minH: number, maxW: number, maxH: number) => {
  const up = Math.max(minW / w, minH / h, 1e-9);
  const k = Math.min(up === 1e-9 ? Infinity : up, maxW / w, maxH / h);
  return { w: Math.round(w * k), h: Math.round(h * k) };
};

/** A dimension line from edge to edge, arrowheads at both ends, the rule in
 *  the middle (as on a drawing). */
/** The top rule also states the box's placement when it isn't the default:
 *  "200px · x end · y center" (the left edge is too short to carry words). */
const placeSuffix = (pl: Place): string =>
  [pl.x !== "start" ? `x ${pl.x}` : "", pl.y !== "start" ? `y ${pl.y}` : ""].filter(Boolean).map((t) => ` · ${t}`).join("");
const Dim: Component<{ axis: "x" | "y"; size: Size; place?: Place }> = (p) => (
  <div class={`bp-dim bp-dim-${p.axis}`} data-short={attrValue(p.size.kind === "fixed" && p.size.px < 90 ? "" : undefined)}>
    <span class="bp-arrow bp-arrow-start" />
    <span class="bp-line" />
    <span class="bp-dim-label">
      {sizeLabel(p.size)}
      {p.place ? placeSuffix(p.place) : ""}
    </span>
    <span class="bp-line" />
    <span class="bp-arrow bp-arrow-end" />
  </div>
);

/** A box's face, the same on the page, in the hover card and zoomed in:
 *  width rule on top, height rule on the left, a scrollbar on the right only
 *  when it scrolls, the title a third down and the feature list. */
const BoxFace: Component<{ name: string; w: Size; h: Size; overflow?: Overflow; features?: readonly Feature[]; class: string; bodyRef?: (el: HTMLDivElement) => void }> = (p) => (
  <div class={p.class} data-overflow={attrValue(p.overflow ?? "fits")}>
    <Dim axis="x" size={p.w} />
    <Dim axis="y" size={p.h} />
    <div class="bp-zoom-body" ref={ownedRef(p.bodyRef)}>
      <div class="bp-name">{p.name}</div>
      <ul class="bp-list">
        {(p.features ?? []).map((f) => (
          <li>
            <b>{f.kind}</b> {f.text}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

/** The zoomed-in section: its box at a fixed scale with both size rules,
 *  its contents, and the SUI component that would fill it (or a "?" and the
 *  SUI parts a new component would be composed from). */
/** One frame of the section modal: 0 is the bare blueprint box, then each
 *  candidate (options in order, the composition last). */
interface Frame {
  readonly key: string | null;
  readonly label: string;
  readonly why: string;
  readonly sizing?: Sizing;
  readonly render?: Component;
  readonly px?: (section: Px) => Px;
}

const framesOf = (b: BoxSpec): readonly Frame[] => [
  { key: null, label: "Blueprint box", why: "The section as a layout box: its size rules and what it holds." },
  ...(b.composed
    ? [
        {
          key: COMPOSED,
          label: `${b.name} (composed)`,
          why: `Best pick, built from ${(b.parts ?? []).length} SUI parts: ${(b.parts ?? []).map((x) => x.part).join(", ")}.`,
          sizing: b.composed.sizing,
          render: b.composed.demo,
        },
      ]
    : []),
  ...(b.options ?? []).map((o) => ({
    key: o.part,
    label: o.part,
    why: o.why,
    sizing: o.sizing,
    render: o.demo,
    ...("px" in o && o.px ? { px: o.px } : {}),
  })),
];

/** A live render at the section's page size, scaled by k (transform), so it
 *  keeps the section's proportions at any size. */
const Scaled: Component<{ frame: Frame; px: { w: number; h: number }; k: number; place: Place; still?: boolean }> = (p) => (
  <div class="bp-scaled" style={{ width: `${Math.round(p.px.w * p.k)}px`, height: `${Math.round(p.px.h * p.k)}px` }}>
    <div
      class="bp-scaled-in"
      inert={p.still}
      style={{ width: `${p.px.w}px`, height: `${p.px.h}px`, transform: `scale(${p.k})` }}
    >
      <Live render={p.frame.render!} sizing={p.frame.sizing!} place={p.place} />
    </div>
  </div>
);

/** The section modal (Adlai 2026-12-21 15:12): the chosen frame enlarged on
 *  a stage that keeps the section's proportions and is live; under it a row
 *  of still thumbnails, one per frame; clicking one brings it up. "Use this"
 *  beside the close button puts the staged frame into the page. */
const BpModal: Component<BoxSpec & { w: Size; h: Size; ratio: number; px: { w: number; h: number }; onClose: () => void }> = (p) => {
  const frames = framesOf(p);
  const start = Math.max(0, frames.findIndex((f) => f.key === (picks()[p.name] ?? null)));
  const [at, setAt] = createSignal(start);
  const staged = () => frames[at()]!;
  const [room, setRoom] = createSignal({ w: 0, h: 0 });
  let stage!: HTMLDivElement;
  const watch = new ResizeObserver(() => setRoom({ w: stage.clientWidth, h: stage.clientHeight }));
  onMount(() => watch.observe(stage));
  onCleanup(() => watch.disconnect());
  // The live frame fills the stage at the section's proportions; the
  // blueprint face does too, but grows on its short side if its text needs it.
  // On a phone it shows at its real size, the size to judge it by.
  const pxOf = (f: Frame): Px => f.px?.(p.px) ?? p.px;
  const px = () => pxOf(staged());
  const k = () => Math.min(room().w / px().w, room().h / px().h, canHover ? Infinity : 1) || 1;
  const face = () => {
    const fit = scaledTo(p.ratio, 1, 0, 0, room().w, room().h);
    return { w: Math.max(fit.w, Math.min(320, room().w)), h: Math.max(fit.h, Math.min(room().w < 600 ? 340 : 150, room().h)) };
  };
  const THUMB_H = 84;
  const thumbK = (f: Frame) => Math.min(THUMB_H / pxOf(f).h, 320 / pxOf(f).w);
  const inUse = () => (picks()[p.name] ?? null) === staged().key;
  // Keys, unless focus is inside the live stage (an open menu uses them):
  // arrows step the staged frame (wrapping), a digit jumps to that frame,
  // Enter uses it, Esc closes.
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || document.activeElement?.closest(".bp-stage")) return;
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (e.key === "Escape") p.onClose();
    else if (e.key === "Enter") {
      choose(p.name, staged().key);
      p.onClose();
    } else if (step !== 0) setAt((at() + step + frames.length) % frames.length);
    else if (/^[0-9]$/.test(e.key) && Number(e.key) < frames.length) setAt(Number(e.key));
    else return;
    e.preventDefault();
  };
  window.addEventListener("keydown", onKey);
  onCleanup(() => window.removeEventListener("keydown", onKey));
  return (
    <div class="bp-backdrop" onClick={p.onClose}>
      <div class="bp-modal bp-modal2" role="dialog" aria-label={attrValue(p.name)} onClick={(e) => e.stopPropagation()}>
        <div class="bp-mhead">
          <span class="bp-mid">{p.id}</span>
          <span class="bp-mtitle">{p.name}</span>
          <FitTag spec={p} long />
          <span class="bp-mspace" />
          <Show when={frames.length > 1}>
          <button
            class="bp-use"
            data-on={attrValue(inUse() ? "" : undefined)}
            onClick={() => {
              choose(p.name, staged().key);
              p.onClose();
            }}
          >
            {inUse() ? "✓ In use" : !canHover ? "Use this" : staged().key === null ? "Use the blueprint box" : `Use ${staged().label}`}
          </button>
          </Show>
          <button class="bp-close2" onClick={p.onClose} aria-label="Close">×</button>
        </div>
        <div class="bp-stage" ref={stage}>
          <Show
            when={staged().render}
            fallback={
              <div style={{ width: `${face().w}px`, height: `${face().h}px` }}>
                <BoxFace class="bp-zoom bp-fit" name={p.name} w={p.w} h={p.h} overflow={p.overflow} features={p.features} />
              </div>
            }
          >
            <Scaled frame={staged()} px={px()} k={k()} place={placeOf(p)} />
          </Show>
        </div>
        <div class="bp-caption">
          <b>{staged().label}</b> {staged().why}
          <Show when={staged().sizing}>{(z) => <span class="bp-sizing"> · Sizing: {sizingWords(z())}</span>}</Show>
          <Show when={staged().key === COMPOSED && p.missing}>{(_) => <span class="bp-missing-inline"> · Missing in SUI: {p.missing}</span>}</Show>
          <span class="bp-live-size"> · page size {Math.round(px().w)} × {Math.round(px().h)}px{staged().render ? `, shown at ${Math.round(k() * 100)}%` : ""}</span>
        </div>
        <Show when={frames.length > 1}>
        <div class="bp-thumbs">
          {frames.map((f, i) => (
            <button class="bp-thumb" data-on={attrValue(at() === i ? "" : undefined)} title={f.label} onClick={() => setAt(i)}>
              <span class="bp-thumb-n">{i}</span>
              <Show
                when={f.render}
                fallback={
                  <div class="bp-thumb-face" style={{ width: `${Math.round(p.px.w * thumbK(f))}px`, height: `${Math.round(p.px.h * thumbK(f))}px` }}>
                    {p.name}
                  </div>
                }
              >
                <Scaled frame={f} px={pxOf(f)} k={thumbK(f)} place={placeOf(p)} still />
              </Show>
              <span class="bp-thumb-label">{f.label}</span>
            </button>
          ))}
        </div>
        </Show>
      </div>
    </div>
  );
};

/** A container that splits its box along one axis. */
export const BpSplit: Component<{
  axis: "row" | "column";
  size?: Size;
  label?: string;
  corner?: "top" | "bottom";
  /** The SUI place this bar stands for, so the parts in it size and look as
   *  they will there: "app-header" (AppTopBar) or "sub-header" (SubHeader). */
  place?: "app-header" | "sub-header";
  children: JSX.Element;
}> = (p) => (
  <div
    class={p.place === "app-header" ? "bp-split app-header" : "bp-split"}
    data-sub-header={attrValue(p.place === "sub-header" ? "" : undefined)}
    data-axis={attrValue(p.axis)}
    style={p.size ? flexOf(p.size) : { flex: "1 1 0" }}
  >
    {p.label ? <div class="bp-split-label" data-corner={attrValue(p.corner ?? "bottom")}>{p.label}</div> : null}
    {p.children}
  </div>
);

/** A region's size in the grid's current arrangement. */
export interface RegionSize { readonly w: Size; readonly h: Size }
type Region = "side" | "main" | "aside";

export interface Tracks { readonly cols: string; readonly rows: string; readonly areas: string; readonly sizes: Record<Region, RegionSize> }

// SUI RegionGrid's own tracks and areas (RegionGrid.css), as data.
export const REGION_GRID_TRACKS: Record<RegionArrangement, Tracks> = {
  wide: {
    cols: "minmax(340px, 410px) minmax(0, 1fr) minmax(220px, 250px)", rows: "minmax(0, 1fr)", areas: '"side main aside"',
    sizes: { side: { w: range(340, 410), h: fill }, main: { w: grow(), h: fill }, aside: { w: range(220, 250), h: fill } },
  },
  medium: {
    cols: "minmax(340px, 410px) minmax(0, 1fr)", rows: "minmax(0, 36fr) minmax(0, 64fr)", areas: '"aside main" "side main"',
    sizes: { side: { w: range(340, 410), h: grow(64) }, main: { w: grow(), h: fill }, aside: { w: range(340, 410), h: grow(36) } },
  },
  narrow: {
    cols: "minmax(0, 3fr) minmax(0, 2fr)", rows: "minmax(0, 55fr) minmax(0, 45fr)", areas: '"main main" "side aside"',
    sizes: { side: { w: grow(3), h: grow(45) }, main: { w: fill, h: grow(55) }, aside: { w: grow(2), h: grow(45) } },
  },
};

/** Three equal columns in one row at every width (Timeline's G, H, I). */
const EVEN: Tracks = {
  cols: "repeat(3, minmax(0, 1fr))", rows: "minmax(0, 1fr)", areas: '"side main aside"',
  sizes: { side: { w: grow(), h: fill }, main: { w: grow(), h: fill }, aside: { w: grow(), h: fill } },
};
export const EVEN_TRACKS: Record<RegionArrangement, Tracks> = { wide: EVEN, medium: EVEN, narrow: EVEN };

/** RegionGrid's rules (same breakpoints; its tracks unless the page gives
 *  others), drawn as a blueprint. Each region is drawn by the page from its
 *  current size, so a region may hold one box or a split of several. */
export const BpRegionGrid: Component<{ size: Size; tracks?: Record<RegionArrangement, Tracks> } & Record<Region, (size: () => RegionSize) => JSX.Element>> = (p) => {
  const [arr, setArr] = createSignal<RegionArrangement>("wide");
  const ref = (el: HTMLDivElement) => {
    const ro = new ResizeObserver(([e]) => setArr(arrangementAt(e!.contentRect.width, 900, 1400)));
    ro.observe(el);
    onCleanup(() => ro.disconnect());
  };
  const t = () => (p.tracks ?? REGION_GRID_TRACKS)[arr()];
  const cell = (k: Region) => (
    <div class="bp-cell" style={{ "grid-area": k }}>
      {p[k](() => t().sizes[k])}
    </div>
  );
  return (
    <div
      ref={ownedRef(ref)}
      class="bp-grid"
      style={{ ...flexOf(p.size), "grid-template-columns": t().cols, "grid-template-rows": t().rows, "grid-template-areas": t().areas }}
    >
      <div class="bp-split-label">{p.tracks ? "Custom grid, not a SUI part (list it in gaps.ts)" : "RegionGrid"} · {arr()}</div>
      {cell("side")}
      {cell("main")}
      {cell("aside")}
    </div>
  );
};

/** Who fills a hole: every app fills it, this app alone adds it, or every
 *  app fills it with a set of its own. */
export type HoleScope = "every app" | "this app only" | "own set";

/** One hole of a grouped component. It keeps the letter its section had
 *  before the group was found, and is drawn over the live component. */
export const BpHole: Component<{ id: string; name: string; scope: HoleScope; w: Axis; children: JSX.Element }> = (p) => (
  <div class="bp-hole" data-w={attrValue(p.w)} data-scope={attrValue(p.scope)}>
    {p.children}
    <span class="bp-hole-tag"><b>{p.id}</b> {p.name}{p.scope === "every app" ? "" : ` · ${p.scope}`}</span>
  </div>
);

/** Sections that turned out to be one component with holes. Its holes are
 *  filled once per app, so it has one option: that component, or nothing
 *  picked (0), which keeps its height and shows the bare box. */
export const BpGroup: Component<{ id: string; name: string; part: string; children: JSX.Element }> = (p) => {
  const on = () => picks()[p.name] === p.part;
  // Active (a click or Tab): arrows flip and 0 / 1 pick, as in a box's strip.
  const onKey = (e: KeyboardEvent) => {
    if (active() !== p.name || !marks() || modalFor() !== null || e.metaKey || e.ctrlKey || e.altKey) return;
    const arrow = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key);
    if (ownsKeys(e.target, arrow)) return;
    if (arrow) choose(p.name, on() ? null : p.part);
    else if (e.key === "0" || e.key === "1") choose(p.name, e.key === "1" ? p.part : null);
    else return;
    e.preventDefault();
  };
  window.addEventListener("keydown", onKey);
  onCleanup(() => window.removeEventListener("keydown", onKey));
  return (
    <div
      class="bp-group"
      data-bp-section={attrValue(p.name)}
      data-empty={attrValue(on() ? undefined : "")}
      data-active={attrValue(active() === p.name ? "" : undefined)}
      onPointerDown={() => setActive(p.name)}
    >
      <span class="bp-id" title={`Section ${p.id}`}>{p.id}</span>
      <div class="bp-group-body" inert={!on()}>{p.children}</div>
      <span class="bp-group-tag">{p.name} · {on() ? `SUI ${p.part} · filled once for the app` : "nothing picked"}</span>
      <div class="bp-strip" data-picked={attrValue(on() ? "" : undefined)}>
        {([null, p.part] as const).map((part, i) => (
          <button title={part === null ? "Blueprint box" : part} data-on={attrValue((part === null) !== on() ? "" : undefined)} onClick={() => choose(p.name, part)}>
            {i}
          </button>
        ))}
      </div>
    </div>
  );
};
