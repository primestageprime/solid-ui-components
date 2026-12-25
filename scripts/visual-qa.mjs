#!/usr/bin/env node
// ============================================
// visual-qa — selecting something must never change its size.
//
//   npm run visual-qa                              # every showcase, in CHECKED_THEMES
//   npm run visual-qa -- --theme default,m3-dark   # these themes
//   npm run visual-qa -- --theme all               # every theme in the manifest
//   npm run visual-qa -- --only nav-tabs,toggle    # these showcases
//   npm run visual-qa -- --shard 2/7               # one part of the work (CI)
//   npm run visual-qa -- --workers 3               # pages open at once
//   npm run visual-qa -- --json <file>             # every fault, as data
//
// It builds the gallery, opens each showcase in the installed Chrome (no browser
// download), clicks its selectable items (tabs, radios, options, switches, and
// anything pressed, checked, selected or current), waits 250 ms, and fails when
// the item or a sibling changed size or moved. An error thrown in the page fails
// it too. It also looks at the delete buttons of rows: muted at rest, never
// hidden, and in full under the pointer, with the keyboard, and on touch. A showcase with a fault runs again in a new page, and only a fault that
// both runs show is reported.
//
// A showcase that marks a page with `data-phone-page` is also measured at 390px
// and 600px (visual-qa-phone.mjs).
//
// A long group gets a spread of 12 clicks and a showcase 60; the last lines say
// how many items that left out. NOT covered: an item inside a closed menu or
// dialog, and a selected state with no ARIA attribute or native input.
//
// Known faults are in scripts/visual-qa-exceptions.json, each with its reason.
// The rules are in visual-qa-rules.mjs, and the page's part in visual-qa-page.mjs.
// ============================================
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { build, preview } from "vite";
import { MAX_DELETE_MARKS, changeText, chosen, exceptionFor, judgeClick, judgeDeleteMark, pickItems, shardOf, spread, themesFor } from "./visual-qa-rules.mjs";
import { installProbe } from "./visual-qa-page.mjs";
import { checkPhonePage } from "./visual-qa-phone.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SETTLE_MS = 250;
const HOVER_MS = 60;

const argv = process.argv.slice(2);
const flag = (name) => {
  const i = argv.indexOf(name);
  return i === -1 ? null : (argv[i + 1] ?? "");
};

async function serveGallery(outDir) {
  await build({ root: join(root, "dev"), configFile: join(root, "vite.config.ts"), mode: "development", logLevel: "error", build: { outDir, emptyOutDir: true } });
  const server = await preview({ configFile: false, root: outDir, logLevel: "error", build: { outDir: "." }, preview: { port: 0, host: "127.0.0.1" } });
  return { url: server.resolvedUrls.local[0], close: () => server.httpServer.close() };
}

const probe = (page, method, arg) => page.evaluate(([m, a]) => window.__visualQa[m](a), [method, arg]);

async function clickItem(page, item) {
  const aim = await probe(page, "aim", item.path);
  if (!aim) return null;
  await page.mouse.move(aim.x, aim.y);
  await page.waitForTimeout(HOVER_MS); // so the hover style is in both measurements
  if (!(await probe(page, "watch", item.path))) return null;
  const before = await probe(page, "measure");
  if (aim.covered) await probe(page, "clickDirectly", item.path);
  else await page.mouse.click(aim.x, aim.y);
  await page.waitForTimeout(SETTLE_MS);
  const after = await probe(page, "measure");
  return before && { changes: judgeClick({ before, after }), selected: after !== null && before.state !== after.state };
}

/** How strong one row's delete button looks in each state the rule names. */
async function deleteMarkStrengths(page, cdp, mark) {
  const look = async () => {
    await page.waitForTimeout(SETTLE_MS);
    return probe(page, "strength", mark.path);
  };
  const touch = (on) => cdp.send("Emulation.setTouchEmulationEnabled", { enabled: on }); // makes (hover: none) match
  await page.mouse.move(0, 0);
  const rest = await look();
  await probe(page, "focus", mark.path);
  const keyboard = await look();
  await probe(page, "focus", null);
  await touch(true);
  const onTouch = await look();
  await touch(false);
  await page.locator(mark.row).hover({ timeout: 2000 });
  const hover = await look();
  await page.mouse.move(0, 0);
  return { rest, hover, keyboard, touch: onTouch };
}

/** Before any click: a click can delete the row, or tell the browser that a mouse is in use. */
async function checkDeleteMarks(page, fault) {
  const marks = spread(await probe(page, "deleteMarks"), MAX_DELETE_MARKS);
  if (marks.length === 0) return;
  const cdp = await page.context().newCDPSession(page);
  for (const mark of marks) {
    for (const wrong of judgeDeleteMark(await deleteMarkStrengths(page, cdp, mark))) fault(`delete button ${mark.name}: ${wrong}`);
  }
}

