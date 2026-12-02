// @vitest-environment node
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { compareFile, improvements, lowered, measure } from "../bin/sui-check-styling.mjs";

const BIN = resolve(__dirname, "../bin/sui-check-styling.mjs");

describe("measure", () => {
  it("counts inline style props in tsx only", () => {
    const jsx = `<div style={{ gap: 4 }} /><span style={s()} />`;
    expect(measure("src/a.tsx", jsx)).toEqual({ style: 2 });
    expect(measure("src/a.ts", jsx)).toEqual({});
  });

  it("counts hex and functional colours", () => {
    expect(measure("src/a.ts", `const c = ["#fff", "#1a1a1a", "#11223344", "rgba(0,0,0,.5)", "hsl(1 2% 3%)"];`)).toEqual({ colour: 5 });
  });

  it("does not count element ids or theme variables as colours", () => {
    expect(measure("src/a.ts", `el.querySelector("#app"); const v = "var(--sui-accent)";`)).toEqual({});
  });

  it("counts css declarations and skips comments", () => {
    const css = `/* color: red; */\n.a { color: var(--x); gap: 4px; }\n.b { background: #000; }`;
    expect(measure("src/a.css", css)).toEqual({ cssDecl: 3, colour: 1 });
  });
});

describe("compareFile", () => {
  it("fails a new css file", () => {
    expect(compareFile("src/new.css", {}, undefined)).toHaveLength(1);
  });

  it("fails a count that goes up and passes one that stays or drops", () => {
    expect(compareFile("src/a.tsx", { style: 3 }, { style: 2 })).toEqual(["src/a.tsx: style went from 2 to 3."]);
    expect(compareFile("src/a.tsx", { style: 2 }, { style: 2 })).toEqual([]);
    expect(compareFile("src/a.tsx", { style: 1 }, { style: 2 })).toEqual([]);
  });

  it("fails styling in a file that had none", () => {
    expect(compareFile("src/b.tsx", { colour: 1 }, undefined)).toHaveLength(1);
  });
});

describe("baseline ratchet", () => {
  const baseline = { "src/a.tsx": { style: 2, colour: 1 }, "src/b.css": { cssDecl: 4 } };

  it("reports files that improved", () => {
    expect(improvements({ "src/a.tsx": { style: 1, colour: 1 }, "src/b.css": { cssDecl: 4 } }, baseline)).toEqual(["src/a.tsx"]);
  });

  it("lowers counts, never raises them, and drops cleared files", () => {
    const measured = { "src/a.tsx": { style: 5 }, "src/b.css": { cssDecl: 2 } };
    expect(lowered(measured, baseline)).toEqual({ "src/a.tsx": { style: 2 }, "src/b.css": { cssDecl: 2 } });
    expect(lowered({}, baseline)).toEqual({});
  });
});

describe("sui-check-styling CLI in an app root", () => {
  let app: string;
  const run = (args: string[], opts: { input?: string; env?: Record<string, string> } = {}) =>
    spawnSync(process.execPath, [BIN, ...args], {
      cwd: app,
      input: opts.input,
      encoding: "utf8",
      env: { ...process.env, CLAUDE_PROJECT_DIR: "", ...opts.env },
    });

  beforeEach(() => {
    app = mkdtempSync(join(tmpdir(), "sui-styling-"));
    mkdirSync(join(app, "src"));
    writeFileSync(join(app, "src/a.tsx"), `export const A = () => <b style={{ gap: 1 }} />;\n`);
    writeFileSync(join(app, "src/app.css"), `.a { color: red; }\n`);
  });
  afterEach(() => rmSync(app, { recursive: true, force: true }));

  it("fails with a hint when the app has no baseline", () => {
    const r = run([]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("--init");
  });

  it("writes a baseline in the app root, not in the package", () => {
    expect(run(["--init"]).status).toBe(0);
    expect(existsSync(join(app, "styling-baseline.json"))).toBe(true);
    expect(run([]).status).toBe(0);
  });

  it("fails CI mode when a count goes up", () => {
    run(["--init"]);
    appendFileSync(join(app, "src/a.tsx"), `export const B = () => <i style={{ color: "#abcdef" }} />;\n`);
    const r = run([]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("src/a.tsx: style went from 1 to 2.");
  });

  it("hook mode exits 2 on a bad edit and reads the root from CLAUDE_PROJECT_DIR", () => {
    run(["--init"]);
    writeFileSync(join(app, "src/new.css"), `.b { gap: 1px; }\n`);
    const input = JSON.stringify({ tool_input: { file_path: join(app, "src/new.css") } });
    const r = spawnSync(process.execPath, [BIN, "--hook"], {
      cwd: tmpdir(),
      input,
      encoding: "utf8",
      env: { ...process.env, CLAUDE_PROJECT_DIR: app },
    });
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("new CSS file");
  });

  it("hook mode passes edits outside src/ and apps with no baseline", () => {
    const input = JSON.stringify({ tool_input: { file_path: join(app, "src/a.tsx") } });
    expect(run(["--hook"], { input, env: { CLAUDE_PROJECT_DIR: app } }).status).toBe(0);
  });
});
