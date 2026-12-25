// BESPOKE (pending SUI): Stub<D, A>, level 2. Shows a region's data in a
// generic form (key/value pairs, then a list) and gives one control per
// action, so the plumbing works before the component exists. Built from SUI
// atomics only.
import { type Component, For, Show } from "solid-js";
import {
  Badge,
  ClusterRow,
  DD,
  DRow,
  DT,
  DTable,
  ScrollFillColumn,
  SearchInput,
  SmallOutlinedButton,
  TextLabel,
  TightStack,
} from "../../src/index";

export type StubAction =
  | { readonly kind: "click"; readonly label: string; readonly run: () => void }
  | { readonly kind: "text"; readonly label: string; readonly value: string; readonly set: (v: string) => void };

export interface StubRow {
  readonly label: string;
  readonly note?: string;
  readonly current?: boolean;
  readonly actions: readonly StubAction[];
}

export interface StubProps {
  /** The component this stub stands in for (a gap). */
  readonly gap: string;
  readonly fields: readonly (readonly [string, string])[];
  readonly rows?: readonly StubRow[];
  readonly actions?: readonly StubAction[];
}

const Control: Component<{ a: StubAction }> = (p) =>
  p.a.kind === "click" ? (
    <SmallOutlinedButton onClick={p.a.run}>{p.a.label}</SmallOutlinedButton>
  ) : (
    <SearchInput
      placeholder={p.a.label}
      value={(p.a as Extract<StubAction, { kind: "text" }>).value}
      onInput={(e: InputEvent & { currentTarget: HTMLInputElement }) =>
        (p.a as Extract<StubAction, { kind: "text" }>).set(e.currentTarget.value)}
    />
  );

export const Stub: Component<StubProps> = (p) => (
  <ScrollFillColumn>
    <TightStack>
      <ClusterRow>
        <Badge variant="warning">Stub: {p.gap}</Badge>
      </ClusterRow>
      <Show when={p.actions?.length}>
        <ClusterRow>
          <For each={p.actions}>{(a) => <Control a={a} />}</For>
        </ClusterRow>
      </Show>
      <DTable>
        <For each={p.fields}>
          {([k, v]) => (
            <DRow>
              <DT>{k}</DT>
              <DD>{v}</DD>
            </DRow>
          )}
        </For>
      </DTable>
      <For each={p.rows}>
        {(r) => (
          <ClusterRow>
            <TextLabel>{r.current ? `▸ ${r.label}` : r.label}</TextLabel>
            <Show when={r.note}>{(n) => <Badge>{n()}</Badge>}</Show>
            <For each={r.actions}>{(a) => <Control a={a} />}</For>
          </ClusterRow>
        )}
      </For>
    </TightStack>
  </ScrollFillColumn>
);