let visit = 0;
/** Opens one showcase in one theme and returns { faults, clicked, selected, found }. */
async function checkShowcase(context, url, { theme, showcase }) {
  const page = await context.newPage();
  const faults = [];
  const fault = (text, detail = "") => faults.push({ theme, showcase, text, detail });
  page.on("pageerror", (err) => fault(`page error: ${err.message.split("\n")[0]}`));
  const count = { clicked: 0, selected: 0, found: 0 };
  try {
    // A new query each time: a new hash alone does not reload the page.
    await page.goto(`${url}?${visit++}#/${showcase}`);
    await page.waitForFunction(() => window.__SUI_GALLERY__ && document.querySelector(".showcase__content")?.childElementCount > 0);
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    await page.waitForTimeout(SETTLE_MS);
    await checkDeleteMarks(page, fault);
    const items = await probe(page, "list");
    count.found = items.length;
    for (const item of pickItems(items)) {
      const result = await clickItem(page, item);
      if (!result) continue;
      count.clicked += 1;
      if (result.selected) count.selected += 1;
      if (result.changes.length > 0) {
        fault(
          `selecting ${item.name}`,
          result.changes.slice(0, 3).map((c) => `${c.name}: ${changeText(c.by)}`).join("; ") +
            (result.changes.length > 3 ? `; and ${result.changes.length - 3} more` : ""),
        );
      }
    }
    for (const wrong of await checkPhonePage(page, SETTLE_MS)) fault(wrong);
  } catch (err) {
    fault(`could not check: ${err.message.split("\n")[0]}`);
  } finally {
    await page.close();
  }
  return { ...count, faults };
}

async function checkTwice(context, url, job) {
  const first = await checkShowcase(context, url, job);
  if (first.faults.length === 0) return first;
  const again = new Set((await checkShowcase(context, url, job)).faults.map((f) => f.text));
  return { ...first, faults: first.faults.filter((f) => again.has(f.text)) };
}

async function runJobs(browser, url, jobs, workers) {
  const queue = [...jobs];
  const results = [];
  const work = async () => {
    const contexts = new Map(); // one per theme: the theme lives in localStorage
    for (let job = queue.shift(); job; job = queue.shift()) {
      if (!contexts.has(job.theme)) {
        const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, reducedMotion: "reduce" });
        await context.addInitScript((theme) => localStorage.setItem("sui-theme", theme), job.theme);
        await context.addInitScript(installProbe);
        contexts.set(job.theme, context);
      }
      results.push({ ...job, ...(await checkTwice(contexts.get(job.theme), url, job)) });
      if (results.length % 200 === 0) console.log(`  ${results.length} of ${jobs.length} done`);
    }
  };
  await Promise.all(Array.from({ length: workers }, work));
  return results;
}

async function galleryIndex(browser, url) {
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForFunction(() => window.__SUI_GALLERY__);
  const index = await page.evaluate(() => window.__SUI_GALLERY__);
  await page.close();
  return index;
}

const sum = (rows, key) => rows.reduce((n, r) => n + r[key], 0);

function report(results, themes, partial) {
  const exceptions = JSON.parse(readFileSync(join(root, "scripts", "visual-qa-exceptions.json"), "utf8")).exceptions;
  const faults = results.flatMap((r) => r.faults).map((f) => ({ ...f, exception: exceptionFor(f, exceptions) }));
  const open = faults.filter((f) => !f.exception);
  for (const [showcase, list] of Map.groupBy(open, (f) => f.showcase)) {
    console.log(`\n✗ ${showcase}`);
    for (const [text, same] of Map.groupBy(list, (f) => f.text)) {
      console.log(`    ${text}  [${[...new Set(same.map((f) => f.theme))].join(", ")}]`);
      if (same[0].detail) console.log(`      ${same[0].detail}`);
    }
  }
  console.log("\n── visual QA ──────────────────────────");
  for (const theme of themes) {
    const rows = results.filter((r) => r.theme === theme);
    const bad = open.filter((f) => f.theme === theme).length;
    const known = faults.filter((f) => f.theme === theme && f.exception).length;
    console.log(`  ${bad === 0 ? "✓" : "✗"} ${theme.padEnd(12)} ${rows.length} showcases, ${sum(rows, "clicked")} clicks (${sum(rows, "selected")} changed a selection), ${bad} faults, ${known} known`);
  }
  const left = sum(results, "found") - sum(results, "clicked");
  if (left > 0) console.log(`  ${left} of ${sum(results, "found")} items were not clicked: the rest of a long group, or gone after an earlier click`);
  const unused = exceptions.filter((e) => !faults.some((f) => f.exception === e));
  if (!partial) for (const e of unused) console.log(`  ⚠ this exception matches nothing now, so remove it: ${e.showcase} — ${e.match}`);
  return { faults, open };
}

const outDir = mkdtempSync(join(tmpdir(), "sui-visual-qa-"));
const started = Date.now();
let status = 1;
let server;
let browser;
try {
  server = await serveGallery(outDir);
  browser = await chromium.launch({ channel: "chrome" });
  const index = await galleryIndex(browser, server.url);
  const themes = themesFor(index.themes, flag("--theme"));
  const showcases = chosen(index.showcases, flag("--only"), "--only");
  const jobs = shardOf(themes.flatMap((theme) => showcases.map((showcase) => ({ theme, showcase }))), flag("--shard"));
  const workers = Number(flag("--workers") ?? Math.max(2, availableParallelism() - 2));
  console.log(`visual QA: ${jobs.length} pages (${showcases.length} showcases, ${themes.length} themes), ${workers} at a time`);
  const results = await runJobs(browser, server.url, jobs, workers);
  const partial = Boolean(flag("--theme") || flag("--only") || flag("--shard"));
  const { faults, open } = report(results, themes, partial);
  if (flag("--json")) writeFileSync(flag("--json"), `${JSON.stringify(faults, null, 2)}\n`);
  console.log(`  ${((Date.now() - started) / 1000).toFixed(0)}s`);
  console.log(open.length === 0 ? "\n✓ visual QA passed" : `\n✗ visual QA FAILED: ${open.length} fault(s)`);
  status = open.length === 0 ? 0 : 1;
} catch (err) {
  console.error(`✗ visual QA could not run: ${err.message}`);
} finally {
  await browser?.close();
  server?.close();
  rmSync(outDir, { recursive: true, force: true });
}
process.exit(status);
