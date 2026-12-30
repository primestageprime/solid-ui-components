// A notification that arrives while a dialog is open, on made-up data. The bell
// here follows an app's rule: a success closes on its own after 5 seconds, a
// warning stays, and both stay in the bell's list.
import type { Component } from "solid-js";
import { createSignal, onCleanup } from "../../src/internal/solid-compat";
import { AccountSection, type HeldAccount } from "../../src/components/AccountSection";
import { SmallGhostButton, SmallOutlinedButton, SmallPrimaryButton } from "../../src/components/Button";
import { SettingsPageStack, SpreadRow, WrapRow } from "../../src/components/Layout";
import { FullscreenModal, SmallModal } from "../../src/components/Modal";
import {
  NotificationCenter,
  type NotificationItem,
  dismissAction,
} from "../../src/components/NotificationCenter";
import { NumberSettingRow } from "../../src/components/NumberSettingRow";
import { SettingRow, SettingsSection } from "../../src/components/SettingsSection";
import { SectionTitle, TextBody } from "../../src/components/Text";
import type { SubmitOutcome } from "../../src/internal/submission";

const PEEK_MS = 5000;
const DONE: SubmitOutcome = { kind: "done" };
const later = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

type News = Pick<NotificationItem, "title" | "detail" | "tone">;

export const NotificationOverDialogDemo: Component = () => {
  const [items, setItems] = createSignal<readonly NotificationItem[]>([]);
  const [arrived, setArrived] = createSignal<string>();
  const [listOpen, setListOpen] = createSignal(false);
  const [settings, setSettings] = createSignal(false);
  const [confirm, setConfirm] = createSignal(false);
  const [months, setMonths] = createSignal(6);
  const [days, setDays] = createSignal(14);
  const [account, setAccount] = createSignal<HeldAccount | null>({
    id: "1",
    name: "Operating",
    kind: "cash",
    origin: "Added by hand",
    balanceCents: 1_234_500,
  });
  let next = 1;
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));

  const drop = (id: string): void => {
    setItems((all) => all.filter((item) => item.id !== id));
  };
  const post = (news: News): void => {
    const id = String(next++);
    setItems((all) => [{ ...news, id, actions: [dismissAction(() => drop(id))] }, ...all]);
    setArrived(id);
    clearTimeout(timer);
    if (news.tone !== "warning")
      timer = setTimeout(() => setArrived((now) => (now === id ? undefined : now)), PEEK_MS);
  };
  const newest = () => items().filter((item) => item.id === arrived());
  const arriving = () => !listOpen() && newest().length > 0;
  const saveNumber = (title: string, unit: string, set: (value: number) => void) => async (value: number) => {
    await later(400);
    set(value);
    post({ title, detail: `${value} ${unit}` });
    return DONE;
  };
  const warn = (): void =>
    post({ title: "Your sign-in ends soon", detail: "Save your work, then sign in again.", tone: "warning" });

  return (
    <>
      <SpreadRow>
        <SectionTitle>Notifications over a dialog</SectionTitle>
        <NotificationCenter
          items={arriving() ? newest() : [...items()]}
          badgeCount={items().length}
          open={listOpen() || arriving()}
          arriving={arriving()}
          onOpenChange={(open) => {
            setArrived(undefined);
            setListOpen(open);
          }}
        />
      </SpreadRow>
      <WrapRow>
        <SmallPrimaryButton onClick={() => setSettings(true)}>Open settings</SmallPrimaryButton>
        <SmallOutlinedButton onClick={() => setConfirm(true)}>Open a small dialog</SmallOutlinedButton>
        <SmallOutlinedButton onClick={warn}>Warn with no dialog open</SmallOutlinedButton>
      </WrapRow>

      <FullscreenModal open={settings()} onClose={() => setSettings(false)} title="Settings">
        <SettingsPageStack>
          <SettingsSection title="Numbers">
            <NumberSettingRow
              label="Runway floor"
              hint="Change it and press Enter. The news closes after 5 seconds."
              value={months()}
              unit="months"
              min={1}
              max={24}
              onSave={saveNumber("Runway floor saved", "months", setMonths)}
            />
            <NumberSettingRow
              label="Expected after today"
              value={days()}
              unit="days"
              min={0}
              max={365}
              onSave={saveNumber("Overdue receivables saved", "days", setDays)}
            />
          </SettingsSection>
          <SettingsSection title="Try it">
            <SettingRow label="A warning that stays">
              <SmallOutlinedButton onClick={warn}>Warn</SmallOutlinedButton>
            </SettingRow>
            <SettingRow label="A dialog on top of this one">
              <SmallOutlinedButton onClick={() => setConfirm(true)}>Open a small dialog</SmallOutlinedButton>
            </SettingRow>
          </SettingsSection>
          <AccountSection
            account={account()}
            kinds={[
              { id: "cash", label: "Cash" },
              { id: "card", label: "Card" },
            ]}
            balanceNote="Delete it, then add another. Add works at once."
            onSave={async (draft) => {
              await later(400);
              const had = account();
              setAccount({ ...(had ?? { id: String(Date.now()), origin: "Added by hand", balanceCents: 0 }), ...draft });
              post({ title: had ? "Account saved" : "Account added", detail: draft.name });
              return DONE;
            }}
            onDelete={async () => {
              await later(400);
              const name = account()?.name;
              // The row goes before the answer comes, as a live table does it.
              setAccount(null);
              post({ title: "Account deleted", detail: name });
              return DONE;
            }}
          />
        </SettingsPageStack>
      </FullscreenModal>

      <SmallModal
        open={confirm()}
        onClose={() => setConfirm(false)}
        title="Send the report?"
        footer={
          <>
            <SmallGhostButton onClick={() => setConfirm(false)}>Cancel</SmallGhostButton>
            <SmallOutlinedButton onClick={warn}>Warn</SmallOutlinedButton>
            <SmallPrimaryButton onClick={() => post({ title: "Report sent", detail: "To 3 people" })}>Send</SmallPrimaryButton>
          </>
        }
      >
        <TextBody>It goes to 3 people.</TextBody>
      </SmallModal>
    </>
  );
};
