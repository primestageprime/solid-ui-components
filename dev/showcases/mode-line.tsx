// ModeLine — the line at the foot of an app: quiet status, and room for a
// message. The whole-page version is the workshop bench `mode-line`.
import type { Component } from "solid-js";
import { SmallOutlinedButton } from "../../src/components/Button";
import { NarrowStack, WrapRow } from "../../src/components/Layout";
import { createModeLineMessages, ModeLine } from "../../src/components/ModeLine";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const STATUS = "Live · 3 running · 5 waiting";

export const ModeLineShowcase: Component = () => {
  const line = createModeLineMessages();
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>ModeLine</SectionTitle>
        <NarrowStack>
          <WrapRow>
            <SmallOutlinedButton onClick={() => line.post("Saved")}>
              Post a message
            </SmallOutlinedButton>
          </WrapRow>
          <MutedBody>Wide</MutedBody>
          <ModeLine status={STATUS} message={line.message()} />
          <MutedBody>Phone</MutedBody>
          <div class="mode-line-demo">
            <ModeLine status={STATUS} message={line.message()} />
          </div>
        </NarrowStack>
      </div>
    </div>
  );
};
