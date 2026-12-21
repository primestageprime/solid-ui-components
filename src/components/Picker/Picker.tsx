// ============================================
// Picker — Atomic (Depth 1)
// Tags: shows:field, shows:menu, does:select, does:pick, data:enum, data:list, role:control
// Owns Picker.css; wraps Kobalte's Select and composes Tooltip (why an option
// is refused).
//
// Pick one item from a drop-down list. The caller passes data and callbacks
// only: the theme draws it, through the treatment tokens, and the place it sits
// in sizes it. There is no size, look or class prop, and no curried variant.
//
//   a form field, any block or stretched column → fills it, --sui-control-height
//   a row (a toolbar, a header)                 → hugs its longest label
//   a SubHeader or an AppHeader                 → hugs, --sui-small-control-height
//
// Picking never changes its size (STYLE_GUIDE.md § Quality Checks). Every
// label is laid out, unseen, in the cell that holds the shown one, so that
// cell is as wide as the longest, up to a cap. Each row of the list holds the
// room of its check mark, picked or not.
// ============================================
import { Select, useSelectContext } from "@kobalte/core/select";
import {
  type Component,
  For,
  type JSX,
  Show,
  createEffect,
  createSignal,
  on,
  onCleanup,
  onMount,
  splitProps,
} from "solid-js";
import { find, findIndex } from "../../fn";
import { type Shape, ShapeGlyph } from "../Chart/shapes";
import { ICON_PATHS } from "../Icon/Icon";
import { Tooltip } from "../Tooltip";
import "./Picker.css";

export interface PickerOption<Id extends string> {
  id: Id;
  label: string;
  /** A colour that identifies the option, drawn as a dot or as `shape`. */
  mark?: { color: string; shape?: Shape };
  /** Why this option can't be picked. The option stays in the list and gives
   *  this reason on hover, on keyboard focus and on a tap. */
  refused?: string;
}

export interface PickerProps<Id extends string> {
  /** The accessible name. A form also draws its own visible label. */
  label: string;
  options: readonly PickerOption<Id>[];
  /** The picked option's id, or `null` when nothing is picked yet. */
  picked: Id | null;
  /** The reader picked another option. Picking the picked one only closes the
   *  list. */
  onPick: (id: Id) => void;
  /** Shown while nothing is picked. */
  placeholder?: string;
  /** Under the list, e.g. an "Add new" button. A click on a button or a link
   *  in it closes the list. */
  footer?: JSX.Element;
  /** Drawn at the end of each row, e.g. a delete button. It never picks the
   *  row. The right arrow key reaches it, and the left one goes back. */
  rowAction?: Component<{ option: PickerOption<Id> }>;
}

type AnyOption = PickerOption<string>;
type ItemNode = Parameters<typeof Select.Item>[0]["item"];

const MARK_SIZE = 8;
const FOCUSABLE = "button, a[href]";

const Glyph = (props: { name: "check" | "chevron-down" }) => (
  <svg
    width={14}
    height={14}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    innerHTML={ICON_PATHS[props.name].outline}
  />
);

