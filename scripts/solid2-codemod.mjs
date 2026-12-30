// The mechanical part of the Solid 1.9 -> 2 move. Re-runnable: run it again
// after rebasing onto a newer main. Usage: node scripts/solid2-codemod.mjs
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, relative } from "node:path";
import ts from "typescript";

const COMPAT = "src/internal/solid-compat";
const FROM_COMPAT = new Set([
  "splitProps", "mergeProps", "onMount", "batch", "onCleanup", "createSignal", "createContext", "useContext",
]);
const FROM_WEB = new Set(["JSX", "ValidComponent", "ComponentProps"]);
const LOWERCASE = new Set([
  "tabIndex", "readOnly", "noValidate", "maxLength", "inputMode", "autoFocus", "autoComplete",
  "spellCheck", "autoCapitalize", "contentEditable", "crossOrigin", "colSpan", "rowSpan",
]);
const MODULES = new Set(["solid-js", "solid-js/web", "solid-js/store"]);
const RENAMED = { "solid-js/web": "@solidjs/web", "solid-js/store": "solid-js" };

const files = execSync(
  "git ls-files 'src/*.ts' 'src/*.tsx' 'dev/*.ts' 'dev/*.tsx' 'prototypes/*.tsx' 'prototypes/*.ts'",
)
  .toString()
  .trim()
  .split("\n")
  .filter((f) => !f.startsWith(COMPAT));

