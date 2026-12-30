// ============================================
// WORKSHOP BENCH — Reply Composer (diddit HUD Phase A, task 7, 2026-11-30).
//
// The HUD queue item's reply box: a multi-line draft, the section's primary
// verb, Skip, and Cancel with an INLINE confirm ("Are you sure you want to
// throw this away?", danger "Throw away", "Keep it"). The composer emits
// send / skip / discard and owns no global keys; this bench plays the HUD's
// part with a document listener for Cmd+Enter and Esc, and shows that Esc
// inside the confirm never reaches it. The item body scrolls under the sticky
// composer. Built from the package barrel, as a consumer would.
// ============================================
import { type Component, For } from "solid-js";
import { createSignal, onCleanup, onMount } from "../../../src/internal/solid-compat";
import {
  CompactReplyComposer,
  MutedBody,
  NarrowStack,
  ReplyComposer,
  ScrollPanel,
  SpacedStack,
  SpreadRow,
  TextBody,
} from "../../../src";
import { SectionTitle } from "../../../src/components/Text";

export const meta = { label: "Reply Composer" };

/** A question from an agent on the stub project "apollo", client "acme". */
const QUESTION = {
  title: "Backfill scope for cached tags",
  meta: "borealis (engineer) · acme / apollo · 4 min ago",
  body: [
    "The tag cache has 1,284 rows older than the new schema. I can backfill all of them tonight (about 40 min of writes) or only the 212 rows that a live query has touched this month.",
    "Backfilling everything keeps the reports consistent across every project. Backfilling only the touched rows finishes in under five minutes and leaves the rest to lazy-load on first read.",
    "Recommended default: touched rows only, then a nightly chore for the rest.",
    "Reply with your call, or skip and come back to it.",
  ],
};

const ReplyComposerBench: Component = () => {
  const [draft, setDraft] = createSignal("");
  const [note, setNote] = createSignal("");
  const [log, setLog] = createSignal<string[]>([]);
  const say = (line: string) => setLog((l) => [line, ...l].slice(0, 8));

  // The HUD's global keys live on the document, outside the composer.
  onMount(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") say("document saw Esc (the HUD would skip)");
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
        say("document saw Cmd+Enter (the HUD would send)");
    };
    document.addEventListener("keydown", onKey);
    onCleanup(() => document.removeEventListener("keydown", onKey));
  });

  return (
    <div class="component-section component-section--full">
      <SectionTitle>Reply Composer</SectionTitle>
      <SpacedStack>
        <MutedBody>
          A Questions item whose body scrolls under the sticky composer. Cancel
          swaps the actions for the inline confirm; Esc inside it dismisses and
          never reaches the document; Esc elsewhere does.
        </MutedBody>

        <ScrollPanel>
          <NarrowStack>
            <strong>{QUESTION.title}</strong>
            <MutedBody>{QUESTION.meta}</MutedBody>
            <For each={QUESTION.body}>{(p) => <TextBody>{p}</TextBody>}</For>
            <ReplyComposer
              verb="Send answer"
              placeholder="Your answer…"
              sendHint="⌘↵"
              skipHint="Esc"
              value={draft()}
              onInput={setDraft}
              onSend={(t) => say(`send: "${t}" · Answer sent · apollo`)}
              onSkip={(t) => say(`skip (draft kept, ${t.length} chars) · Skipped. It stays in Questions.`)}
              onDiscard={() => {
                setDraft("");
                say("discard · Thrown away");
              }}
            />
          </NarrowStack>
        </ScrollPanel>

        <SpreadRow>
          <strong>Acceptance, compact</strong>
          <MutedBody>Two rows at rest, verb from the section.</MutedBody>
        </SpreadRow>
        <CompactReplyComposer
          verb="Accept"
          placeholder="Note for the agent (optional)…"
          value={note()}
          onInput={setNote}
          onSend={(t) => say(`accept: "${t}" · Accepted · globex`)}
          onSkip={() => say("skip · Skipped. It stays in Acceptance.")}
          onDiscard={() => {
            setNote("");
            say("discard · Thrown away");
          }}
        />

        <SpacedStack>
          <strong>Events</strong>
          <For each={log()} fallback={<MutedBody>Nothing emitted yet.</MutedBody>}>
            {(line) => <MutedBody>{line}</MutedBody>}
          </For>
        </SpacedStack>
      </SpacedStack>
    </div>
  );
};

export default ReplyComposerBench;
