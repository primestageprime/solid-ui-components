// ============================================
// GroupAccordion — Composed (Depth 2, zero CSS of its own)
// Tags: shows:panel, does:collapse, does:select, data:list, role:container
// The phone queue: one selected group fills a definite-height host with the
// other headers as one-line summaries around it. Pressing its header shuts it
// and opens every other group, the whole list scrolling; pressing again, or
// pressing another header, goes back to one group. Controlled.
// ============================================
import { type Component, createMemo } from "solid-js";
import { Accordion, type AccordionDataProps } from "./Accordion";
import { type GroupOpen, openGroups, pressGroup } from "./groupOpen";

export type GroupAccordionProps = Omit<
  AccordionDataProps,
  "open" | "onOpen" | "openIds" | "onPress" | "class"
> & {
  state: GroupOpen;
  onChange: (state: GroupOpen) => void;
};

export const GroupAccordion: Component<GroupAccordionProps> = (props) => {
  const openIds = createMemo(() => openGroups(props.sections, props.state));
  const overview = () => openIds().length !== 1 || openIds()[0] !== props.state.selected;
  return (
    <Accordion
      sections={props.sections}
      label={props.label}
      lead={props.lead}
      open={null}
      onOpen={() => {}}
      openIds={openIds()}
      onPress={(id) => props.onChange(pressGroup(props.sections, props.state, id))}
      pinBelow={!overview()}
      class={overview() ? "sui-accordion--overview" : "sui-accordion--group"}
    >
      {(section) => props.children(section)}
    </Accordion>
  );
};
