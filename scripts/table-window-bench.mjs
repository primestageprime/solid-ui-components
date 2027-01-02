// Measure a long table in Chrome and print JSON: frame times while it scrolls,
// update and sort times, and whether focus, selection and widths survive.
//
//   node scripts/table-window-bench.mjs [--rows 10000] [--src <dir holding src/>]
//        [--modes box,fill,page,phone] [--headed] [--uncapped]
// Headless Chrome throttles its frames, so read fps from a --headed run.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { build, preview } from "vite";
import solid from "vite-plugin-solid";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const flag = (name, fallback) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? fallback : process.argv[at + 1];
};
const rows = Number(flag("--rows", "10000"));
const src = resolve(flag("--src", root), "src");
const round = (x) => Math.round(x * 10) / 10;
const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];

/** Runs in the page: scroll one step a frame and read each frame. */
const scroll = async ({ mode, step, frames }) => {
  const box = mode === "page" ? document.scrollingElement : document.querySelector(".hud-table__scroll");
  const long = [];
  const watch = new PerformanceObserver((l) => long.push(...l.getEntries()));
  watch.observe({ type: "longtask" });
  const gaps = [];
  const widths = new Set();
  let blank = 0;
  let drawn = 0;
  let last = await new Promise(requestAnimationFrame);
  for (let i = 0; i < frames; i++) {
    box.scrollTop += step;
    const now = await new Promise(requestAnimationFrame);
    gaps.push(now - last);
    last = now;
    const view = mode === "page" ? { top: 0, bottom: innerHeight, left: 0 } : box.getBoundingClientRect();
    for (const y of [view.top + 60, (view.top + view.bottom) / 2, view.bottom - 10]) {
      const hit = document.elementFromPoint(view.left + 40, y);
      if (!hit?.closest("tr.hud-table__row")) blank++;
    }
    drawn = Math.max(drawn, document.querySelectorAll("tbody tr.hud-table__row").length);
    widths.add([...document.querySelectorAll("th")].map((th) => Math.round(th.offsetWidth)).join());
  }
  watch.disconnect();
  return { gaps, longTasks: long.length, blank, drawn, widthChanges: widths.size - 1 };
};

// "phone" is the page-scrolled table held upright, where each row is a card.
const measure = async (browser, url, name) => {
  const mode = name === "phone" ? "page" : name;
  const viewport = name === "phone" ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  const page = await browser.newPage({ viewport });
  await page.goto(`${url}?mode=${mode}&n=${rows}`);
  await page.waitForFunction(() => window.__mountMs, null, { timeout: 120_000 });
  const mountMs = round(await page.evaluate(() => window.__mountMs));
  const domRows = await page.locator("tbody tr.hud-table__row").count();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  const cost = async () => {
    const { metrics } = await cdp.send("Performance.getMetrics");
    const of = (name) => metrics.find((m) => m.name === name).value * 1000;
    return of("ScriptDuration") + of("LayoutDuration") + of("RecalcStyleDuration");
  };
  const frames = 240;
  const runs = {};
  for (const [name, step] of [["wheel", 60], ["fling", 900]]) {
    const before = await cost();
    const r = await page.evaluate(scroll, { mode, step, frames });
    const gaps = r.gaps.sort((a, b) => a - b);
    runs[name] = {
      fps: round(1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)),
      frameP95Ms: round(pct(gaps, 0.95)),
      appMsPerFrame: round(((await cost()) - before) / frames),
      longTasks: r.longTasks,
      blankHits: r.blank,
      maxDrawnRows: r.drawn,
      headerWidthChanges: r.widthChanges,
    };
  }
  // Update one drawn row, then sort, each timed to the frame after.
  const timed = (fn, arg) =>
    page.evaluate(
      async ([source, arg]) => {
        const start = performance.now();
        new Function("arg", source)(arg);
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
        return performance.now() - start;
      },
      [fn, arg],
    );
  await page.evaluate((m) => {
    (m === "page" ? document.scrollingElement : document.querySelector(".hud-table__scroll")).scrollTop = 0;
  }, mode);
  await page.waitForTimeout(100);
  const updateOneRowMs = round(await timed("window.__updateOne(arg)", 2));
  const sortMs = round(await timed("document.querySelector('th.hud-table__header-cell--sortable').click()"));
  await page.locator("th.hud-table__header-cell--sortable").click();
  await page.locator("th.hud-table__header-cell--sortable").click();

  // Keyboard and selection: focus a row, scroll far away, Tab on.
  await page.locator("tbody tr.hud-table__row").nth(3).locator("td").first().click();
  await page.locator("tbody tr.hud-table__row").nth(3).locator("button").focus();
  const focusedId = () => page.evaluate(() => document.activeElement?.closest("tr")?.cells[0].textContent ?? null);
  const start = await focusedId();
  await page.evaluate((m) => {
    (m === "page" ? document.scrollingElement : document.querySelector(".hud-table__scroll")).scrollTop = 100_000;
  }, mode);
  await page.waitForTimeout(150);
  const heldFocus = (await focusedId()) === start;
  await page.keyboard.press("Tab");
  await page.waitForTimeout(100);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(150);
  const afterTwoTabs = await focusedId();
  await page.evaluate((m) => {
    (m === "page" ? document.scrollingElement : document.querySelector(".hud-table__scroll")).scrollTop = 0;
  }, mode);
  await page.waitForTimeout(150);
  const stillSelected = await page.evaluate(
    (id) => [...document.querySelectorAll("tbody tr[aria-selected=true]")].some((tr) => tr.cells[0].textContent === id),
    start,
  );
  const ariaRowCount = await page.locator("table").getAttribute("aria-rowcount");
  await page.close();
  return {
    mountMs,
    domRows,
    ...runs,
    updateOneRowMs,
    sortMs,
    focus: { row: start, heldAcrossScroll: heldFocus, afterTwoTabs },
    stillSelected,
    ariaRowCount,
  };
};

const outDir = mkdtempSync(join(tmpdir(), "sui-table-bench-"));
let server;
let browser;
try {
  await build({
    root: join(root, "scripts/table-window-bench"),
    configFile: false,
    logLevel: "error",
    plugins: [solid()],
    resolve: { alias: { "sui-src": src } },
    build: { outDir, emptyOutDir: true },
  });
  server = await preview({ configFile: false, root: outDir, logLevel: "error", build: { outDir: "." }, preview: { port: 0, host: "127.0.0.1" } });
  // --uncapped lifts the display's refresh rate, to show the headroom above it.
  browser = await chromium.launch({
    channel: "chrome",
    headless: !process.argv.includes("--headed"),
    args: [
      // A window behind others is throttled to a few frames a second.
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--disable-background-timer-throttling",
      ...(process.argv.includes("--uncapped") ? ["--disable-frame-rate-limit", "--disable-gpu-vsync"] : []),
    ],
  });
  const url = server.resolvedUrls.local[0];
  const out = { rows };
  for (const mode of (flag("--modes", "box,fill,page,phone")).split(","))
    out[mode] = await measure(browser, url, mode);
  console.log(JSON.stringify(out, null, 2));
} finally {
  await browser?.close();
  server?.httpServer.close();
  rmSync(outDir, { recursive: true, force: true });
}
