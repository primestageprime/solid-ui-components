// ============================================
// visual-qa-phone — a builder's page at a phone's width, in real Chrome.
//
// jsdom lays nothing out, so the unit tests cannot see a stack, a fixed bar or a
// page that slides. scripts/visual-qa.mjs calls `checkPhonePage` for a showcase
// that marks a page with `data-phone-page`. It gives the page the whole screen,
// measures it, and `judgePhonePage` says what is wrong.
// ============================================

export const PHONE = { width: 390, height: 844 };
/** The first width that keeps the wide layout. */
export const WIDE = { width: 600, height: 844 };

/** Runs in the page: its boxes with the scroller at the top (0) or the end (1). */
export function measurePhonePage(end) {
  const page = document.querySelector("[data-phone-page]");
  Object.assign(page.style, { position: "fixed", inset: "0", width: "auto", height: "auto", zIndex: "9999" });
  const main = page.querySelector("main");
  main.scrollTop = end * (main.scrollHeight - main.clientHeight);
  main.scrollLeft = 0;
  const box = (el) => {
    const { left, top, right, bottom } = el.getBoundingClientRect();
    return { left, top, right, bottom };
  };
  const find = (selector) => box(page.querySelector(selector));
  return {
    screen: { width: innerWidth, height: innerHeight },
    slide: main.scrollWidth - main.clientWidth,
    pane: find(".sui-pane-rail > :first-child"),
    rail: find(".sui-pane-rail > :last-child"),
    charts: [...page.querySelectorAll("[data-stacked-card]")].map(box),
    card: find("[role=tabpanel]"),
    bar: find("[role=tablist]"),
    openTab: find("[role=tab][aria-selected=true]"),
    toolbar: find("[data-chart-title-row][data-note-row]"),
    note: find("[data-row-note]"),
  };
}

const near = (a, b) => Math.abs(a - b) <= 1;

/** What is wrong with a phone page, from its measurements at the top and the end. Pure. */
export const judgePhonePage = ({ top, end }) => {
  const [upper, lower] = top.charts;
  return [
    top.slide > 0 && `the page slides sideways by ${top.slide}px`,
    top.rail.top < top.pane.bottom && "the rail is not under its pane",
    !near(top.pane.left, top.rail.left) || !near(top.pane.right, top.rail.right) ? "the pane and the rail differ in width" : false,
    (!near(upper.left, lower.left) || !near(upper.right, lower.right)) && "the two charts differ in width, so their time scales do too",
    Math.min(upper.bottom - upper.top, lower.bottom - lower.top) < 280 && "a chart is less than 280px high",
    [top, end].some((at) => !near(at.bar.bottom, at.screen.height)) && "the tab bar is not at the bottom of the screen",
    [top, end].some((at) => at.bar.left > 0.5 || at.bar.right < at.screen.width - 0.5) && "the tab bar does not cover the width of the screen",
    end.card.bottom > end.bar.top + 1.5 && "the last card ends behind the tab bar",
    (top.openTab.left < 0 || top.openTab.right > top.screen.width) && "the open tab is out of view",
    (top.note.top < top.toolbar.top - 0.5 || top.note.bottom > top.toolbar.bottom + 0.5) && "the note of the changes bar is cut",
  ].filter(Boolean);
};

/** What is wrong at 600px, where the wide layout must still stand. Pure. */
export const judgeWidePage = (at) => (at.rail.left < at.pane.right ? ["at 600px the rail is not beside its pane"] : []);

/** Checks the showcase that is open in `page`, and puts its size back. */
export async function checkPhonePage(page, settleMs) {
  if ((await page.locator("[data-phone-page]").count()) === 0) return [];
  const wide = page.viewportSize();
  await page.evaluate(measurePhonePage, 0); // it takes the whole screen before the screen gets narrow
  const at = async (size, end) => {
    await page.setViewportSize(size);
    await page.waitForTimeout(settleMs);
    return page.evaluate(measurePhonePage, end);
  };
  const top = await at(PHONE, 0);
  const end = await at(PHONE, 1);
  const faults = [...judgePhonePage({ top, end }), ...judgeWidePage(await at(WIDE, 0))];
  await page.setViewportSize(wide);
  return faults.map((text) => `phone page: ${text}`);
}
