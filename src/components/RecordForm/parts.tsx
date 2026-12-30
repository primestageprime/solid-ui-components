// ============================================
// RecordForm parts — Composites (Depth 2)
// Tags: shows:text, shows:code, does:view, data:text, role:container
// Zero CSS. What a page puts between the fields of a RecordForm.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps } from "../../internal/solid-compat";
import { createCodeBlock } from "../CodeBlock";
import { NarrowStack } from "../Layout";
import { InfoSurface } from "../Surface";
import { TextBody, TextLabel, createText } from "../Text";

type RowAttributes = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "class" | "style" | "children"
>;

const LeadText = createText({ as: "strong", style: { "font-size": "1.2em" } });
const WrappedCode = createCodeBlock({
  size: "sm",
  style: { "white-space": "pre", overflow: "auto", margin: "0" },
});

export interface ResultLineProps extends RowAttributes {
  /** The part that counts, larger and bold ("$1,850.00"). */
  lead: string;
  /** The words after it, with their first space (" every month on the 5th"). */
  rest: string;
}

/** The record read back as one sentence, as the fields now state it. */
export const ResultLine: Component<ResultLineProps> = (props) => {
  const [local, others] = splitProps(props, ["lead", "rest"]);
  return (
    <InfoSurface {...others}>
      <TextBody>
        <LeadText>{local.lead}</LeadText>
        {local.rest}
      </TextBody>
    </InfoSurface>
  );
};

export interface FormSectionProps {
  /** Shown in capitals. Absent, the fields stand without a heading. */
  title?: string;
  children: JSX.Element;
}

/** A group of fields under one heading. */
export const FormSection: Component<FormSectionProps> = (props) => (
  <NarrowStack>
    <Show when={props.title}>
      {(title) => <TextLabel>{title().toUpperCase()}</TextLabel>}
    </Show>
    {props.children}
  </NarrowStack>
);

export interface CodeNoteProps {
  /** Why there is code here and not a form. */
  note: string;
  code: string;
}

/** A record to read and not to edit: a sentence, then its code. A long line
 *  scrolls inside the block. */
export const CodeNote: Component<CodeNoteProps> = (props) => (
  <NarrowStack>
    <TextBody>{props.note}</TextBody>
    <WrappedCode>{props.code}</WrappedCode>
  </NarrowStack>
);
