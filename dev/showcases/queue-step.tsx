// QueueStep — see COMPONENTS.md.
import type { Component } from "solid-js";
import { BucketQueue } from "../../src/components/BucketQueue";
import { SmallButton } from "../../src/components/Button";
import { OpenedCombobox } from "../../src/components/Combobox";
import { SimplePanel } from "../../src/components/Panel";
import {
  PaymentToPlace,
  QueueEntries,
  QueueGroupRow,
  QueuePaymentRow,
  QueueStep,
} from "../../src/components/QueueStep";
import { SectionTitle } from "../../src/components/Text";

export const QueueStepShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>QueueStep</SectionTitle>
      <div class="queue-step-demo">
        <QueueStep
          queue={
            <BucketQueue
              buckets={[
                { key: "group", label: "GROUPED", tone: "default" },
                { key: "open", label: "UNGROUPED", tone: "warning" },
              ]}
              items={["group", "open"]}
              bucketOf={(i) => i}
              keyOf={(i) => i}
              selectedKey="open"
              renderItem={(i) =>
                i === "group" ? (
                  <QueueGroupRow hotkey="1" name="Rent" count="14" />
                ) : (
                  <QueuePaymentRow
                    name="Summit Concrete"
                    category="Materials"
                    date="Nov 9"
                    amount="$7,330"
                  />
                )
              }
            />
          }
        >
          <PaymentToPlace
            date="Nov 9"
            account="Main checking"
            category="Materials"
            name="Summit Concrete"
            amount="$7,330"
            notes={["No memo"]}
            actions={<SmallButton>Ignore</SmallButton>}
            picker={
              <OpenedCombobox
                options={() => [{ value: "1", label: "Rent" }]}
                placeholder="Group…"
              />
            }
          />
          <QueueEntries title="Rent">
            <SimplePanel>A table with a row for each payment</SimplePanel>
          </QueueEntries>
        </QueueStep>
      </div>
    </div>
  </div>
);
