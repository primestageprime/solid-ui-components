// ============================================
// FilterBoxParts — Atomic (Depth 1)
// Tags: shows:chip, shows:menu, does:pick, does:dismiss, data:enum, role:slot
// Owns FilterBoxParts.css, and shares internal/style/optionList.css with Picker.
//
// The marks of a FilterBox that no other SUI part draws: the tags in the box,
// the filters it offers at its right end, and the list under it. Icons arrive as
// slots. Private to FilterBox, so the package does not export them.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import "../../internal/style/optionList.css";
import "./FilterBoxParts.css";

/** A press in a list keeps the keyboard in the box. */
const keepFocus = (e: MouseEvent): void => e.preventDefault();

const isOnButton = (e: MouseEvent): boolean =>
  (e.target as Element).closest("button") !== null;

/** The box and its list. `onLeave`: the keyboard went somewhere else. */
export const FilterBoxFrame: Component<{
  onLeave: () => void;
  children: JSX.Element;
}> = (props) => (
  <div
    class="sui-filter-box"
    onFocusOut={(e) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null))
        props.onLeave();
    }}
  >
    {props.children}
  </div>
);

/** `onPress`: a press anywhere on the box, but not on a button in it. */
export const FilterBoxField: Component<{
  onPress: () => void;
  children: JSX.Element;
}> = (props) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: the input inside takes the keys; this only makes the whole box a place to press
  // biome-ignore lint/a11y/useKeyWithClickEvents: see above
  <div
    class="sui-filter-box__field"
    onClick={(e) => {
      if (!isOnButton(e)) props.onPress();
    }}
  >
    {props.children}
  </div>
);

export const FilterBoxLead: Component<{
  icon: JSX.Element;
  children: JSX.Element;
}> = (props) => (
  <span class="sui-filter-box__lead">
    <span class="sui-filter-box__icon" aria-hidden="true">
      {props.icon}
    </span>
    {props.children}
  </span>
);

export const FilterTag: Component<{
  text: string;
  removeIcon: JSX.Element;
  onRemove: () => void;
}> = (props) => (
  <span class="sui-filter-box__tag">
    <span class="sui-filter-box__tag-text">{props.text}</span>
    <button
      type="button"
      class="sui-filter-box__tag-remove"
      aria-label={`Remove the filter ${props.text}`}
      onClick={() => props.onRemove()}
    >
      {props.removeIcon}
    </button>
  </span>
);

export const FilterOffers: Component<{
  id: string;
  children: JSX.Element;
}> = (props) => (
  <span
    class="sui-filter-box__offers"
    id={props.id}
    role="listbox"
    aria-label="Filters"
    tabindex={-1}
    onMouseDown={keepFocus}
  >
    {props.children}
  </span>
);

export const FilterOffer: Component<{
  id: string;
  text: string;
  icon: JSX.Element;
  highlighted: boolean;
  onPick: () => void;
}> = (props) => (
  <button
    type="button"
    class="sui-filter-box__offer"
    id={props.id}
    role="option"
    aria-selected={attrValue(false)}
    tabindex={-1}
    data-highlighted={attrValue(props.highlighted ? "" : undefined)}
    onClick={() => props.onPick()}
  >
    {/* An Icon has a name of its own, which isn't part of the filter's. */}
    <span class="sui-filter-box__icon" aria-hidden="true">
      {props.icon}
    </span>
    <span class="sui-filter-box__tag-text">{props.text}</span>
  </button>
);

export const FilterList: Component<{
  id: string;
  children: JSX.Element;
}> = (props) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: it only keeps the keyboard in the box while the list is pressed
  <div
    class="sui-filter-box__list sui-option-list"
    role="presentation"
    onMouseDown={keepFocus}
  >
    <div
      class="sui-option-list__rows"
      id={props.id}
      role="listbox"
      aria-label="Filters"
      aria-multiselectable="true"
      tabindex={-1}
    >
      {props.children}
    </div>
  </div>
);

export const FilterListKind: Component<{
  label: string;
  children: JSX.Element;
}> = (props) => (
  // biome-ignore lint/a11y/useSemanticElements: a fieldset can't sit in a listbox
  <div role="group" aria-label={attrValue(props.label)}>
    <div class="sui-filter-box__kind" aria-hidden="true">
      {props.label}
    </div>
    {props.children}
  </div>
);

export const FilterListRow: Component<{
  id: string;
  label: string;
  checkIcon: JSX.Element;
  picked: boolean;
  highlighted: boolean;
  onPoint: () => void;
  onPick: () => void;
}> = (props) => (
  // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard stays in the box, which takes the arrows and Enter
  // biome-ignore lint/a11y/useFocusableInteractive: Solid 2 spells it `tabindex`, which the rule does not read.
  <div
    class="sui-option-list__row"
    id={props.id}
    role="option"
    tabindex={-1}
    aria-selected={attrValue(props.picked)}
    data-selected={attrValue(props.picked ? "" : undefined)}
    data-highlighted={attrValue(props.highlighted ? "" : undefined)}
    onMouseMove={() => props.onPoint()}
    onClick={() => props.onPick()}
  >
    <span>{props.label}</span>
    <span class="sui-option-list__check" aria-hidden="true">
      {props.checkIcon}
    </span>
  </div>
);