/** An option's mark and name, as the trigger and the list both draw it. */
const Face = (props: { option: AnyOption }) => (
  <>
    <Show when={props.option.mark}>
      {(mark) => (
        <svg
          class="sui-picker__mark"
          width={MARK_SIZE}
          height={MARK_SIZE}
          viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`}
          aria-hidden="true"
        >
          <ShapeGlyph
            descriptor={{
              color: mark().color,
              shape: mark().shape ?? "circle",
            }}
            cx={MARK_SIZE / 2}
            cy={MARK_SIZE / 2}
            size={MARK_SIZE}
          />
        </svg>
      )}
    </Show>
    <span class="sui-picker__label">{props.option.label}</span>
  </>
);

/** One option. It fills the row, less the room of the row's action. */
const Option = (props: { item: ItemNode; option: AnyOption }) => {
  const list = useSelectContext();
  const [focused, setFocused] = createSignal(false);
  const picked = () =>
    list.listState().selectionManager().isSelected(props.item.key);
  // Kobalte reports a change only, so a pick of the picked row ends here.
  const closeIfPicked = () => {
    if (picked()) list.close();
  };

  const item = (trigger: JSX.HTMLAttributes<HTMLLIElement> = {}) => {
    // Tooltip's own class styles a bare button, so it stays off the row.
    const [, hover] = splitProps(trigger, ["class", "children"]);
    return (
      <Select.Item
        {...(hover as object)}
        as="div"
        item={props.item}
        class="sui-picker__option"
        data-refused={props.option.refused === undefined ? undefined : ""}
        aria-disabled={props.option.refused === undefined ? undefined : true}
        onPointerUp={(e: PointerEvent) => {
          if (e.pointerType === "mouse" && e.button === 0) closeIfPicked();
        }}
        onClick={closeIfPicked}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") closeIfPicked();
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <Select.ItemLabel class="sui-picker__face" as="span">
          <Face option={props.option} />
        </Select.ItemLabel>
        <Show when={props.option.refused}>
          {(why) => (
            <Select.ItemDescription class="sui-sr-only" as="span">
              {why()}
            </Select.ItemDescription>
          )}
        </Show>
        <span class="sui-picker__check">
          <Glyph name="check" />
        </span>
      </Select.Item>
    );
  };

  // The pointer focuses the row it is over, so focus alone opens the reason.
  return (
    <Show when={props.option.refused} fallback={item()}>
      {(why) => (
        <Tooltip
          content={why()}
          open={focused()}
          placement="right"
          triggerAs={item}
        >
          {null}
        </Tooltip>
      )}
    </Show>
  );
};

/** A row's action, beside the option: a button can't sit inside an option. */
const RowAction = (props: {
  option: AnyOption;
  action: Component<{ option: AnyOption }>;
}) => (
  // biome-ignore lint/a11y/noStaticElementInteractions: it only routes keys between the option and its action
  <div
    class="sui-picker__action"
    role="none"
    onKeyDown={(e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        e.currentTarget.parentElement
          ?.querySelector<HTMLElement>('[role="option"]')
          ?.focus();
      }
      // The list reads these as type-ahead or as a pick.
      if (e.key === "Enter" || e.key === " ") e.stopPropagation();
    }}
  >
    <props.action option={props.option} />
  </div>
);

const Row = (props: {
  item: ItemNode;
  action?: Component<{ option: AnyOption }>;
}) => {
  const option = () => props.item.rawValue as AnyOption;
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: it only routes keys between the option and its action
    <div
      class="sui-picker__row"
      role="none"
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight") return;
        e.currentTarget
          .querySelector<HTMLElement>(
            `.sui-picker__action :is(${FOCUSABLE})`,
          )
          ?.focus();
      }}
    >
      <Option item={props.item} option={option()} />
      <Show when={props.action}>
        {(action) => <RowAction option={option()} action={action()} />}
      </Show>
    </div>
  );
};

/** The open list, and the footer under it. */
const List = (props: {
  options: readonly AnyOption[];
  footer?: JSX.Element;
}) => {
  const list = useSelectContext();
  let listbox: HTMLElement | undefined;
  let content: HTMLElement | undefined;
  // The pointer focuses the row it is over, so only the keys draw a ring.
  const [byKeys, setByKeys] = createSignal(false);

  // An open reason is a layer above the list. A click elsewhere would close
  // the reason alone, so the list listens for itself.
  createEffect(() => {
    if (!list.isOpen()) return;
    const onClick = (e: MouseEvent) => {
      const at = e.target as Element;
      const inside =
        content?.contains(at) ||
        list.triggerRef()?.contains(at) ||
        at.closest(".sui-tooltip__content");
      if (!inside && at.isConnected) list.close();
    };
    document.addEventListener("click", onClick, true);
    onCleanup(() => document.removeEventListener("click", onClick, true));
  });

  // A pick closes the list through `open`, which leaves Kobalte's own focus
  // state behind. With that state, the next opening would focus no option.
  createEffect(() => {
    if (list.isOpen()) return;
    const manager = list.listState().selectionManager();
    manager.setFocused(false);
    manager.setFocusedKey(undefined);
  });

  // A row's action can remove the row that has the focus. The list takes it.
  createEffect(
    on(
      () => props.options,
      () =>
        queueMicrotask(() => {
          if (list.isOpen() && document.activeElement === document.body)
            listbox?.focus();
        }),
      { defer: true },
    ),
  );

  return (
    <Select.Portal>
      <Select.Content
        ref={(el: HTMLElement) => {
          content = el;
        }}
        class="sui-picker__list"
        onCloseAutoFocus={(e: Event) => {
          // A click elsewhere, or a dialog the footer opened, keeps the focus.
          if (document.activeElement !== document.body) e.preventDefault();
        }}
      >
        <Select.Listbox
          as="div"
          ref={(el: HTMLElement) => {
            listbox = el;
          }}
          class="sui-picker__options"
          data-keys={byKeys() ? "" : undefined}
          onPointerMove={() => setByKeys(false)}
          onKeyDown={(e: KeyboardEvent) => {
            setByKeys(true);
            // The open reason would take the first Escape for itself.
            if (e.key === "Escape") list.close();
          }}
        />
        <Show when={props.footer}>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: the caller's own button takes the click and the keys */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: a button's Enter and Space arrive here as a click */}
          <div
            class="sui-picker__footer"
            onClick={(e) => {
              if (e.target.closest(FOCUSABLE)) list.close();
            }}
          >
            {props.footer}
          </div>
        </Show>
      </Select.Content>
    </Select.Portal>
  );
};

/** The id one step from the picked one that can be picked, if there is one. */
const step = <Id extends string>(
  options: readonly PickerOption<Id>[],
  picked: Id | null,
  by: 1 | -1,
): Id | undefined => {
  const at = findIndex((o) => o.id === picked, options);
  const beyond =
    at < 0
      ? options
      : by === 1
        ? options.slice(at + 1)
        : options.slice(0, at).reverse();
  return find((o) => o.refused === undefined, beyond)?.id;
};

/**
 * Pick one item from a drop-down list.
 *
 * @example
 *   <Picker label="Company" options={companies()} picked={company()} onPick={setCompany} />
 */
export const Picker = <Id extends string>(
  props: PickerProps<Id>,
): JSX.Element => {
  const [open, setOpen] = createSignal(false);
  let root: HTMLElement | undefined;

  const placeholder = () => props.placeholder ?? "Select…";
  const pickedOption = () => find((o) => o.id === props.picked, props.options);

  // On a closed picker, left and right step to the next option. Kobalte would
  // stop at a refused one, so this takes the key before it.
  onMount(() => {
    const onArrow = (e: KeyboardEvent) => {
      if (open() || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      e.stopPropagation();
      const by = e.key === "ArrowRight" ? 1 : -1;
      const next = step(props.options, props.picked, by);
      if (next !== undefined) props.onPick(next);
    };
    root?.addEventListener("keydown", onArrow, true);
    onCleanup(() => root?.removeEventListener("keydown", onArrow, true));
  });

  return (
    <Select<PickerOption<Id>>
      ref={(el: HTMLElement) => {
        root = el;
      }}
      class="sui-picker"
      open={open()}
      onOpenChange={setOpen}
      options={[...props.options]}
      optionValue="id"
      optionTextValue="label"
      value={pickedOption() ?? null}
      onChange={(option) => {
        // `null`: the picked option left the list. The caller did that, and
        // nobody picked. A refused option leaves the list open on its reason.
        if (option === null || option.refused !== undefined) return;
        setOpen(false);
        props.onPick(option.id);
      }}
      disallowEmptySelection
      allowDuplicateSelectionEvents={false}
      closeOnSelection={false}
      placement="bottom-start"
      gutter={4}
      sameWidth={false}
      hideWhenDetached
      placeholder={
        <span class="sui-picker__label" data-placeholder="">
          {placeholder()}
        </span>
      }
      itemComponent={(row) => (
        <Row
          item={row.item}
          action={props.rowAction as Component<{ option: AnyOption }>}
        />
      )}
    >
      <Select.Trigger class="sui-picker__trigger" aria-label={props.label}>
        <span class="sui-picker__fit">
          <For each={props.options}>
            {(option) => (
              <span class="sui-picker__face" data-sizer="" aria-hidden="true">
                <Face option={option} />
              </span>
            )}
          </For>
          <span class="sui-picker__face" data-sizer="" aria-hidden="true">
            <span class="sui-picker__label">{placeholder()}</span>
          </span>
          <Select.Value<PickerOption<Id>> class="sui-picker__face">
            {(state) => (
              <Show when={state.selectedOption()}>
                {(option) => <Face option={option()} />}
              </Show>
            )}
          </Select.Value>
        </span>
        <Select.Icon class="sui-picker__arrow">
          <Glyph name="chevron-down" />
        </Select.Icon>
      </Select.Trigger>
      <List options={props.options} footer={props.footer} />
    </Select>
  );
};
