// `@primestageprime/solid-ui-components/phrase`: the words of a `Phrase`, with no
// component. The root barrel needs a DOM, so code that only writes words, and its
// tests on Node, take them from here. `PhraseText` draws them.
export type { Named, Phrase } from "./components/PhraseText/phrase";
export { named, phrase, phraseList, plainWords } from "./components/PhraseText/phrase";
