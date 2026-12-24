// CenteredPage — a page with one short job: connect an account.
import type { Component } from "solid-js";
import { SmallPrimaryButton } from "../../src/components/Button";
import { CenteredPage } from "../../src/components/CenteredPage";
import { ThemedInput } from "../../src/components/Inputs";
import { StandaloneLink } from "../../src/components/Navigation";
import { SectionTitle } from "../../src/components/Text";

export const CenteredPageShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>CenteredPage</SectionTitle>
      <div class="centered-page-demo">
        <CenteredPage
          title="Connect your bank"
          sentence="Paste the setup token from your bank's page."
        >
          <ThemedInput aria-label="Setup token" placeholder="Setup token" />
          <SmallPrimaryButton>Connect</SmallPrimaryButton>
          <StandaloneLink href="#centered-page">
            Back to Settings
          </StandaloneLink>
        </CenteredPage>
      </div>
    </div>
  </div>
);
