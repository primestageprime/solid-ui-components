// ============================================
// LetterPages — Primitive (Depth 1)
// Tags: shows:panel, shows:header, does:layout, data:scalar, role:page
// Owns LetterReport.css; no component imports.
//
// A document of fixed US Letter pages (816 by 1056 px): white paper, dark ink
// and its own two typefaces in every theme. On the screen the pages stack. In
// print each one is a page. The app decides what stands on which page.
//
// For a page of the app that a person also prints, use PaperSheet or
// PrintReport: those take the app's font, and the browser breaks the pages.
//
// A program can read the laid-out pages and write them as a PDF. For it, every
// part here is only text, borders, filled boxes and SVG lines, circles and
// paths, and `data-letter` names the parts it looks for.
// ============================================
import {
  type Component,
  For,
  type JSX,
  Show,
  createMemo,
  splitProps,
} from "solid-js";
import { join, map } from "../../fn";
import { cutTo } from "./cutTo";
import "./LetterReport.css";

/** The families that the pages draw with. An app that embeds the fonts in a
 *  file looks them up by these names. */
export const LETTER_FAMILY = {
  text: "SUI Letter Text",
  figures: "SUI Letter Figures",
} as const;

/** One font file, and what the pages use it for. The pages need `text` in 400,
 *  500 and 600, and `figures` in 600. */
export interface LetterFontFace {
  readonly use: keyof typeof LETTER_FAMILY;
  readonly weight: 400 | 500 | 600;
  readonly src: string;
}

const faceRule = (face: LetterFontFace): string =>
  `@font-face{font-family:"${LETTER_FAMILY[face.use]}";font-weight:${face.weight};font-style:normal;font-display:block;src:url(${JSON.stringify(face.src)})}`;

// The page size stands here and not in the stylesheet: there it would change
// every print of every app.
const documentRules = (faces: readonly LetterFontFace[]): string =>
  `${join("\n", map(faceRule, faces))}\n@media print{@page{size:Letter;margin:0}}`;

export interface LetterPagesProps {
  readonly fonts: readonly LetterFontFace[];
  /** LetterPages, top to bottom. */
  children?: JSX.Element;
}

export const LetterPages: Component<LetterPagesProps> = (props) => {
  // The rest is `data-` marks of the app.
  const [local, marks] = splitProps(props, ["fonts", "children"]);
  return (
    <div {...marks} class="sui-letter" data-letter="document">
      <style>{documentRules(local.fonts)}</style>
      {local.children}
    </div>
  );
};

export interface LetterFact {
  readonly label: string;
  readonly value: string;
}

export interface LetterPageProps {
  /** The head of the page: what it is, whose it is, and facts about it. A long
   *  name is smaller, and then cut. */
  readonly kind: string;
  readonly name: string;
  readonly facts: readonly LetterFact[];
  /** The foot of the page. */
  readonly note: string;
  readonly count: string;
  children?: JSX.Element;
}

const NAME_ROOM = 26;

const Head: Component<Pick<LetterPageProps, "kind" | "name" | "facts">> = (
  props,
) => (
  <div class="sui-letter__head">
    <div>
      <div class="sui-letter__kicker">{props.kind}</div>
      <h1
        class="sui-letter__name"
        classList={{ "sui-letter__name--long": props.name.length > NAME_ROOM }}
      >
        {cutTo(props.name, NAME_ROOM)}
      </h1>
    </div>
    <div class="sui-letter__facts">
      <For each={props.facts}>
        {(fact) => (
          <>
            <div>{fact.label}</div>
            <b>{fact.value}</b>
          </>
        )}
      </For>
    </div>
  </div>
);

const pageOf =
  (look: string): Component<LetterPageProps> =>
  (props) => {
    const [local, marks] = splitProps(props, [
      "kind",
      "name",
      "facts",
      "note",
      "count",
      "children",
    ]);
    return (
      <div {...marks} class={`sui-letter__page ${look}`} data-letter="page">
        <Head kind={local.kind} name={local.name} facts={local.facts} />
        {local.children}
        <div class="sui-letter__foot">
          <div>{local.note}</div>
          <div>{local.count}</div>
        </div>
      </div>
    );
  };

/** A page of cards and charts. */
export const LetterPage = pageOf("sui-letter__page--cards");
/** A page of tables, with more air between its blocks. */
export const LetterTablePage = pageOf("sui-letter__page--tables");

/** The one sentence that sums the document up, on one line. */
export const LetterHeadline: Component<{ readonly text: string }> = (props) => (
  <p class="sui-letter__headline" data-letter="headline">
    {props.text}
  </p>
);

/** The title of a table page and the paragraph under it. */
export const LetterTitle: Component<{
  readonly title: string;
  readonly intro: string;
}> = (props) => (
  <div class="sui-letter__section">
    <h1 class="sui-letter__title">{props.title}</h1>
    <p class="sui-letter__intro">{props.intro}</p>
  </div>
);

export interface LetterSectionProps {
  readonly title: string;
  /** A quiet line at the right of the title. */
  readonly aside?: string;
  children?: JSX.Element;
}

/** A block of a page under its title. */
export const LetterSection: Component<LetterSectionProps> = (props) => {
  const aside = createMemo(() => props.aside);
  return (
    <div class="sui-letter__section">
      <div class="sui-letter__section-head">
        <h2 class="sui-letter__kicker" data-letter="section-title">
          {props.title}
        </h2>
        <Show when={aside()}>
          {(words) => (
            <div class="sui-letter__soft" data-letter="section-aside">
              {words()}
            </div>
          )}
        </Show>
      </div>
      {props.children}
    </div>
  );
};

const rowOf =
  (look: string): Component<{ children?: JSX.Element }> =>
  (props) => <div class={look}>{props.children}</div>;

/** Four LetterFigureCards side by side. */
export const LetterFigureRow = rowOf("sui-letter__four");
/** Two LetterSections side by side. */
export const LetterPairRow = rowOf("sui-letter__two");
