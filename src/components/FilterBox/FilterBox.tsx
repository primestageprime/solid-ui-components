// ============================================
// FilterBox — Composite (Depth 2)
// Tags: shows:field, shows:chip, shows:menu, does:filter, does:search, does:multi-select, data:grouped, role:control
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity):
// a SearchField, and the marks of FilterBoxParts in it.
//
// One box that filters by words and by tags. Adlai, 2026-12-23, on a box for
// each: "Seems kind of silly to have both".
//
//   ┌ ▽ (In Busy summer ×) (Payroll ×)  tru|        × ┐
//   └──────────────────────────────────────────────────┘
//     Owner
//       Payroll ✓
//     In a plan …
//
// A press opens the list of every filter. Words narrow the page as they are
// typed, and they close the list, so it never covers what is found. The cross
// that clears them leaves it closed. The filters
// that the words name are offered at the right end of the box instead. A picked
// filter is a tag in the box, one for each kind. Its cross takes it out, and so
// does Backspace in front of the words. The box never changes its height.
//
// The box holds no filter. The page keeps `words` and `picked`, and it decides
// what they show.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import {
  type Component,
  Show,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  on,
} from "solid-js";
import { every, filter, find, findIndex, flatMap, map, some } from "../../fn";
import { EachById } from "../../internal/liveById";
import { Icon } from "../Icon";
import { SearchField } from "../SearchInput";
import {
  FilterBoxField,
  FilterBoxFrame,
  FilterBoxLead,
  FilterList,
  FilterListKind,
  FilterListRow,
  FilterOffer,
  FilterOffers,
  FilterTag,
} from "./FilterBoxParts";

export interface FilterChoice {
  readonly value: string;
  /** Its name in the list, under the name of its kind: "Busy summer". */
  readonly label: string;
  /** Its name on a tag, where nothing says what kind it is: "In Busy summer". */
  readonly tag: string;
}

export interface FilterKind {
  readonly id: string;
  /** The heading over its choices: "In a plan". */
  readonly label: string;
  /** Its tag when more than one is picked: "2 plans". */
  readonly several: (n: number) => string;
  readonly choices: readonly FilterChoice[];
  /** The values of the picked choices. */
  readonly picked: readonly string[];
}

export interface FilterBoxProps {
  /** The accessible name: "Filter options". */
  label: string;
  /** Shown while the box is empty: "Filter". */
  placeholder: string;
  words: string;
  kinds: readonly FilterKind[];
  onWords: (words: string) => void;
  /** The new picks of one kind. */
  onPick: (kind: string, picked: readonly string[]) => void;
}

interface Row {
  readonly id: string;
  readonly kind: FilterKind;
  readonly choice: FilterChoice;
}

/** How many filters the right end of the box offers. */
const OFFERS = 2;

