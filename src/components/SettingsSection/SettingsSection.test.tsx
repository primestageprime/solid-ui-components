import { fireEvent, render, screen, within } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { SmallGhostButton } from "../Button";
import { CheckboxField } from "../Checkbox";
import { Dropdown } from "../Dropdown";
import { Picker } from "../Picker";
import { ThemedInput } from "../Inputs";
import { SegmentedControl } from "../SegmentedControl";
import { TextBody } from "../Text";
import { ThemedNumberInput } from "../ThemedNumberInput";
import { Toggle } from "../Toggle";
import { SettingRow, SettingsSection } from ".";

const row = (children: () => JSX.Element, hint?: string) =>
  render(() => (
    <SettingRow label="Runway floor" hint={hint}>
      {children()}
    </SettingRow>
  ));

describe("SettingsSection", () => {
  it("is a group that its heading names and its note describes", () => {
    render(() => (
      <SettingsSection title="Runway" note="It covers every scenario.">
        <TextBody>Nothing yet.</TextBody>
      </SettingsSection>
    ));
    const group = screen.getByRole("group", { name: "Runway" });
    expect(within(group).getByRole("heading", { name: "Runway" })).toBeTruthy();
    expect(screen.getByRole("group", { description: "It covers every scenario." })).toBe(group);
  });

  it("keeps a CheckboxField's own name and hint", () => {
    const onChange = vi.fn();
    render(() => (
      <SettingsSection title="Sync">
        <CheckboxField label="Sync every day" onCheckedChange={onChange} />
      </SettingsSection>
    ));
    fireEvent.click(screen.getByRole("checkbox", { name: "Sync every day" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("SettingRow names its control from its label", () => {
  it("a number field, with the hint as its description", () => {
    row(() => <ThemedNumberInput name="n" value={() => 6} />, "In months.");
    expect(
      screen.getByRole("spinbutton", { name: "Runway floor", description: "In months." }),
    ).toBeTruthy();
  });

  it("a text field, which a press on the label reaches", () => {
    row(() => <ThemedInput value="" />);
    const field = screen.getByRole("textbox", { name: "Runway floor" });
    expect((screen.getByText("Runway floor") as HTMLLabelElement).control).toBe(field);
  });

  it("a segmented control", () => {
    row(() => (
      <SegmentedControl options={[{ value: "a", label: "A" }]} value="a" onValueChange={() => {}} />
    ));
    expect(screen.getByRole("radiogroup", { name: "Runway floor" })).toBeTruthy();
  });

  it("a drop-down, whose name also says the value", () => {
    row(() => <Dropdown items={[{ id: "a", label: "Six months" }]} value="a" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: /^Runway floor Six months/ })).toBeTruthy();
  });

  it("a Picker, once, with its value and the hint", () => {
    row(
      () => (
        <Picker
          label="Runway floor"
          options={[{ id: "a", label: "Six months" }]}
          picked="a"
          onPick={() => {}}
        />
      ),
      "In months.",
    );
    expect(
      screen.getByRole("button", { name: "Runway floor Six months", description: "In months." }),
    ).toBeTruthy();
    expect(screen.queryByRole("group", { name: "Runway floor" })).toBeNull();
  });

  it("a control that replaces the first one", async () => {
    const [editing, setEditing] = createSignal(false);
    row(() => (
      <Show when={editing()} fallback={<TextBody>6</TextBody>}>
        <ThemedInput value="6" />
      </Show>
    ));
    expect(screen.getByRole("group", { name: "Runway floor" })).toBeTruthy();
    setEditing(true);
    expect(await screen.findByRole("textbox", { name: "Runway floor" })).toBeTruthy();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("describes the control when the hint arrives later, and stops when it goes", () => {
    const [hint, setHint] = createSignal<string | undefined>();
    render(() => (
      <SettingRow label="Runway floor" hint={hint()}>
        <ThemedInput value="" />
      </SettingRow>
    ));
    const field = screen.getByRole("textbox");
    expect(field.hasAttribute("aria-describedby")).toBe(false);
    setHint("In months.");
    expect(screen.getByRole("textbox", { description: "In months." })).toBe(field);
    setHint(undefined);
    expect(field.hasAttribute("aria-describedby")).toBe(false);
  });
});

describe("SettingRow is a named group when it has no field to name", () => {
  it("holds buttons, which keep their own words", () => {
    row(() => <SmallGhostButton>Disconnect</SmallGhostButton>, "Owners only.");
    const group = screen.getByRole("group", { name: "Runway floor" });
    expect(screen.getByRole("group", { description: "Owners only." })).toBe(group);
    expect(within(group).getByRole("button", { name: "Disconnect" })).toBeTruthy();
  });

  it("never takes the name of a control that has one", () => {
    row(() => <Toggle label="Dark" checked={false} />);
    expect(screen.getByRole("group", { name: "Runway floor" })).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Dark" })).toBeTruthy();
  });
});
