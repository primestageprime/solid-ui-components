// ============================================
// visual-qa-page — the part of scripts/visual-qa.mjs that runs in the page.
//
// `installProbe` is sent to the browser as text, so it must not use anything
// from outside its own body.
// ============================================

export function installProbe() {
  const ROOT = ".showcase__content";
  const SELECTABLE = [
    "[role=tab]", "[role=radio]", "[role=option]", "[role=switch]", "[role=checkbox]",
    "[role=menuitemradio]", "[role=menuitemcheckbox]",
    "[aria-pressed]", "[aria-checked]", "[aria-selected]", "[aria-current]",
    "input[type=radio]", "input[type=checkbox]",
  ].join(",");
  const GROUP = "[role=tablist],[role=radiogroup],[role=listbox],[role=grid],[role=group],[role=toolbar],[role=menu],table,fieldset";
  const MAX_BOXES = 80;

  const root = () => document.querySelector(ROOT);
  const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  const enabled = (el) => !el.disabled && el.getAttribute("aria-disabled") !== "true" && !el.closest("[inert]");
  /** What the reader sees as the item: a native input's label, else the element. */
  const face = (el) => (el instanceof HTMLInputElement ? (el.closest("label") ?? el) : el);
  const groupOf = (el) => face(el).parentElement?.closest(GROUP) ?? face(el).parentElement ?? root();

  /** A structural path, so an item is found again after a re-render. */
  const pathOf = (el) => {
    const steps = [];
    for (let e = el; e && e !== root(); e = e.parentElement) {
      steps.unshift(`:nth-child(${[...e.parentElement.children].indexOf(e) + 1})`);
    }
    return `${ROOT} > ${steps.join(" > ")}`;
  };
  const nameOf = (el) => {
    const cls = (el.getAttribute("class") ?? "").trim().split(/\s+/)[0];
    const text = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${el.tagName.toLowerCase()}${cls ? `.${cls}` : ""}${text ? ` "${text}"` : ""}`;
  };
  const stateOf = (el) =>
    ["aria-pressed", "aria-checked", "aria-selected", "aria-current"].map((a) => el.getAttribute(a) ?? "").join("|") +
    (el instanceof HTMLInputElement ? `|${el.checked}` : "");
  const isSelected = (el) => /true|page|step|date|location|mixed/.test(stateOf(el));

  const selectables = (within) => [...within.querySelectorAll(SELECTABLE)].filter((el) => visible(face(el)));

  const FOCUSABLE = "button, a[href], input, [tabindex]";
  const ROW = ".sui-delete-row, .hud-table__body > .hud-table__row";
  /** How strong it looks beside the rest of its row (0 to 1). A row dimmed as a whole dims both, so that isn't counted. */
  const strengthInRow = (el) => {
    const row = el.closest(ROW);
    let strength = 1;
    for (let e = el; e && e !== row; e = e.parentElement) strength *= Number(getComputedStyle(e).opacity);
    return visible(el) ? strength : 0;
  };

  window.__visualQa = {
    /** The delete buttons that belong to a row (src/internal/style/rowDelete.css). */
    deleteMarks: () =>
      [...root().querySelectorAll(".sui-delete-mark")]
        .filter((el) => enabled(el) && el.closest(ROW))
        .map((el) => ({ path: pathOf(el), row: pathOf(el.closest(ROW)), name: nameOf(el) })),
    strength: (path) => {
      const el = document.querySelector(path);
      return el?.closest(ROW) ? strengthInRow(el) : null;
    },
    /** Puts the keyboard on a delete button, or takes it away with null. A table marks the cell
     *  around its buttons, so there it goes on the first button inside. */
    focus: (path) => {
      const el = path && document.querySelector(path);
      if (el) (el.matches(FOCUSABLE) ? el : el.querySelector(FOCUSABLE))?.focus();
      else document.activeElement?.blur();
    },
    // A `data-phone-page` is there to be measured, not clicked: its tabs have their own
    // showcase. NOT covered by the click rule: an open tab under a card rises 1px.
    list: () =>
      selectables(root())
        .filter((el) => enabled(el) && !el.closest("[data-phone-page]"))
        .map((el) => ({ path: pathOf(el), group: pathOf(groupOf(el)), name: nameOf(face(el)), selected: isSelected(el) })),

    /** Brings the item into view. Returns the point to click, or null when it is gone. */
    aim: (path) => {
      const el = document.querySelector(path);
      if (!el || !visible(face(el)) || !enabled(el)) return null;
      const target = face(el);
      target.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const r = target.getBoundingClientRect();
      const point = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      const hit = document.elementFromPoint(point.x, point.y);
      return { ...point, covered: !(hit && (target.contains(hit) || hit.contains(target))) };
    },
    /** For an item with something over its centre. */
    clickDirectly: (path) => document.querySelector(path)?.click(),

    /** Remembers which elements to watch: the item, its siblings, and its group. False when a hover removed the item. */
    watch: (path) => {
      const el = document.querySelector(path);
      if (!el || !visible(face(el))) return false;
      const item = face(el);
      const group = groupOf(el);
      const mates = selectables(group);
      const near = mates.length > MAX_BOXES ? mates.slice(Math.max(0, mates.indexOf(el) - MAX_BOXES / 2)).slice(0, MAX_BOXES) : mates;
      const watched = [...new Set([item, ...item.parentElement.children, ...near.map(face)])].slice(0, MAX_BOXES * 2);
      window.__visualQa.watching = { el, group, items: new Set(mates.map(face)), paths: watched.map(pathOf), watched, elPath: path, groupPath: pathOf(group) };
      return true;
    },
    /** The watched boxes now, from the group's corner. A box that is gone is null. */
    measure: () => {
      const w = window.__visualQa.watching;
      const again = (el, path) => (el.isConnected ? el : document.querySelector(path));
      const group = again(w.group, w.groupPath);
      const el = again(w.el, w.elPath);
      if (!group || !el) return null;
      const origin = group.getBoundingClientRect();
      return {
        state: selectables(group).map(stateOf).join(";"),
        expanded: el.getAttribute("aria-expanded"),
        boxes: w.watched.map((e, i) => {
          const now = again(e, w.paths[i]);
          // After a re-render, another item can be in this one's place.
          if (!now || !visible(now) || (now !== e && nameOf(now) !== nameOf(e))) return null;
          const r = now.getBoundingClientRect();
          return { name: nameOf(now), item: w.items.has(e), x: r.x - origin.x + group.scrollLeft, y: r.y - origin.y + group.scrollTop, width: r.width, height: r.height };
        }),
      };
    },
  };

  // A link in a showcase must not leave the page. Solid's handlers run first.
  window.addEventListener("click", (e) => {
    if (e.target instanceof Element && e.target.closest("a[href]")) e.preventDefault();
  });
}
