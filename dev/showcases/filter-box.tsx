// FilterBox showcase — beside the two controls it has to line up with, in a
// narrow place, and with more tags than it has room for.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { FilterBox } from "../../src/components/FilterBox";
import { Picker } from "../../src/components/Picker";
import { SearchInput } from "../../src/components/SearchInput";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { type Ask, NOTHING_ASKED, PLANS, SORTS, type SortId, kindsOf } from "./choice-stacks-rules";

const Demo: Component<{ start: Ask }> = (props) => {
  const [ask, setAsk] = createSignal(props.start);
  return (
    <FilterBox
      label="Filter options"
      placeholder="Filter"
      words={ask().words}
      kinds={kindsOf(ask(), PLANS)}
      onWords={(words) => setAsk((a) => ({ ...a, words }))}
      onPick={(kind, picked) => setAsk((a) => ({ ...a, [kind]: picked }))}
    />
  );
};

export const FilterBoxShowcase: Component = () => {
  const [sort, setSort] = createSignal<SortId>("day");
  const [text, setText] = createSignal("");
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>FilterBox</SectionTitle>
        <MutedBody>
          Press the box for every filter, or type "bus" and take the filter that it offers. Backspace takes the last tag out. The box is as high as a SearchInput and a Picker.
        </MutedBody>
        <div class="filter-box-demo">
          <Demo start={NOTHING_ASKED} />
          <SearchInput aria-label="Search" placeholder="Search" value={text()} onInput={(e) => setText(e.currentTarget.value)} onClear={() => setText("")} />
          <Picker label="Sort by" options={SORTS} picked={sort()} onPick={setSort} />
        </div>
        <div class="filter-box-demo">
          <Demo start={{ words: "", owner: ["Payroll", "Sales"], plan: ["busy"] }} />
        </div>
        <div class="filter-box-demo" data-room="phone">
          <Demo start={{ words: "driver", owner: ["Operations"], plan: ["busy"] }} />
        </div>
      </div>
    </div>
  );
};