const wordsOf = (text: string): readonly string[] =>
  filter((word) => word !== "", text.toLowerCase().split(/[\s(]+/));

/** Each of the words starts a word of the choice's name. */
const isNamedBy = (words: string, choice: FilterChoice): boolean => {
  const name = wordsOf(choice.label);
  return every(
    (word) => some((part) => part.startsWith(word), name),
    wordsOf(words),
  );
};

const isPicked = (row: Row): boolean =>
  row.kind.picked.includes(row.choice.value);

const toggled = (row: Row): readonly string[] =>
  isPicked(row)
    ? filter((value) => value !== row.choice.value, row.kind.picked)
    : [...row.kind.picked, row.choice.value];

const tagOf = (kind: FilterKind): string => {
  if (kind.picked.length > 1) return kind.several(kind.picked.length);
  const only = find((choice) => choice.value === kind.picked[0], kind.choices);
  return only?.tag ?? kind.picked[0];
};

export const FilterBox: Component<FilterBoxProps> = (props) => {
  const listId = createUniqueId();
  const [open, setOpen] = createSignal(false);
  /** The id of the row that the arrow keys or the pointer are on. */
  const [at, setAt] = createSignal<string | null>(null);
  let input!: HTMLInputElement;

  const isTyping = () => props.words.trim() !== "";
  const groups = createMemo(() =>
    map(
      (kind, k) => ({
        id: kind.id,
        kind,
        // By place, because an id may not hold a space and a value may.
        rows: map(
          (choice, c): Row => ({ id: `${listId}-${k}-${c}`, kind, choice }),
          kind.choices,
        ),
      }),
      props.kinds,
    ),
  );
  const rows = createMemo(() => {
    const all = flatMap((group) => group.rows, groups());
    if (!isTyping()) return all;
    const named = filter(
      (row) => !isPicked(row) && isNamedBy(props.words, row.choice),
      all,
    );
    return named.slice(0, OFFERS);
  });
  const isShown = () => open() && rows().length > 0;
  const tags = createMemo(() =>
    map(
      (kind: FilterKind) => ({ id: kind.id, kind, text: tagOf(kind) }),
      filter((kind) => kind.picked.length > 0, props.kinds),
    ),
  );
  const close = () => {
    setOpen(false);
    setAt(null);
  };
  createEffect(
    on(
      () => props.words,
      () => setAt(null),
    ),
  );

  const pick = (row: Row) => {
    // The words that named the filter have done their work, so they go.
    if (props.words !== "") {
      props.onWords("");
      close();
    }
    props.onPick(row.kind.id, toggled(row));
    input.focus();
  };

  const step = (by: 1 | -1) => {
    const all = rows();
    if (!isShown()) {
      setOpen(true);
      return;
    }
    const now = findIndex((row) => row.id === at(), all);
    const start = by === 1 ? -1 : all.length;
    const next = all[((now < 0 ? start : now) + by + all.length) % all.length];
    setAt(next.id);
    document.getElementById(next.id)?.scrollIntoView?.({ block: "nearest" });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      step(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Enter") {
      const row = isShown() && find((r) => r.id === at(), rows());
      if (!row) return;
      e.preventDefault();
      pick(row);
    } else if (e.key === "Escape" && isShown()) {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Backspace" && props.words === "") {
      const last = tags().at(-1);
      if (last) props.onPick(last.id, last.kind.picked.slice(0, -1));
    }
  };

  // Made once: SearchField reads its slot more than one time.
  const lead = (
    <FilterBoxLead icon={<Icon name="filter" size="md" />}>
      <EachById each={tags()}>
        {(tag) => (
          <FilterTag
            text={tag().text}
            removeIcon={<Icon name="close" size="sm" />}
            onRemove={() => {
              props.onPick(tag().id, []);
              input.focus();
            }}
          />
        )}
      </EachById>
    </FilterBoxLead>
  );

  return (
    <FilterBoxFrame onLeave={close}>
      <FilterBoxField
        onPress={() => {
          input.focus();
          setOpen(true);
        }}
      >
        <SearchField
          ref={(el: HTMLInputElement) => {
            input = el;
          }}
          role="combobox"
          aria-label={props.label}
          aria-autocomplete="list"
          aria-expanded={isShown()}
          aria-controls={isShown() ? listId : undefined}
          aria-activedescendant={(isShown() && at()) || undefined}
          placeholder={tags().length > 0 ? "" : props.placeholder}
          value={props.words}
          leading={lead}
          clearIcon={<Icon name="close" size="md" />}
          onInput={(e) => {
            props.onWords(e.currentTarget.value);
            setOpen(true);
          }}
          onClear={() => {
            // Whoever clears the words wants the page back, not the list over it.
            props.onWords("");
            close();
          }}
          onKeyDown={onKeyDown}
        />
        <Show when={isShown() && isTyping()}>
          <FilterOffers id={listId}>
            <EachById each={rows()}>
              {(row) => (
                <FilterOffer
                  id={row().id}
                  text={row().choice.tag}
                  icon={<Icon name="filter" size="sm" />}
                  highlighted={at() === row().id}
                  onPick={() => pick(row())}
                />
              )}
            </EachById>
          </FilterOffers>
        </Show>
      </FilterBoxField>
      <Show when={isShown() && !isTyping()}>
        <FilterList id={listId}>
          <EachById each={groups()}>
            {(group) => (
              <Show when={group().rows.length > 0}>
                <FilterListKind label={group().kind.label}>
                  <EachById each={group().rows}>
                    {(row) => (
                      <FilterListRow
                        id={row().id}
                        label={row().choice.label}
                        checkIcon={<Icon name="check" size="sm" />}
                        picked={isPicked(row())}
                        highlighted={at() === row().id}
                        onPoint={() => setAt(row().id)}
                        onPick={() => pick(row())}
                      />
                    )}
                  </EachById>
                </FilterListKind>
              </Show>
            )}
          </EachById>
        </FilterList>
      </Show>
    </FilterBoxFrame>
  );
};
