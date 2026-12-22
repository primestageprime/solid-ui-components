// BESPOKE (pending SUI): the blueprint box model, level 0. Raw boxes that
// tile the whole page with no gaps, no padding and no rounding. Each box
// says how it sizes on each axis and whether it scrolls, so a glance tells
// how the sections move and resize. Mirrors the SUI layout parts the page
// will use (PageShell, FillColumn/HalfFillColumn, RegionGrid).
import { type Component, type JSX, Show, createSignal, onCleanup, onMount } from "solid-js";
import { Dynamic, Portal } from "solid-js/web";
import { type RegionArrangement, arrangementAt } from "../../src/index";
import "./blueprint.css";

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
const PICKS_KEY = "bp-picks";
const INITIAL_PICKS: Readonly<Record<string, string>> = { horizon: "HorizonPicker", "horizon (phone)": "DropdownHorizonPicker", "time range (phone)": "ShortDateRange", "time range": "DateTimeRange", actions: "TopBarActions" };
/** Old pick -> its SUI successor, per section. */
const MOVED: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  actions: { [COMPOSED]: "TopBarActions" },
  chart: { FillCashflowScrubChart: "CashflowChartCard" },
  "horizon (phone)": { "Picker (pending: horizon dropdown)": "DropdownHorizonPicker" },
};
const readPicks = (): Readonly<Record<string, string>> => {
  try {
    // A section Adlai has named a component for starts filled with it.
    const stored = localStorage.getItem(PICKS_KEY);
    const saved = stored === null ? {} : (JSON.parse(stored) as Record<string, string>);
    // A pick whose part became (or was renamed to) a SUI component moves to it.
    const moved = Object.fromEntries(
      Object.entries(saved).map(([section, part]) => [section, MOVED[section]?.[part] ?? part]),
    );
    return { ...INITIAL_PICKS, ...moved };
  } catch {
    return {};
  }
};
const [picks, setPicks] = createSignal(readPicks());
const choose = (section: string, part: string | null): void => {
  const { [section]: _, ...rest } = picks();
  const next = part === null ? rest : { ...rest, [section]: part };
  setPicks(next);
  try {
    localStorage.setItem(PICKS_KEY, JSON.stringify(next));
  } catch {
    // Storage is best-effort in a sandboxed frame.
  }
};

/** The component a section's pick names, if it still exists. */
const pickedOf = (b: BoxSpec): { part: string; render: Component; sizing: Sizing } | null => {
  const part = picks()[b.name];
  if (part === undefined) return null;
  if (part === COMPOSED) return b.composed ? { part: `${b.name} (composed)`, render: b.composed.demo, sizing: b.composed.sizing } : null;
  const o = b.options?.find((x) => x.part === part);
  return o ? { part: o.part, render: o.demo, sizing: o.sizing } : null;
};

/** A section's candidates in order: its options, then its composition. */
const candidatesOf = (b: BoxSpec): readonly string[] => [
  ...(b.options ?? []).map((o) => o.part),
  ...(b.composed ? [COMPOSED] : []),
];

/** The strip in a box's top-right corner: the section's name (opens it),
 *  "0" for the bare blueprint, then one numbered button per candidate. */
/** The section that last took a click: it owns the arrow and digit keys. */
const [active, setActive] = createSignal<string | null>(null);

/** Blueprint marks on or off. Off shows the page as its components only:
 *  no lines, rules, letters, strips, hover cards or modals. Kept across reloads. */
const [marks, setMarks] = createSignal(localStorage.getItem("bp-marks") !== "off");
const showMarks = (on: boolean) => {
  setMarks(on);
  localStorage.setItem("bp-marks", on ? "on" : "off");
  document.documentElement.dataset.bpMarks = on ? "on" : "off";
};
showMarks(marks());

/** The viewport wrapper (Adlai 2026-12-22 10:24 PT): a bar above the page
 *  sets the page's width (so a phone size shows on a desktop) and holds the
 *  Blueprint switch, out of the page's way. Kept across reloads. */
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
const [chosen, setChosen] = createSignal<number | null>(readWidth());
const chooseWidth = (px: number | null) => {
  setChosen(px);
  localStorage.setItem("bp-width", px === null ? "" : String(px));
};
const [frameW, setFrameW] = createSignal(window.innerWidth);
/** The page's width: the chosen width, or the window's on Fit. */
export const pageWidth = frameW;

