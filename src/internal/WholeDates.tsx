// A text in which each ISO date stays in one piece. A browser may break a line
// after a hyphen, and "2027-02-" at the end of a line doesn't read as a date.
import { type Component, For } from "solid-js";
import "./style/wholeDate.css";

const ISO_DATE = /(\d{4}-\d{2}-\d{2})/;

export const WholeDates: Component<{ text: string }> = (props) => (
  <span>
    <For each={props.text.split(ISO_DATE)}>
      {(part) =>
        ISO_DATE.test(part) ? <span class="sui-whole-date">{part}</span> : part
      }
    </For>
  </span>
);
