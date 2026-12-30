// The confirm dialogs and the Changes header, in the words of the app that
// uses them (Thorcasting). Every answer writes the line at the top, so a reader
// can see which button ran, and that a second press ran nothing.
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import {
  SmallConfirmationModal,
  SmallDangerConfirmationModal,
} from "../../src/components/Modal";
import {
  ChangesToolbar,
  type MutationToolbarChange,
} from "../../src/components/MutationToolbar";
import { GhostButton } from "../../src/components/Button";
import { LooseWrapRow, SpacedStack, TightStack } from "../../src/components/Layout";
import { CardSurface } from "../../src/components/Surface";
import {
  CaptionLabel,
  SectionTitle,
  SubsectionTitle,
  TextBody,
} from "../../src/components/Text";

type Ask = "delete" | "promote" | "unmatched" | "leave" | null;

const SEED: readonly MutationToolbarChange[] = [
  { id: "june", label: "2027-06-02" },
  { id: "september", label: "2027-09-01" },
];

/** One change more, and it can't be removed. */
const PHONE_SEED: readonly MutationToolbarChange[] = [
  ...SEED,
  { id: "hire", label: "Hire · 2027-10-06", removable: false },
];

/** A server that takes a second and a half to answer. */
const slow = (): Promise<void> => new Promise((done) => setTimeout(done, 1500));

export const ConfirmAndChangesShowcase: Component = () => {
  const [ask, setAsk] = createSignal<Ask>(null);
  const [last, setLast] = createSignal("nothing yet");
  const [runs, setRuns] = createSignal(0);
  const close = () => setAsk(null);
  const did = (what: string) => {
    setRuns(runs() + 1);
    setLast(what);
    close();
  };
  const didSlowly = (what: string) => slow().then(() => did(what));

  const [changes, setChanges] = createSignal(SEED);
  const [selected, setSelected] = createSignal<string | null>("june");
  const add = () => {
    const id = `added-${changes().length + 1}`;
    setChanges([...changes(), { id, label: `Change ${changes().length + 1}` }]);
    setSelected(id);
  };
  const remove = (id: string) => {
    const rest = changes().filter((change) => change.id !== id);
    setChanges(rest);
    if (selected() === id) setSelected(rest[0]?.id ?? null);
  };
  const [phoneChanges, setPhoneChanges] = createSignal(PHONE_SEED);
  const [phoneSelected, setPhoneSelected] = createSignal<string | null>("june");
  const reset = () => {
    setChanges(SEED);
    setSelected("june");
  };

  return (
    <div class="component-section">
      <SectionTitle>Confirm dialogs and the Changes header</SectionTitle>
      <SpacedStack>
        <div class="example-group">
          <SubsectionTitle>Confirm dialogs</SubsectionTitle>
          <TightStack>
            <CaptionLabel>
              Each one opens with focus on Cancel. Enter closes it and changes nothing.
            </CaptionLabel>
            <TextBody>{`Last answer: ${last()} · answers run: ${runs()}`}</TextBody>
          </TightStack>
          <LooseWrapRow>
            <GhostButton onClick={() => setAsk("delete")}>Delete scenario</GhostButton>
            <GhostButton onClick={() => setAsk("promote")}>Promote scenario</GhostButton>
            <GhostButton onClick={() => setAsk("unmatched")}>Unmatched payments</GhostButton>
            <GhostButton onClick={() => setAsk("leave")}>Leave Configure</GhostButton>
          </LooseWrapRow>
          <SmallDangerConfirmationModal
            open={ask() === "delete"}
            onClose={close}
            onConfirm={() => didSlowly("deleted")}
            title="Delete Second crew?"
            description="This cannot be undone."
            confirmLabel="Delete scenario"
          />
          <SmallConfirmationModal
            open={ask() === "promote"}
            onClose={close}
            onConfirm={() => didSlowly("promoted")}
            title="Promote Second crew?"
            description="Second crew replaces the baseline."
            confirmLabel="Promote"
          />
          <SmallConfirmationModal
            open={ask() === "unmatched"}
            onClose={close}
            onConfirm={() => didSlowly("ignored")}
            title="12 payments are unmatched. Ignore them?"
            description="Ignored payments stay out of the forecast."
            confirmLabel="Ignore"
            alternatives={[
              { label: "Keep them unmatched", onSelect: () => didSlowly("kept unmatched") },
            ]}
          />
          <SmallConfirmationModal
            open={ask() === "leave"}
            onClose={close}
            onConfirm={() => didSlowly("saved all")}
            title="Unsaved changes on Configure"
            description="2 configs have unsaved edits: Rent, Insurance."
            cancelLabel="Stay"
            confirmLabel="Save all (2)"
            alternatives={[
              { label: "Keep draft and leave", onSelect: () => did("kept the draft") },
              { label: "Discard all", destructive: true, onSelect: () => did("discarded") },
            ]}
          />
        </div>

        <div class="example-group">
          <SubsectionTitle>Changes header</SubsectionTitle>
          <CaptionLabel>
            Press A to add. Reset keeps its place and is gray until something changes.
          </CaptionLabel>
          <CardSurface>
            <ChangesToolbar
              title="Changes"
              changes={changes()}
              selected={selected()}
              onSelect={setSelected}
              emptyNote="Click the chart to say when"
              onRemove={remove}
              onAdd={add}
              onReset={reset}
              resetDisabled={changes() === SEED}
              resetLabel="Reset Hourly changes"
            />
          </CardSurface>
        </div>

        <div class="example-group">
          <SubsectionTitle>The same header at a phone's width</SubsectionTitle>
          <CaptionLabel>
            The chips do not fit, so they are one list. Each row keeps its ×. The
            hire can't be removed here, so it has none.
          </CaptionLabel>
          <div class="changes-phone-demo">
            <CardSurface>
              <ChangesToolbar
                title="Changes"
                changes={phoneChanges()}
                selected={phoneSelected()}
                onSelect={setPhoneSelected}
                emptyNote="Click the chart to say when"
                onRemove={(id) => {
                  const rest = phoneChanges().filter((change) => change.id !== id);
                  setPhoneChanges(rest);
                  if (phoneSelected() === id) setPhoneSelected(rest[0]?.id ?? null);
                }}
                onReset={() => {
                  setPhoneChanges(PHONE_SEED);
                  setPhoneSelected("june");
                }}
                resetDisabled={phoneChanges() === PHONE_SEED}
              />
            </CardSurface>
          </div>
        </div>

        <div class="example-group">
          <SubsectionTitle>Its own word, Add off, and no note</SubsectionTitle>
          <CardSurface>
            <ChangesToolbar
              title="Divisions"
              changes={[]}
              selected={null}
              onSelect={() => {}}
              onAdd={() => {}}
              addLabel="Add segment"
              addDisabled
              onReset={() => {}}
              resetDisabled
            />
          </CardSurface>
        </div>
      </SpacedStack>
    </div>
  );
};
