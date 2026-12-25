// ShortDateRange — a range of calendar days on one short line. Here each of
// HorizonPicker's lengths sits above DateTimeRange's text for the same days.
import { type Component, For } from "solid-js";
import { DateTimeRange } from "../../src/components/DataDisplay";
import { NarrowStack } from "../../src/components/Layout";
import { IsoDateRange, ShortDateRange } from "../../src/components/ShortDateRange";
import {
  MutedBody,
  SectionTitle,
  TextSublabel,
} from "../../src/components/Text";

const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);

const RANGES: readonly { label: string; start: string; end: string }[] = [
  { label: "3m (91 days)", start: "2027-01-01", end: "2027-04-01" },
  { label: "6m (182 days)", start: "2027-01-01", end: "2027-07-01" },
  { label: "1y (365 days)", start: "2027-01-01", end: "2027-12-31" },
  { label: "2y (730 days)", start: "2027-01-01", end: "2028-12-30" },
  {
    label: "Whole months across years",
    start: "2027-07-01",
    end: "2028-06-30",
  },
  { label: "One whole month", start: "2027-02-01", end: "2027-02-28" },
  { label: "Days in one month", start: "2027-01-01", end: "2027-01-14" },
  { label: "One day", start: "2027-01-01", end: "2027-01-01" },
];

export const ShortDateRangeShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>ShortDateRange</SectionTitle>
      <MutedBody>
        Both days are inclusive. Whole months drop the day numbers, and a shared
        year shows once. The second line
        is IsoDateRange, and the third is DateTimeRange, for its width.
      </MutedBody>
      <div class="short-date-range-demo">
        <For each={RANGES}>
          {(range) => (
            <NarrowStack>
              <TextSublabel>{range.label}</TextSublabel>
              <div>
                <ShortDateRange start={day(range.start)} end={day(range.end)} />
              </div>
              <div>
                <IsoDateRange start={day(range.start)} end={day(range.end)} />
              </div>
              <div>
                <DateTimeRange
                  start={range.start}
                  end={range.end}
                  mode="date"
                />
              </div>
            </NarrowStack>
          )}
        </For>
      </div>
    </div>
  </div>
);
