// EmptyState with a title and actions, in the words of the boards that use it
// (Thorcasting's CapEx and License builders).
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { EmptyState } from "../../src/components/Feedback";
import { Icon } from "../../src/components/Icon";
import { FixedHeightBox, SettingsPageStack } from "../../src/components/Layout";
import { SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextSublabel } from "../../src/components/Text";

/** Every use of the empty board. The page and a review page draw it. */
export const EmptyBoardDemo: Component = () => {
  const [last, setLast] = createSignal("Nothing pressed yet.");
  const press = (label: string) => ({ label, onPress: () => setLast(`Pressed "${label}".`) });
  return (
    <SettingsPageStack class="empty-board-demo">
      <TextSublabel role="status">{last()}</TextSublabel>
      <SettingsSection title="CapEx board: two actions">
        <EmptyState
          title="No assets yet"
          message="Add an asset to plan how to pay for it: buy, loan, lease or rent, and when to switch. Or start from five sample assets to see how the builder works. Nothing is saved until you press Save."
          actions={[press("Add asset"), press("Add sample assets")]}
        />
      </SettingsSection>
      <SettingsSection title="License board: one action">
        <EmptyState
          title="No subscription products yet"
          message="This board reads the licences that a company sells, and this company has none. Add one at Configure, or launch one here to try a plan out."
          actions={[press("Launch a product")]}
        />
      </SettingsSection>
      <SettingsSection title="In the place of a chart: a title and a message">
        <FixedHeightBox>
          <EmptyState
            title="No assets yet"
            message="Add an asset below to see what it costs each month."
          />
        </FixedHeightBox>
      </SettingsSection>
      <SettingsSection title="With an icon, and long words">
        <EmptyState
          icon={<Icon name="search" size="lg" />}
          title="No contracts for Northern Counties Commercial Reserve and Payroll Holding"
          message="Change the search, or add a contract for this client."
          actions={[press("Add a contract for this client"), press("Show the contracts of every client")]}
        />
      </SettingsSection>
      <SettingsSection title="As before: a message alone">
        <EmptyState message="No money moves in this window." />
      </SettingsSection>
    </SettingsPageStack>
  );
};

export const EmptyBoardShowcase: Component = () => (
  <SettingsPageStack>
    <SectionTitle>Empty boards</SectionTitle>
    <CardSurface>
      <EmptyBoardDemo />
    </CardSurface>
  </SettingsPageStack>
);
