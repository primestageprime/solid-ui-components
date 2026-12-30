// ============================================
// ChoiceStacksParts — Atomic (Depth 1)
// Tags: shows:card, shows:header, does:expand, does:scroll, data:grouped, role:slot
// Owns ChoiceStacksParts.css.
//
// The marks of ChoiceStacks that no other SUI part draws: the frame of a card,
// the second edge of a stack, the lines that stay while the cards scroll, and the
// room that a stack expands in. `data-choice-card` names each card for
// expand.ts. Private to ChoiceStacks, so the package does not export them.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import "../../internal/style/rowDelete.css";
import "./ChoiceStacksParts.css";

export const StacksFrame: Component<{
  onKeyDown: (e: KeyboardEvent & { currentTarget: HTMLElement }) => void;
  children: JSX.Element;
}> = (props) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: it only hears the Escape of the controls inside
  <div class="sui-choice-stacks" onKeyDown={(e) => props.onKeyDown(e)}>
    {props.children}
  </div>
);

/** The lines that stay while the cards scroll. */
export const StacksTop: Component<{
  ref: (el: HTMLElement) => void;
  children: JSX.Element;
}> = (props) => (
  <div class="sui-choice-stacks__top" ref={ownedRef(props.ref)}>
    {props.children}
  </div>
);

/** The first of them. It is as high with a group open as without. */
export const StacksBar: Component<{ children: JSX.Element }> = (props) => (
  <div class="sui-choice-stacks__bar">{props.children}</div>
);

/** The open group's name and note, on one line. */
export const StacksHere: Component<{ name: string; children: JSX.Element }> = (
  props,
) => (
  <span class="sui-choice-stacks__here">
    <span class="sui-choice-stacks__name">{props.name}</span>
    <span class="sui-choice-stacks__note">{props.children}</span>
  </span>
);

/** Words that keep one line, and their width. */
export const StacksWords: Component<{ children: JSX.Element }> = (props) => (
  <span class="sui-choice-stacks__words">{props.children}</span>
);

/** The cards. `layerRef` holds what moves while a stack opens or closes. */
export const StacksRoom: Component<{
  ref?: (el: HTMLElement) => void;
  layerRef?: (el: HTMLElement) => void;
  children: JSX.Element;
}> = (props) => (
  <div class="sui-choice-stacks__room" ref={ownedRef(props.ref)}>
    <Show when={props.layerRef}>
      {(layerRef) => (
        <div class="sui-choice-stacks__layer" ref={ownedRef((el) => layerRef()(el))} />
      )}
    </Show>
    {props.children}
  </div>
);

export const OpenedStack: Component<{ children: JSX.Element }> = (props) => (
  <div class="sui-choice-stacks__opened">{props.children}</div>
);

/** A card that shows everything it holds. */
export const ChoiceCardFrame: Component<{
  id: string;
  children: JSX.Element;
}> = (props) => (
  <div class="sui-choice-stacks__card" data-choice-card={attrValue(props.id)}>
    {props.children}
  </div>
);

/** A card that holds more than it shows. */
export const ChoiceStackFrame: Component<{
  id: string;
  label: string;
  onOpen: () => void;
  children: JSX.Element;
}> = (props) => (
  <button
    type="button"
    class="sui-choice-stacks__card sui-choice-stacks__stack"
    data-choice-card={attrValue(props.id)}
    aria-label={attrValue(props.label)}
    onClick={() => props.onOpen()}
  >
    {props.children}
  </button>
);

export const ChoiceCardHead: Component<{
  name: string;
  /** "2 of 7 in", at the right end. */
  count?: string;
  /** Some of what it holds is in, so the count is in the accent colour. */
  hasSome?: boolean;
  /** Its note, under the name. */
  children: JSX.Element;
}> = (props) => (
  <div class="sui-choice-stacks__head">
    <span class="sui-choice-stacks__title">
      <span class="sui-choice-stacks__name">{props.name}</span>
      <Show when={props.count}>
        <span
          class="sui-choice-stacks__count"
          data-some={attrValue(props.hasSome ? "" : undefined)}
        >
          {props.count}
        </span>
      </Show>
    </span>
    {props.children}
  </div>
);

/** Buttons that are faint until their card is hovered or has the keyboard. */
export const FaintButtons: Component<{ children: JSX.Element }> = (props) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: a click on a button here must not press the card
  // biome-ignore lint/a11y/useKeyWithClickEvents: see above
  <span class="sui-choice-stacks__buttons" onClick={(e) => e.stopPropagation()}>
    {props.children}
  </span>
);
