import type { Component } from "solid-js";
import { IconLabel } from "../../src/components/IconLabel";
import { Icon } from "../../src/components/Icon/Icon";
import { NarrowStack, BaselineWrapRow } from "../../src/components/Layout";
import { SectionTitle, MutedBody, TextSublabel } from "../../src/components/Text";

/** IconLabel: `(icon) Name` on the text baseline, with an optional tooltip. */
export const IconLabelShowcase: Component = () => (
  <NarrowStack>
    <SectionTitle>IconLabel</SectionTitle>
    <MutedBody>The name sets the baseline, so it sits on the line of the text beside it.</MutedBody>
    <BaselineWrapRow>
      <IconLabel icon={<Icon name="data" />} iconLabel="Data set">
        Northern Highway
      </IconLabel>
      <TextSublabel>Nov 27 03:13 → 16:00 (12h 47m)</TextSublabel>
    </BaselineWrapRow>
    <IconLabel icon={<Icon name="data" />} tooltip="Data set — Northern Highway">
      With a tooltip
    </IconLabel>
  </NarrowStack>
);
