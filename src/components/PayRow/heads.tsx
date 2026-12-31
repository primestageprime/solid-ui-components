// ============================================
// PayRow/heads — Composite (Depth 2)
// A payroll row's head count: a − N + stepper, or the bare count. The stacked
// layout keeps both in one column, so a group's count stands where a role's
// does (Adlai, 2026-12-18).
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { TonalStepButton } from "../Button";
import { Icon } from "../Icon";
import { ChangedRowFigureText, CountText, RowFigureText } from "../Text";
import { type About, WithAbout } from "./about";
import {
  CountColumn,
  CountSlot,
  fadeOf,
  HeadsColumn,
  MinusSlot,
  PlusSlot,
  StackedHeadsColumn,
  StepperGhost,
} from "./columns";

export interface HeadsProps {
  /** The row's name, for the buttons' labels. */
  readonly name: string;
  readonly heads: number;
  readonly savedHeads?: number;
  readonly struck?: boolean;
  readonly onHeads?: (heads: number) => void;
  readonly about?: About;
}

/** The count differs from the saved one. With no saved count, it never does. */
export const headsChanged = (
  heads: number,
  saved: number | undefined,
): boolean => saved !== undefined && heads !== saved;

const Minus: Component<HeadsProps> = (p) => (
  <TonalStepButton
    aria-label={`One less head in ${p.name}`}
    onClick={() => p.onHeads?.(p.heads - 1)}
  >
    <Icon name="minus" size="xs" />
  </TonalStepButton>
);
const Plus: Component<HeadsProps> = (p) => (
  <TonalStepButton
    aria-label={`One more head in ${p.name}`}
    onClick={() => p.onHeads?.(p.heads + 1)}
  >
    <Icon name="plus" size="xs" />
  </TonalStepButton>
);

/** The one-line row's heads: the stepper, or a count as wide as its text. */
export const LineHeads: Component<HeadsProps> = (p) => (
  <Show
    when={p.onHeads !== undefined}
    fallback={
      <CountColumn data-heads="">
        <CountText>{p.heads}</CountText>
      </CountColumn>
    }
  >
    <HeadsColumn data-heads="">
      <Show when={!p.struck} fallback={<CountText>{p.heads}</CountText>}>
        <Minus {...p} />
        <CountText>{p.heads}</CountText>
        <Plus {...p} />
      </Show>
    </HeadsColumn>
  </Show>
);

/** A stepper button's footprint with nothing in it. */
const Ghost = (): JSX.Element => (
  <StepperGhost aria-hidden="true">
    <TonalStepButton tabindex={-1} aria-hidden="true" />
  </StepperGhost>
);

const Count: Component<Pick<HeadsProps, "heads" | "savedHeads" | "struck" | "about">> = (
  p,
) => (
  <CountSlot
    data-heads-count=""
    data-heads-changed={attrValue(headsChanged(p.heads, p.savedHeads) ? "" : undefined)}
    style={fadeOf(p.struck)}
  >
    <WithAbout about={p.about}>
      <Show
        when={headsChanged(p.heads, p.savedHeads)}
        fallback={<RowFigureText>{p.heads}</RowFigureText>}
      >
        <ChangedRowFigureText>{p.heads}</ChangedRowFigureText>
      </Show>
    </WithAbout>
  </CountSlot>
);

/** The stacked row's heads: one column, with or without the stepper. A struck
 *  role keeps the stepper at 0, in the same place: − is off, and + brings the
 *  role back with one head. */
export const StackedHeads: Component<HeadsProps> = (p) => {
  const steps = (): boolean => p.onHeads !== undefined;
  const heads = (): number => (steps() && p.struck ? 0 : p.heads);
  return (
    <StackedHeadsColumn data-heads="" data-aligned={attrValue(steps() ? undefined : "")}>
      <Show when={steps()} fallback={<Ghost />}>
        <MinusSlot>
          <TonalStepButton
            aria-label={`One less head in ${p.name}`}
            disabled={p.struck ?? false}
            onClick={() => p.onHeads?.(heads() - 1)}
          >
            <Icon name="minus" size="xs" />
          </TonalStepButton>
        </MinusSlot>
      </Show>
      <Count heads={heads()} savedHeads={p.savedHeads} struck={p.struck} about={p.about} />
      <Show when={steps()} fallback={<Ghost />}>
        <PlusSlot>
          <TonalStepButton
            aria-label={
              attrValue(p.struck
                ? `Bring ${p.name} back with one head`
                : `One more head in ${p.name}`)
            }
            onClick={() => p.onHeads?.(heads() + 1)}
          >
            <Icon name="plus" size="xs" />
          </TonalStepButton>
        </PlusSlot>
      </Show>
    </StackedHeadsColumn>
  );
};