export function transform(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const edits = [];
  const replace = (node, value) => edits.push([node.getStart(source), node.end, value]);
  const wanted = new Map(); // module -> Map(spec text -> typeOnly)
  const add = (module, spec, typeOnly) => {
    if (module === "compat" && already.has(spec)) return;
    if (!wanted.has(module)) wanted.set(module, new Map());
    const specs = wanted.get(module);
    specs.set(spec, specs.has(spec) ? specs.get(spec) && typeOnly : typeOnly);
  };
  const imports = [];
  // Names this file already takes from the compat module, from an earlier run.
  const already = new Set(
    [...text.matchAll(/import(?: type)? \{([^}]*)\} from "[^"]*solid-compat";/g)]
      .flatMap((m) => m[1].split(","))
      .map((s) => s.trim().replace("type ", "")),
  );
  let usesOnElsewhere = false;

  // A `let` in `ref={el}` is assigned by the compiler; anything else is a callback.
  const variables = new Set();
  const collect = (node) => {
    if (ts.isVariableDeclarationList(node) && node.flags & ts.NodeFlags.Let) {
      for (const d of node.declarations) variables.add(d.name.getText(source));
    }
    ts.forEachChild(node, collect);
  };
  collect(source);
  const isRefCallback = (value) =>
    ts.isArrowFunction(value) ||
    ts.isFunctionExpression(value) ||
    ts.isPropertyAccessExpression(value) ||
    (ts.isIdentifier(value) && !variables.has(value.text));

  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      const module = node.moduleSpecifier.text;
      const named = node.importClause?.namedBindings;
      if (MODULES.has(module) && named && ts.isNamedImports(named)) imports.push(node);
      else if (RENAMED[module]) replace(node.moduleSpecifier, `"${RENAMED[module]}"`);
      return;
    }
    if (ts.isImportTypeNode(node) && node.qualifier?.getText(source).startsWith("JSX")) {
      replace(node.argument, '"@solidjs/web"');
      return;
    }
    if (ts.isCallExpression(node) && node.expression.getText(source) === "splitProps") {
      for (const group of node.arguments.slice(1)) {
        if (!ts.isArrayLiteralExpression(group)) continue;
        for (const key of group.elements) {
          if (ts.isStringLiteral(key) && LOWERCASE.has(key.text)) {
            replace(key, `"${key.text.toLowerCase()}"`);
          }
        }
      }
    }
    if (ts.isStringLiteral(node) && RENAMED[node.text]) replace(node, `"${RENAMED[node.text]}"`);
    // createEffect(on(...)) -> effectOn(...)
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(source) === "createEffect" &&
      node.arguments.length === 1 &&
      ts.isCallExpression(node.arguments[0]) &&
      node.arguments[0].expression.getText(source) === "on"
    ) {
      const inner = node.arguments[0];
      edits.push([node.getStart(source), inner.arguments[0].getStart(source), "effectOn("]);
      edits.push([inner.end - 1, node.end, ")"]);
      add("compat", "effectOn", false);
      inner.arguments.forEach(visit);
      return;
    }
    if (ts.isCallExpression(node) && node.expression.getText(source) === "on") usesOnElsewhere = true;
    // createEffect(fn) -> trackedEffect(fn); a trailing onCleanup becomes the return.
    if (
      ts.isCallExpression(node) &&
      node.expression.getText(source) === "createEffect" &&
      (node.arguments.length === 1 || !ts.isFunctionLike(node.arguments[1]))
    ) {
      replace(node.expression, "trackedEffect");
      add("compat", "trackedEffect", false);
    }
    // A ref callback runs without an owner; keep its cleanups with the component.
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(source) === "ref" &&
      node.initializer &&
      ts.isJsxExpression(node.initializer) &&
      node.initializer.expression &&
      isRefCallback(node.initializer.expression) &&
      !node.initializer.expression.getText(source).startsWith("ownedRef(")
    ) {
      const value = node.initializer.expression;
      edits.push([value.getStart(source), value.getStart(source), "ownedRef("]);
      edits.push([value.end, value.end, ")"]);
      add("compat", "ownedRef", false);
    }
    // Solid 2 writes boolean attributes differently; keep the 1.x strings.
    if (
      ts.isJsxAttribute(node) &&
      /^(aria-|data-|draggable$|spellcheck$|contenteditable$)/.test(node.name.getText(source)) &&
      node.initializer &&
      ts.isJsxExpression(node.initializer) &&
      node.initializer.expression &&
      !ts.isStringLiteralLike(node.initializer.expression) &&
      !ts.isTemplateExpression(node.initializer.expression) &&
      !ts.isNumericLiteral(node.initializer.expression) &&
      !node.initializer.expression.getText(source).startsWith("attrValue(")
    ) {
      const value = node.initializer.expression;
      edits.push([value.getStart(source), value.getStart(source), "attrValue("]);
      edits.push([value.end, value.end, ")"]);
      add("compat", "attrValue", false);
    }
    // createMemo's second argument is now its options, not the first value.
    if (ts.isCallExpression(node) && node.expression.getText(source) === "createMemo") {
      const [fn, second, third] = node.arguments;
      const isOptions =
        second && ts.isObjectLiteralExpression(second) &&
        second.properties.some((p) => /^(equals|name|lazy|defer)$/.test(p.name?.getText(source) ?? ""));
      if (second && (third || !isOptions)) {
        const value = second.getText(source);
        const param = fn.parameters?.[0];
        if (param && !param.initializer && value !== "undefined") {
          edits.push([param.end, param.end, ` = ${value}`]);
        }
        edits.push(third
          ? [second.getStart(source), third.getStart(source), ""]
          : [fn.end, second.end, ""]);
      }
    }
    // reconcile(value, { key }) -> reconcile(value, key)
    if (ts.isCallExpression(node) && node.expression.getText(source) === "reconcile") {
      const options = node.arguments[1];
      if (options && ts.isObjectLiteralExpression(options)) {
        const key = options.properties.find((p) => p.name?.getText(source) === "key");
        if (key) replace(options, key.initializer.getText(source));
      }
    }
    // Solid 2 types only the HTML attribute spelling.
    if (
      ts.isJsxAttribute(node) &&
      LOWERCASE.has(node.name.getText(source)) &&
      // A component's own prop keeps its name.
      /^[a-z]/.test(node.parent.parent.tagName.getText(source))
    ) {
      replace(node.name, node.name.getText(source).toLowerCase());
    }
    // <Index> -> <For keyed={false}>
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxClosingElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(source) === "Index"
    ) {
      replace(node.tagName, ts.isJsxClosingElement(node) ? "For" : "For keyed={false}");
      add("solid-js", "For", false);
    }
    // <Ctx.Provider> -> <Ctx>
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxClosingElement(node)) &&
      ts.isPropertyAccessExpression(node.tagName) &&
      node.tagName.name.text === "Provider"
    ) {
      replace(node.tagName, node.tagName.expression.getText(source));
    }
    // classList -> class array / object
    if (ts.isJsxAttributes(node)) {
      const find = (name) =>
        node.properties.find((p) => ts.isJsxAttribute(p) && p.name.getText(source) === name);
      const list = find("classList");
      if (list) {
        const value = list.initializer.expression.getText(source);
        const cls = find("class");
        if (!cls) replace(list, `class={${value}}`);
        else {
          const init = cls.initializer;
          const base = ts.isStringLiteral(init) ? init.getText(source) : init.expression.getText(source);
          replace(cls, `class={[${base}, ${value}]}`);
          edits.push([list.getFullStart(), list.end, ""]);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  // Rebuild the solid imports from their specifiers.
  const stillUses = (name) => {
    let used = false;
    const look = (node) => {
      if (ts.isImportDeclaration(node) || used) return;
      if (ts.isIdentifier(node) && node.text === name) {
        const call = node.parent;
        const rewritten =
          ts.isCallExpression(call) &&
          call.expression === node &&
          (name === "createEffect"
            ? call.arguments.length === 1 || !ts.isFunctionLike(call.arguments[1])
            : ts.isExpressionStatement(call.parent) && isTrailingInEffect(call.parent));
        if (!rewritten) used = true;
      }
      ts.forEachChild(node, look);
    };
    const isTrailingInEffect = (statement) => {
      const block = statement.parent;
      const fn = block?.parent;
      const effect = fn?.parent;
      return (
        ts.isBlock(block) &&
        block.statements.at(-1) === statement &&
        !!effect &&
        ts.isCallExpression(effect) &&
        effect.expression.getText(source) === "createEffect" &&
        effect.arguments.length === 1
      );
    };
    look(source);
    return used;
  };
  const specLocal = (s) => (s.propertyName ? `${s.propertyName.text} as ${s.name.text}` : s.name.text);
  for (const node of imports) {
    const module = node.moduleSpecifier.text;
    const clauseType = !!node.importClause.isTypeOnly;
    for (const spec of node.importClause.namedBindings.elements) {
      const name = (spec.propertyName ?? spec.name).text;
      const typeOnly = clauseType || spec.isTypeOnly;
      if (name === "Index") continue;
      if (name === "createEffect" && !stillUses(name)) continue;
      if (name === "on" && !usesOnElsewhere) continue;
      let target = RENAMED[module] ?? module;
      if (FROM_COMPAT.has(name)) target = "compat";
      else if (FROM_WEB.has(name)) target = "@solidjs/web";
      add(target, specLocal(spec), typeOnly);
    }
  }
  if (imports.length || wanted.size) {
    let rel = relative(dirname(file), COMPAT);
    if (!rel.startsWith(".")) rel = `./${rel}`;
    const lines = [];
    for (const [module, specs] of wanted) {
      const allType = [...specs.values()].every(Boolean);
      const list = [...specs].map(([s, t]) => (t && !allType ? `type ${s}` : s));
      const from = module === "compat" ? rel : module;
      const head = allType ? "import type" : "import";
      const body = list.join(", ");
      lines.push(
        body.length > 70
          ? `${head} {\n  ${list.join(",\n  ")},\n} from "${from}";`
          : `${head} { ${body} } from "${from}";`,
      );
    }
    if (imports.length) {
      replace(imports[0], lines.join("\n"));
      for (const node of imports.slice(1)) edits.push([node.getStart(source), node.end + 1, ""]);
    } else if (lines.length) {
      edits.push([0, 0, `${lines.join("\n")}\n`]);
    }
  }

  let out = text;
  for (const [start, end, value] of edits.sort((a, b) => b[0] - a[0] || b[1] - a[1])) {
    out = out.slice(0, start) + value + out.slice(end);
  }
  return out;
}

let changed = 0;
for (const file of files) {
  const before = readFileSync(file, "utf8");
  const after = transform(file, before);
  if (after !== before) {
    writeFileSync(file, after);
    changed++;
  }
}
console.log(`changed ${changed} of ${files.length} files`);
