// SubmitForm — a form that a part sends itself. Enter in a one-line field and
// the `type="submit"` button both send it, and the page never loads again.
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { submitHandler, submitOnEnter } from "../hooks/submitOnEnter";

export const SubmitForm: Component<{ onSubmit: () => void; children: JSX.Element }> = (props) => (
  <form onKeyDown={submitOnEnter} onSubmit={submitHandler(() => props.onSubmit())}>
    {props.children}
  </form>
);
