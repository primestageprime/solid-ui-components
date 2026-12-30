import { attrValue, createSignal } from "../../src/internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Collapsible, HeightReveal } from "../../src/components/HeightReveal";
import { SmallOutlinedButton } from "../../src/components/Button";
import { ClusterRow, NarrowStack } from "../../src/components/Layout";
import { TagPill } from "../../src/components/Badge";
import { TextBody, TextSublabel, TextTitle } from "../../src/components/Text";
import { CardSurface } from "../../src/components/Surface";
import { ThemedTextarea } from "../../src/components/Inputs";

/** A queue item's body: meta line, prose, and a reply box whose draft must survive a collapse. */
const ItemBody = (props: { who: string; when: string; body: string }): JSX.Element => (
  <NarrowStack>
    <TextSublabel>
      {props.who} · {props.when}
    </TextSublabel>
    <TextBody>{props.body}</TextBody>
    <ThemedTextarea aria-label="Reply" rows={2} placeholder="Reply…" />
  </NarrowStack>
);

const ITEMS = [
  {
    tag: "acme",
    title: "Approve the apollo release window",
    who: "Engineer",
    when: "9:40 AM",
    body: "apollo is green on every check. The window is Tuesday 06:00 to 06:30; say yes and it ships.",
  },
  {
    tag: "globex",
    title: "Which borealis chart goes first?",
    who: "Engineer",
    when: "10:12 AM",
    body: "Two candidates: the 5-hour burn line or the weekly cumulative. Pick one and the other follows.",
  },
] as const;

/** One queue item: a one-line header that toggles, over a Collapsible body. */
const QueueItem = (props: {
  item: (typeof ITEMS)[number];
  open: boolean;
  onToggle: () => void;
}): JSX.Element => (
  <CardSurface>
    <NarrowStack>
      <ClusterRow>
        <TagPill tag={{ label: props.item.tag }} />
        <TextTitle>{props.item.title}</TextTitle>
        <SmallOutlinedButton aria-expanded={attrValue(props.open)} onClick={props.onToggle}>
          {props.open ? "Close" : "Open"}
        </SmallOutlinedButton>
      </ClusterRow>
      <Collapsible when={props.open}>
        <ItemBody who={props.item.who} when={props.item.when} body={props.item.body} />
      </Collapsible>
    </NarrowStack>
  </CardSurface>
);

export const CollapsibleShowcase: Component = () => {
  // Exactly one item open at a time, as the HUD queue does.
  const [openIndex, setOpenIndex] = createSignal<number | null>(0);
  const [cirrusOpen, setCirrusOpen] = createSignal(true);
  return (
    <div class="component-section">
      <h2>Collapsible — Atomic (Depth 1)</h2>
      <p class="text-meta">
        A <code>HeightReveal</code> whose children stay mounted while shut. The
        row eases <code>0fr ↔ 1fr</code> in <code>--sui-duration-reveal</code>
        with <code>--sui-ease</code> (0ms under prefers-reduced-motion, set by
        the theme). Shut content is <code>inert</code>, <code>aria-hidden</code>
        and <code>visibility: hidden</code>, so Tab skips it; type a reply, close
        the item, open it again and the draft is still there. The header button
        carries <code>aria-expanded</code>, so the state is never colour alone.
      </p>

      <div class="example-group">
        <h3>Queue items: one open, one closed</h3>
        <div class="example-column">
          {ITEMS.map((item, i) => (
            <QueueItem
              item={item}
              open={openIndex() === i}
              onToggle={() => setOpenIndex(openIndex() === i ? null : i)}
            />
          ))}
        </div>
      </div>

      <div class="example-group">
        <h3>Base HeightReveal, for contrast: shut children unmount</h3>
        <NarrowStack>
          <ClusterRow>
            <TagPill tag={{ label: "cirrus" }} />
            <SmallOutlinedButton
              aria-expanded={attrValue(cirrusOpen())}
              onClick={() => setCirrusOpen((o) => !o)}
            >
              {cirrusOpen() ? "Close" : "Open"}
            </SmallOutlinedButton>
          </ClusterRow>
          <HeightReveal when={cirrusOpen()}>
            <ItemBody
              who="Agent"
              when="10:30 AM"
              body="The cirrus panel re-renders from scratch on every open: a typed reply is gone after a close."
            />
          </HeightReveal>
        </NarrowStack>
      </div>
    </div>
  );
};
