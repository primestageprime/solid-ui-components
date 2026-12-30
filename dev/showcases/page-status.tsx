// PageStatus, ConnectionBar and NameDialog in the words of the app that uses
// them (Thorcasting). The errors and the names are made up.
import { type Component, For } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import { SmallOutlinedButton } from "../../src/components/Button";
import { ConnectionBar, type ConnectionNotice } from "../../src/components/ConnectionBar";
import { ClusterRow, FixedHeightBox, SettingsPageStack } from "../../src/components/Layout";
import { NameDialog } from "../../src/components/NameDialog";
import { PageStatus, type PageStatusValue } from "../../src/components/PageStatus";
import { Picker } from "../../src/components/Picker";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { CardSurface } from "../../src/components/Surface";
import { SectionTitle, TextBody, TextSublabel } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/components/TypeToConfirm";

const STACK = [
  "Payroll failed to load: Cannot read properties of undefined (reading 'startsOn')",
  "TypeError: Cannot read properties of undefined (reading 'startsOn')",
  ...Array.from(
    { length: 14 },
    (_, i) => `    at foldRow${i} (https://thorcasting.example/_build/assets/payroll-BqX9d2fakeChunkName${"abcdef0123456789".repeat(5)}.js:1:${4200 + i})`,
  ),
].join("\n");

const states = (onRetry: () => void): readonly { name: string; status: PageStatusValue }[] => [
  { name: "Loading", status: { kind: "loading", what: "your data" } },
  {
    name: "Slow",
    status: {
      kind: "slow",
      what: "your data",
      advice: "Check the bar at the bottom for connection trouble, or reload the page.",
    },
  },
  {
    name: "Slow, with details",
    status: {
      kind: "slow",
      what: "the Payroll page",
      advice: "Reload the page if it does not open.",
      details: "/payroll is still loading after 10s: engine ready; route module still loading (a module in its import graph has not arrived).",
    },
  },
  {
    name: "Failed, and a new try can help",
    status: {
      kind: "failed",
      what: "Payroll",
      advice: "Your saved work is safe. Try again, or open another page.",
      details: STACK,
      onRetry,
    },
  },
  {
    name: "Failed for good",
    status: {
      kind: "failed",
      what: "the forecast engine",
      advice: "The app cannot start without it. Reload the page. If it fails again, report the details.",
      details: "engine rules wasm: HTTP 503",
    },
  },
];

type BarId = "none" | "reconnecting" | "expired" | "auth" | "unreachable";
const BARS: readonly { id: BarId; label: string }[] = [
  { id: "none", label: "Connected (no bar)" },
  { id: "reconnecting", label: "Reconnecting" },
  { id: "expired", label: "Session expired" },
  { id: "auth", label: "Credentials rejected" },
  { id: "unreachable", label: "Can't reach the server" },
];
const noticeOf = (id: BarId, onRetry: () => void): ConnectionNotice | null => {
  switch (id) {
    case "none":
      return null;
    case "reconnecting":
      return { tone: "warn", message: "Reconnecting to the server…" };
    case "expired":
      return { tone: "warn", message: "Your session expired. Taking you to sign in." };
    case "auth":
      return {
        tone: "error",
        message: "The server rejected this session's credentials.",
        detail: "Signing in again won't help: the credential was just issued. This usually means the server's expected issuer or signing keys have changed, or its clock has drifted.",
        onRetry,
      };
    case "unreachable":
      return {
        tone: "error",
        message: "Can't reach the server.",
        detail: "Reconnect attempts stopped after about a minute. Your work is not saved.",
        onRetry,
      };
  }
};

const after = <T,>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

type DialogId = "company" | "scenario" | "signing-in";

/** Every state of the three parts. The review page draws this too. */
export const PageStatusDemo: Component = () => {
  const [retries, setRetries] = createSignal(0);
  const [bar, setBar] = createSignal<BarId>("none");
  const [dialog, setDialog] = createSignal<DialogId>();
  const [signedIn, setSignedIn] = createSignal(false);
  const [last, setLast] = createSignal("No name was sent.");
  const close = () => setDialog(undefined);

  const retryConnection = () => {
    setBar("reconnecting");
    void after(2500, undefined).then(() => setBar("none"));
  };
  const saved = async (name: string): Promise<SubmitOutcome> => {
    await after(2500, undefined);
    setLast(`Saved as "${name}".`);
    close();
    return { kind: "done" };
  };
  const refused = async (name: string): Promise<SubmitOutcome> =>
    name.toLowerCase() === "baseline copy"
      ? after(1200, {
          kind: "refused",
          reason: `A scenario called "${name}" already exists. Type another name.`,
        })
      : saved(name);
  const openSigningIn = () => {
    setSignedIn(false);
    setDialog("signing-in");
    void after(4000, undefined).then(() => setSignedIn(true));
  };

  return (
    <SettingsPageStack>
      <SettingsSection title="Connection bar">
        <SettingRow label="Connection" hint="The bar is at the bottom of the window. Try again heals it after a moment.">
          <Picker label="Connection" options={BARS} picked={bar()} onPick={setBar} />
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Name dialog" note={last()}>
        <SettingRow label="A slow answer" hint="Adding takes about three seconds.">
          <SmallOutlinedButton onClick={() => setDialog("company")}>Add company</SmallOutlinedButton>
        </SettingRow>
        <SettingRow label="A refused name" hint="The proposed name is taken. Another name is saved.">
          <SmallOutlinedButton onClick={() => setDialog("scenario")}>Name your scenario</SmallOutlinedButton>
        </SettingRow>
        <SettingRow label="Not ready yet" hint="Sign-in ends after four seconds.">
          <SmallOutlinedButton onClick={openSigningIn}>Add company while signing in</SmallOutlinedButton>
        </SettingRow>
      </SettingsSection>
      <SettingsSection title="Page status" note={`Try again was pressed ${retries()} times.`}>
        <For each={states(() => setRetries(retries() + 1))}>
          {(item) => (
            <div>
              <TextSublabel>{item.name}</TextSublabel>
              <CardSurface>
                <FixedHeightBox data-status-region="">
                  <PageStatus status={item.status} />
                </FixedHeightBox>
              </CardSurface>
            </div>
          )}
        </For>
      </SettingsSection>
      <ConnectionBar notice={noticeOf(bar(), retryConnection)} />
      <NameDialog
        open={dialog() === "company"}
        title="Add company"
        fieldLabel="Company name"
        placeholder="My Company"
        action="Add"
        onClose={close}
        onSubmit={saved}
      />
      <NameDialog
        open={dialog() === "scenario"}
        title="Name your scenario"
        note="Give this scenario a name you will know it by. The baseline stays as it is."
        fieldLabel="Scenario name"
        proposed="Baseline copy"
        action="Save scenario"
        onClose={close}
        onSubmit={refused}
      />
      <NameDialog
        open={dialog() === "signing-in"}
        title="Add company"
        fieldLabel="Company name"
        placeholder="My Company"
        action="Add"
        waitingFor={signedIn() ? undefined : "Signing you in…"}
        onClose={close}
        onSubmit={saved}
      />
    </SettingsPageStack>
  );
};

export const PageStatusShowcase: Component = () => (
  <div>
    <SectionTitle>Page status, connection bar and name dialog</SectionTitle>
    <ClusterRow>
      <TextBody>What a page says before it has data, and what it asks for one name.</TextBody>
    </ClusterRow>
    <CardSurface class="page-status-demo">
      <PageStatusDemo />
    </CardSurface>
  </div>
);