/** On a real phone the bar would cost the page its height: it shrinks to one
 *  small Blueprint switch in the bottom-left corner instead. */
const [winW, setWinW] = createSignal(window.innerWidth);
window.addEventListener("resize", () => setWinW(window.innerWidth));
const onPhone = () => winW() < 600;

export const BpViewport: Component<{ children: JSX.Element }> = (p) => {
  const ref = (el: HTMLDivElement) => {
    const ro = new ResizeObserver(([e]) => setFrameW(Math.round(e!.contentRect.width)));
    ro.observe(el);
    onCleanup(() => ro.disconnect());
  };
  return (
    <div class="bp-viewport">
      <Show when={onPhone()}>
        <button
          class="bp-marks-chip"
          aria-pressed={marks()}
          aria-label={marks() ? "Hide the blueprint" : "Show the blueprint"}
          onClick={() => showMarks(!marks())}
        >
          ◧
        </button>
      </Show>
      <div class="bp-viewbar" role="toolbar" aria-label="Prototype viewport" hidden={onPhone()}>
        <span class="bp-viewbar-label">Width</span>
        {WIDTHS.map((w) => (
          <button class="bp-viewbar-btn" aria-pressed={chosen() === w.px} onClick={() => chooseWidth(w.px)}>
            {w.label}
          </button>
        ))}
        <span class="bp-viewbar-now">{frameW()}px</span>
        <span class="bp-viewbar-gap" />
        <button
          class="bp-viewbar-btn"
          aria-pressed={marks()}
          title={marks() ? "Hide the blueprint and show the components only" : "Show the blueprint"}
          onClick={() => showMarks(!marks())}
        >
          Blueprint {marks() ? "on" : "off"}
        </button>
      </div>
      <div class="bp-stage">
        <div
          ref={ref}
          class="bp-frame"
          data-phone={frameW() < 600 ? "" : undefined}
          style={{ width: chosen() === null || onPhone() ? "100%" : `${chosen()}px` }}
        >
          {p.children}
        </div>
      </div>
    </div>
  );
};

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
  return (
    <div
      class="bp-strip"
      data-picked={current() !== undefined ? "" : undefined}
      onClick={(e) => e.stopPropagation()}
    >
      <button class="bp-strip-name" title={`Open ${p.spec.id} ${p.spec.name}`} onClick={p.onOpen}>
        ▸
      </button>
      {frames().map((part, i) => (
        <button
          title={part === null ? "Blueprint box" : label(part)}
          data-on={at() === i ? "" : undefined}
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

const Live: Component<{ render: Component; sizing: Sizing; place: Place }> = (p) => (
  <div class="bp-slot" style={{ "align-items": flexPos[p.place.x], "justify-content": flexPos[p.place.y] }}>
    <div class="bp-wrap" data-w={p.sizing.w} data-h={p.sizing.h} title={`${sizingWords(p.sizing)} · ${placeWords(p.place)}`}>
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
}

/** What SUI has for a section: a complete component, parts to compose one
 *  from (maybe plus an atomic to build), or nothing. */
export type Fit =
  | { readonly kind: "component"; readonly options: number }
  | { readonly kind: "compose"; readonly parts: number; readonly build: boolean }
  | { readonly kind: "build" };

export const fitOf = (b: BoxSpec): Fit | null =>
  b.options?.length
    ? { kind: "component", options: b.options.length }
    : b.parts?.length
      ? { kind: "compose", parts: b.parts.length, build: b.missing !== undefined }
      : b.features?.length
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
      <div class="bp-fit-tag" data-fit={f().kind} title={fitLong(f())}>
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
export const BpBox: Component<BoxSpec & { axis: "row" | "column" }> = (p) => {
  const w = () => (p.axis === "row" ? p.size : p.cross ?? fill);
  const h = () => (p.axis === "column" ? p.size : p.cross ?? fill);
  const [pop, setPop] = createSignal<{ x: number; y: number; w: number; h: number } | null>(null);
  const [px, setPx] = createSignal({ w: 320, h: 180 });
  const picked = () => pickedOf(p);
  const openModal = (e: MouseEvent) => {
    e.stopPropagation();
    const r = box.getBoundingClientRect();
    setPx({ w: r.width, h: r.height });
    setPop(null);
    setOpen(true);
  };
  const ratio = () => px().w / Math.max(1, px().h);
  let box!: HTMLDivElement;
  const [open, setOpen] = createSignal(false);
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
    const { w, h } = scaledTo(r.width, r.height, 360, 160, window.innerWidth * 0.9, window.innerHeight * 0.6);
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
      data-overflow={p.overflow ?? "fits"}
      style={flexOf(p.size)}
      data-shrink-wrap={p.size.kind === "shrinkWrap" ? "" : undefined}
      data-active={active() === p.name ? "" : undefined}
      onPointerDown={() => setActive(p.name)}
      onMouseEnter={(e) => {
        if (marks() && !pinned() && !picked()) enter(e);
      }}
      onMouseLeave={(e) => {
        if (e.shiftKey) setPinned(true);
        if (!pinned()) setPop(null);
      }}
      ref={box}
      data-picked={picked() ? "" : undefined}
      onClick={() => {
        if (picked() || !marks()) return;
        const r = box.getBoundingClientRect();
        setPx({ w: r.width, h: r.height });
        setPinned(false);
        setPop(null);
        setOpen(true);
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
            <div class="bp-filled" style={{ padding: `${space(p.inset?.y)} ${space(p.inset?.x)}`, "box-sizing": "border-box" }}>
              <Live render={k().render} sizing={k().sizing} place={placeOf(p)} />
            </div>
          </>
        )}
      </Show>
      <Show when={candidatesOf(p).length}>
        <PickStrip spec={p} onOpen={openModal} />
      </Show>
      <Show when={open()}>
        <Portal>
          <BpModal {...p} w={w()} h={h()} ratio={ratio()} px={px()} onClose={() => setOpen(false)} />
        </Portal>
      </Show>
      <Show when={pop()}>
        {(at) => (
          <Portal>
            <div
              class="bp-pop"
              data-pinned={pinned() ? "" : undefined}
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
  <div class={`bp-dim bp-dim-${p.axis}`}>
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
  <div class={p.class} data-overflow={p.overflow ?? "fits"}>
    <Dim axis="x" size={p.w} />
    <Dim axis="y" size={p.h} />
    <div class="bp-zoom-body" ref={p.bodyRef}>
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
}

const framesOf = (b: BoxSpec): readonly Frame[] => [
  { key: null, label: "Blueprint box", why: "The section as a layout box: its size rules and what it holds." },
  ...(b.options ?? []).map((o, i) => ({
    key: o.part,
    label: o.part,
    why: `${i === 0 ? "" : ""}${o.why}`,
    sizing: o.sizing,
    render: o.demo,
  })),
  ...(b.composed
    ? [
        {
          key: COMPOSED,
          label: `${b.name} (composed)`,
          why: `Built from ${(b.parts ?? []).length} SUI parts: ${(b.parts ?? []).map((x) => x.part).join(", ")}.`,
          sizing: b.composed.sizing,
          render: b.composed.demo,
        },
      ]
    : []),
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
  const k = () => Math.min(room().w / p.px.w, room().h / p.px.h) || 1;
  const face = () => {
    const fit = scaledTo(p.ratio, 1, 0, 0, room().w, room().h);
    return { w: Math.max(fit.w, Math.min(320, room().w)), h: Math.max(fit.h, Math.min(150, room().h)) };
  };
  const THUMB_H = 84;
  const thumbK = Math.min(THUMB_H / p.px.h, 320 / p.px.w);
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
      <div class="bp-modal bp-modal2" role="dialog" aria-label={p.name} onClick={(e) => e.stopPropagation()}>
        <div class="bp-mhead">
          <span class="bp-mid">{p.id}</span>
          <span class="bp-mtitle">{p.name}</span>
          <FitTag spec={p} long />
          <span class="bp-mspace" />
          <button
            class="bp-use"
            data-on={inUse() ? "" : undefined}
            onClick={() => {
              choose(p.name, staged().key);
              p.onClose();
            }}
          >
            {inUse() ? "✓ In use" : staged().key === null ? "Use the blueprint box" : `Use ${staged().label}`}
          </button>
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
            <Scaled frame={staged()} px={p.px} k={k()} place={placeOf(p)} />
          </Show>
        </div>
        <div class="bp-caption">
          <b>{staged().label}</b> {staged().why}
          <Show when={staged().sizing}>{(z) => <span class="bp-sizing"> · Sizing: {sizingWords(z())}</span>}</Show>
          <Show when={staged().key === COMPOSED && p.missing}>{(_) => <span class="bp-missing-inline"> · Missing in SUI: {p.missing}</span>}</Show>
          <span class="bp-live-size"> · page size {Math.round(p.px.w)} × {Math.round(p.px.h)}px{staged().render ? `, shown at ${Math.round(k() * 100)}%` : ""}</span>
        </div>
        <div class="bp-thumbs">
          {frames.map((f, i) => (
            <button class="bp-thumb" data-on={at() === i ? "" : undefined} title={f.label} onClick={() => setAt(i)}>
              <span class="bp-thumb-n">{i}</span>
              <Show
                when={f.render}
                fallback={
                  <div class="bp-thumb-face" style={{ width: `${Math.round(p.px.w * thumbK)}px`, height: `${Math.round(p.px.h * thumbK)}px` }}>
                    {p.name}
                  </div>
                }
              >
                <Scaled frame={f} px={p.px} k={thumbK} place={placeOf(p)} still />
              </Show>
              <span class="bp-thumb-label">{f.label}</span>
            </button>
          ))}
        </div>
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
  children: JSX.Element;
}> = (p) => (
  <div class="bp-split" data-axis={p.axis} style={p.size ? flexOf(p.size) : { flex: "1 1 0" }}>
    {p.label ? <div class="bp-split-label" data-corner={p.corner ?? "bottom"}>{p.label}</div> : null}
    {p.children}
  </div>
);

// G, H, I split the width evenly, one row at every width (Adlai 16:48 and
// 16:52 PT; mobile is not designed yet).
const EVEN = { cols: "repeat(3, minmax(0, 1fr))", rows: "minmax(0, 1fr)", areas: '"side main aside"' };
const TEMPLATES: Record<RegionArrangement, { cols: string; rows: string; areas: string }> = { wide: EVEN, medium: EVEN, narrow: EVEN };

/** RegionGrid's rules (same breakpoints and tracks), drawn as a blueprint. */
export const BpRegionGrid: Component<{
  size: Size;
  side: Omit<BoxSpec, "size">;
  main: Omit<BoxSpec, "size">;
  aside: Omit<BoxSpec, "size">;
}> = (p) => {
  const [arr, setArr] = createSignal<RegionArrangement>("wide");
  const ref = (el: HTMLDivElement) => {
    const ro = new ResizeObserver(([e]) => setArr(arrangementAt(e!.contentRect.width, 900, 1400)));
    ro.observe(el);
    onCleanup(() => ro.disconnect());
  };
  const t = () => TEMPLATES[arr()];
  const even = { side: grow(), main: grow(), aside: grow() };
  const widths: Record<RegionArrangement, Record<"side" | "main" | "aside", Size>> = { wide: even, medium: even, narrow: even };
  const tall = { side: fill, main: fill, aside: fill };
  const heights: Record<RegionArrangement, Record<"side" | "main" | "aside", Size>> = { wide: tall, medium: tall, narrow: tall };
  const cell = (k: "side" | "main" | "aside") => (
    <div class="bp-cell" style={{ "grid-area": k }}>
      <BpBox {...p[k]} axis="row" size={widths[arr()][k]} cross={heights[arr()][k]} />
    </div>
  );
  return (
    <div
      ref={ref}
      class="bp-grid"
      style={{ ...flexOf(p.size), "grid-template-columns": t().cols, "grid-template-rows": t().rows, "grid-template-areas": t().areas }}
    >
      <div class="bp-split-label">RegionGrid · {arr()}</div>
      {cell("side")}
      {cell("main")}
      {cell("aside")}
    </div>
  );
};
