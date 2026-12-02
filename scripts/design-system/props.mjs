// The bundle's components and their props, read from the TypeScript source,
// for bundle.js's export list and components/index.d.ts. The design agent reads that file (as `<Name>Props`)
// to learn each component's props. Solid's JSX.Element becomes React's
// ReactNode, because the bundle takes React children and React elements.
import ts from "typescript";
import { join } from "node:path";

const toReact = (text) =>
  text
    .replace(/\bJSX\.Element\b/g, "ReactNode")
    .replace(/\bJSXElement\b/g, "ReactNode")
    .replace(/import\("[^"]+"\)\./g, "");

// Props SUI declares itself. Inherited DOM attributes come from node_modules
// (solid-js's JSX types) and would bury the real props.
// A few inherited props a design needs anyway.
const KEEP = new Set(["children", "onClick", "disabled", "class", "style", "title", "id"]);

const ownProp = (p) =>
  KEEP.has(p.getName()) ||
  (p.getDeclarations() ?? []).some(
    (d) => !d.getSourceFile().fileName.includes("/node_modules/"),
  );

const FLAGS = ts.TypeFormatFlags.NoTruncation;

// Expand a union alias (`CheckboxSize`) into its members, so the reader
// sees the allowed values. `undefined` is dropped: `?` already says it.
const declaredInSrc = (sym) =>
  (sym?.getDeclarations() ?? []).some(
    (d) => !d.getSourceFile().fileName.includes("/node_modules/"),
  );

const print = (checker, type, depth = 0) => {
  if (["Element", "JSXElement"].includes(type.aliasSymbol?.getName()))
    return "ReactNode";
  if (type.flags & ts.TypeFlags.Boolean) return "boolean";
  if (checker.isArrayType(type))
    return `${wrap(print(checker, checker.getTypeArguments(type)[0], depth))}[]`;
  // An object type SUI declares (SegmentOption) is spelled out one level
  // deep, so the reader needs no other file.
  const sym = type.aliasSymbol ?? type.getSymbol();
  if (
    depth < 1 &&
    type.flags & ts.TypeFlags.Object &&
    type.getCallSignatures().length === 0 &&
    declaredInSrc(sym)
  )
    return `{ ${type
      .getProperties()
      .map((p) => `${p.getName()}${p.flags & ts.SymbolFlags.Optional ? "?" : ""}: ${print(checker, checker.getTypeOfSymbol(p), depth + 1)}`)
      .join("; ")} }`;
  const parts = type.isUnion() ? type.types : [type];
  const text = parts
    .filter((t) => !(t.flags & ts.TypeFlags.Undefined))
    .map((t) =>
      t.aliasSymbol && t.isUnion()
        ? print(checker, t, depth)
        : checker.typeToString(t, undefined, FLAGS | (t.aliasSymbol ? ts.TypeFormatFlags.InTypeAlias : 0)),
    );
  const uniq = [...new Set(text)];
  // JSX.Element with `undefined` removed loses its alias name.
  if (uniq.includes("ArrayElement")) return "ReactNode";
  // A union TypeScript split into `false | true` reads better as boolean.
  const joined = uniq.includes("false") && uniq.includes("true")
    ? ["boolean", ...uniq.filter((t) => t !== "false" && t !== "true")]
    : uniq;
  return joined.join(" | ");
};

// A public component: a PascalCase export called with at most one props
// object that returns a JSX element. Hooks, factories and utilities fail it.
const isComponent = (checker, name, type) => {
  if (!/^[A-Z]/.test(name)) return false;
  const sig = type.getCallSignatures()[0];
  return (
    sig !== undefined &&
    sig.getParameters().length <= 1 &&
    /Element/.test(checker.typeToString(sig.getReturnType()))
  );
};

/**
 * Every public component of src/index.ts with its props:
 * { name: [{ name, type, optional }] }, in export order.
 */
export const readComponents = (root) => {
  const entry = join(root, "src/index.ts");
  const program = ts.createProgram([entry], {
    jsx: ts.JsxEmit.Preserve,
    jsxImportSource: "solid-js",
    strict: true,
    skipLibCheck: true,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  });
  const checker = program.getTypeChecker();
  const exports = checker.getExportsOfModule(
    checker.getSymbolAtLocation(program.getSourceFile(entry)),
  );
  return Object.fromEntries(
    exports
      .map((sym) => [
        sym.getName(),
        checker.getTypeOfSymbol(
          sym.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(sym) : sym,
        ),
      ])
      .filter(([name, type]) => isComponent(checker, name, type))
      .map(([name, type]) => {
        const param = type.getCallSignatures()[0].getParameters()[0];
        const propsType = param ? checker.getTypeOfSymbol(param) : undefined;
        const props = (propsType?.getProperties() ?? [])
          .filter(ownProp)
          .map((p) => ({
            name: p.getName(),
            optional: (p.flags & ts.SymbolFlags.Optional) !== 0,
            type: toReact(print(checker, checker.getTypeOfSymbol(p))),
          }));
        return [name, props];
      }),
  );
};

const wrap = (t) => (t.includes(" | ") ? `(${t})` : t);

// The React wrapper takes React's spelling of these; see bundle-entry.tsx.
const REACT_SPELLING = {
  class: ["className", "string"],
  style: ["style", "CSSProperties"],
  onClick: ["onClick", "(event: MouseEvent) => void"],
};

const propLines = (props) =>
  props.map((p) => {
    const [name, type] = REACT_SPELLING[p.name] ?? [p.name, p.type];
    const key = /^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name);
    return `  ${key}${p.optional ? "?" : ""}: ${type};`;
  });

/**
 * A .d.ts text: one `<Name>Props` and one const per component. Variants of
 * one family often share every prop, so a props shape is written once and
 * each later component with the same shape aliases it. That keeps a large
 * family (Text, Button, Layout) small for an agent to read.
 */
export const indexDts = (propsByName) => {
  const firstWithShape = new Map();
  const blocks = Object.entries(propsByName).flatMap(([name, props]) => {
    const body = propLines(props);
    const shape = body.join("\n");
    const first = firstWithShape.get(shape);
    if (!first) firstWithShape.set(shape, name);
    return [
      first
        ? `export type ${name}Props = ${first}Props;`
        : [`export interface ${name}Props {`, ...body, "}"].join("\n"),
      `export declare const ${name}: (props: ${name}Props) => ReactElement;`,
      "",
    ];
  });
  return [
    "// Generated by scripts/design-system/build.mjs. Documentation only:",
    "// each component is a React component that mounts the SUI (Solid) one.",
    'import type { CSSProperties, ReactElement, ReactNode } from "react";',
    "",
    ...blocks,
  ].join("\n");
};
