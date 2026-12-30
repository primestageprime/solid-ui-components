// Draws a `Read<T>`: pending and failed show as such, never a fallback
// (the app's "no silent fallback" rule). SUI parts only. The children get an
// accessor, so a new value updates them in place instead of drawing them anew.
import { type Accessor, Match, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { DangerAlert, MutedEmptyState } from "../../src/index";
import type { Read } from "./page";

export const ReadView = <T,>(props: { read: Read<T>; what: string; children: (value: Accessor<T>) => JSX.Element }): JSX.Element => (
  <Switch>
    <Match when={props.read.kind === "pending"}>
      <MutedEmptyState title={`Working out ${props.what}…`} />
    </Match>
    <Match when={props.read.kind === "failed" && props.read}>
      {(r) => <DangerAlert title={`Couldn't show ${props.what}`} description={(r() as { reason: string }).reason} />}
    </Match>
    <Match when={props.read.kind === "ready" && props.read}>
      {(r) => props.children(() => (r() as { value: T }).value)}
    </Match>
  </Switch>
);
