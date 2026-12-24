// A draft part is never part of a release: nothing published may reach it.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "../..");
const src = join(root, "src");
const draft = join(src, "draft");

const filesUnder = (dir: string): readonly string[] =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? filesUnder(path) : [path];
	});

const importsDraft = (text: string) => /(?:from|import)\s*\(?\s*["'][^"']*\/draft(?:\/[^"']*)?["']/.test(text);

describe("draft parts stay out of releases", () => {
	it("no file outside src/draft imports from it", () => {
		const offenders = filesUnder(src)
			.filter((f) => !f.startsWith(`${draft}/`) && /\.(ts|tsx|js|mjs)$/.test(f))
			.filter((f) => importsDraft(readFileSync(f, "utf8")))
			.map((f) => relative(root, f));
		expect(offenders).toEqual([]);
	});
	it("package.json publishes no draft subpath", () => {
		const exports = Object.keys(JSON.parse(readFileSync(join(root, "package.json"), "utf8")).exports ?? {});
		expect(exports.filter((k) => k.includes("draft"))).toEqual([]);
	});
});
