// ============================================
// PayRow/PayRowHeadings — Composite (Depth 2)
// Tags: shows:header, data:list, role:header
// The line over a two-line list: the list's own summary, the names of its two columns, its buttons and
// its menu, each over what it is about. The columns are the rows' own (`./columns`).
// ============================================
import { type Component, type JSX, Show } from "solid-js";
import { RowPersonLabel } from "../Text";
import { FiguresHeading, HeadingText, HeadingsLead, HeadingsLine, HeadsAndFigures, HeadsHeading, MenuColumn } from "./columns";

export interface PayRowHeadingsProps {
  /** At the start: what the whole list comes to ("$2.8M a year · 48 people"). */
  children: JSX.Element;
  /** Over the heads: "People". Absent with `amount`, the actions take both headings' room. */
  heads?: string;
  /** Over the figures: "Cost". Two small round buttons fit after a word of 5 letters. */
  amount?: string;
  /** The list's buttons, at the end of the figures. */
  actions?: JSX.Element;
  /** The list's own menu, over the rows' menus: a `PopoverMenu` of size `sm` with no other trigger. */
  menu?: JSX.Element;
}

/** The line over a two-line pay list: what the list comes to, the names of its columns, its buttons and its menu. */
export const PayRowHeadings: Component<PayRowHeadingsProps> = (p) => (
  <HeadingsLine data-pay-row-headings="">
    <HeadingsLead>{p.children}</HeadingsLead>
    <HeadsAndFigures>
      <HeadsHeading>
        <Show when={p.heads}><RowPersonLabel>{p.heads}</RowPersonLabel></Show>
      </HeadsHeading>
      <FiguresHeading>
        <Show when={p.amount}><HeadingText><RowPersonLabel>{p.amount}</RowPersonLabel></HeadingText></Show>
        {p.actions}
      </FiguresHeading>
    </HeadsAndFigures>
    <MenuColumn>{p.menu}</MenuColumn>
  </HeadingsLine>
);
