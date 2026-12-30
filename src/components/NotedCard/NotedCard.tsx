// ============================================
// NotedCard — Composite (Depth 2)
// Tags: shows:card, shows:header, does:view, data:text, role:container
// Composes CardSurface + TightStack + WrapRow + TextTitle + TextSublabel.
//
// A card that says what it shows: a title, a one-line note beside it that
// wraps under it on a narrow card, then the content. For a chart whose title
// alone does not say what it plots, and for a table with the same need.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TightStack, WrapRow } from "../Layout/variants";
import { CardSurface } from "../Surface/variants";
import { TextSublabel, TextTitle } from "../Text/variants";

export interface NotedCardProps {
  title: string;
  /** One line: what the content plots or counts. */
  note: string;
  children: JSX.Element;
}

export const NotedCard: Component<NotedCardProps> = (props) => (
  <CardSurface>
    <TightStack>
      <WrapRow>
        <TextTitle>{props.title}</TextTitle>
        <TextSublabel>{props.note}</TextSublabel>
      </WrapRow>
      {props.children}
    </TightStack>
  </CardSurface>
);
