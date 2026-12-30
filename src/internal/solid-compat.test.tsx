import { createStore, flush, merge } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  attrValue,
  classText,
  createSignal,
  mergeProps,
  splitProps,
  pathSetter,
} from "./solid-compat";

describe("mergeProps", () => {
  it("lets later sources win, except with undefined", () => {
    const merged = mergeProps({ a: 1, b: 2 }, { a: undefined, b: 3 });
    expect([merged.a, merged.b]).toEqual([1, 3]);
  });

  it("keeps every source's keys over a Solid props object", () => {
    const merged = mergeProps({ step: 10 }, merge({ name: "a" }, { value: 1 }));
    const [, rest] = splitProps(merged, ["value"]);
    expect(Object.keys(rest)).toEqual(["step", "name"]);
  });
});

describe("splitProps", () => {
  it("parts the listed keys from the rest", () => {
    const [local, rest] = splitProps({ a: 1, b: 2 }, ["a"]);
    expect([Object.keys(local), Object.keys(rest)]).toEqual([["a"], ["b"]]);
  });
});

describe("createSignal", () => {
  it("applies a write at once and keeps a function as a value", () => {
    const run = () => 1;
    const [get, set] = createSignal(run);
    expect(get()).toBe(run);
    const [n, setN] = createSignal(1);
    setN(2);
    expect(n()).toBe(2);
    flush();
    expect(typeof set).toBe("function");
  });
});

describe("attribute values", () => {
  it("writes booleans as 1.x did", () => {
    expect([attrValue(true), attrValue(false), attrValue("x")]).toEqual(["true", "false", "x"]);
  });

  it("reads any class shape as one string", () => {
    expect(classText(["a", { b: true, c: false }, undefined])).toBe("a b");
  });
});

describe("pathSetter", () => {
  it("takes 1.x's path writes, and a lone object as a merge", () => {
      const [store, setStore] = createStore<Record<string, { n: number }>>({ a: { n: 1 }, b: { n: 2 } });
      const write = pathSetter(setStore);
      write("a", "n", (n: number) => n + 1);
      expect(store.a.n).toBe(2);
      write({ a: { n: 7 }, c: { n: 3 } });
      expect([store.a.n, store.b.n, store.c.n]).toEqual([7, 2, 3]);
  });
});
