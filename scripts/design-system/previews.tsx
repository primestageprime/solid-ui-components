// ============================================
// Design-system previews — one static rendition per component family.
//
// scripts/design-system/build.mjs server-renders each entry below with
// solid-js/web renderToString and writes the markup to
// design-system/components/<name>/preview.html. The previews are STATIC: no
// script runs in them, so they show appearance only, never behaviour.
//
// Each entry renders ONE family through its PUBLIC curried variants (the
// names a consumer imports from the package root), never a base component or
// a create* factory. Props come from the family's dev/showcases/ file.
// To add a family: add an entry here, then run `npm run design-system`.
// ============================================
import type { JSX } from "solid-js";
import { renderToString } from "solid-js/web";
import {
  DefaultButton,
  PrimaryButton,
  SecondaryButton,
  DangerButton,
  WarningButton,
  GhostButton,
  OutlinedButton,
  SmallButton,
  SmallPrimaryButton,
  LargePrimaryButton,
  SegmentedControl,
  Checkbox,
  InfoAlert,
  WarningAlert,
  SuccessAlert,
  DangerAlert,
  SmallStatusLight,
  MdStatusLight,
  Divider,
  DashedDivider,
  TextValue,
  TextLabel,
  TextTitle,
  TextBody,
  TextUnits,
  TextSublabel,
} from "../../src/index";

export interface PreviewEntry {
  /** Family name: the folder under design-system/components/. */
  readonly name: string;
  /** The public exports the preview renders, in order. */
  readonly names: readonly string[];
  /** Section in the design-system component table. */
  readonly group: string;
  /** Row height in px for the preview frame. */
  readonly height: number;
  /** One line: the public names the preview shows. */
  readonly subtitle: string;
  /** Source folder of the family, for the guideline README. */
  readonly source: string;
  readonly render: () => JSX.Element;
}

const row = (children: JSX.Element) => (
  <div
    style={{
      display: "flex",
      gap: "12px",
      "align-items": "center",
      "flex-wrap": "wrap",
    }}
  >
    {children}
  </div>
);

const column = (children: JSX.Element) => (
  <div style={{ display: "flex", "flex-direction": "column", gap: "8px" }}>
    {children}
  </div>
);

const noop = () => {};

export const PREVIEWS: readonly PreviewEntry[] = [
  {
    name: "Button",
    names: ["DefaultButton","PrimaryButton","SecondaryButton","DangerButton","WarningButton","GhostButton","OutlinedButton","SmallButton","SmallPrimaryButton","LargePrimaryButton"],
    group: "Actions",
    height: 120,
    subtitle:
      "DefaultButton, PrimaryButton, SecondaryButton, DangerButton, WarningButton, GhostButton, OutlinedButton; Small / Large",
    source: "src/components/Button",
    render: () =>
      column(
        <>
          {row(
            <>
              <DefaultButton>Default</DefaultButton>
              <PrimaryButton>Primary</PrimaryButton>
              <SecondaryButton>Secondary</SecondaryButton>
              <DangerButton>Danger</DangerButton>
              <WarningButton>Warning</WarningButton>
              <GhostButton>Ghost</GhostButton>
              <OutlinedButton>Outlined</OutlinedButton>
            </>,
          )}
          {row(
            <>
              <SmallButton>SmallButton</SmallButton>
              <SmallPrimaryButton>SmallPrimaryButton</SmallPrimaryButton>
              <LargePrimaryButton>LargePrimaryButton</LargePrimaryButton>
            </>,
          )}
        </>,
      ),
  },
  {
    name: "SegmentedControl",
    names: ["SegmentedControl"],
    group: "Actions",
    height: 72,
    subtitle: "four options, one selected, one disabled",
    source: "src/components/SegmentedControl",
    render: () => (
      <SegmentedControl
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "year", label: "Year", disabled: true },
        ]}
        value="week"
        onValueChange={noop}
      />
    ),
  },
  {
    name: "Checkbox",
    names: ["Checkbox"],
    group: "Inputs",
    height: 96,
    subtitle: "3 sizes unchecked; accent / primary / success / danger checked",
    source: "src/components/Checkbox",
    render: () =>
      column(
        <>
          {row(
            <>
              <Checkbox
                size="sm"
                label="Small"
                checked={false}
                onCheckedChange={noop}
              />
              <Checkbox
                size="md"
                label="Medium"
                checked={false}
                onCheckedChange={noop}
              />
              <Checkbox
                size="lg"
                label="Large"
                checked={false}
                onCheckedChange={noop}
              />
            </>,
          )}
          {row(
            <>
              <Checkbox label="Accent" checked onCheckedChange={noop} />
              <Checkbox
                color="primary"
                label="Primary"
                checked
                onCheckedChange={noop}
              />
              <Checkbox
                color="success"
                label="Success"
                checked
                onCheckedChange={noop}
              />
              <Checkbox
                color="danger"
                label="Danger"
                checked
                onCheckedChange={noop}
              />
            </>,
          )}
        </>,
      ),
  },
  {
    name: "AlertBox",
    names: ["InfoAlert","WarningAlert","SuccessAlert","DangerAlert"],
    group: "Feedback",
    height: 280,
    subtitle:
      "InfoAlert, WarningAlert (with action), SuccessAlert, DangerAlert",
    source: "src/components/Feedback",
    render: () =>
      column(
        <>
          <InfoAlert
            title="Information"
            description="This is an informational message."
          />
          <WarningAlert
            title="Pending Review"
            description="This item requires review and approval before proceeding."
            action={<SmallPrimaryButton>Approve</SmallPrimaryButton>}
          />
          <SuccessAlert
            title="Complete"
            description="All checks have passed successfully."
          />
          <DangerAlert
            title="Failed"
            description="The import stopped at row 42."
          />
        </>,
      ),
  },
  {
    name: "StatusLight",
    names: ["MdStatusLight","SmallStatusLight"],
    group: "Feedback",
    height: 64,
    subtitle:
      "MdStatusLight success / warning / danger / info / idle; SmallStatusLight",
    source: "src/components/StatusLight",
    render: () =>
      row(
        <>
          <MdStatusLight variant="success" />
          <MdStatusLight variant="warning" />
          <MdStatusLight variant="danger" />
          <MdStatusLight variant="info" />
          <MdStatusLight variant="idle" />
          <SmallStatusLight variant="success" />
        </>,
      ),
  },
  {
    name: "Divider",
    names: ["Divider","DashedDivider"],
    group: "Layout",
    height: 120,
    subtitle: "Divider, DashedDivider",
    source: "src/components/Divider",
    render: () =>
      column(
        <>
          <TextBody>Content above</TextBody>
          <Divider />
          <TextBody>Between</TextBody>
          <DashedDivider />
          <TextBody>Content below</TextBody>
        </>,
      ),
  },
  {
    name: "Text",
    names: ["TextValue","TextLabel","TextTitle","TextBody","TextUnits","TextSublabel"],
    group: "Typography",
    height: 200,
    subtitle:
      "TextValue, TextLabel, TextTitle, TextBody, TextUnits, TextSublabel",
    source: "src/components/Text",
    render: () =>
      column(
        <>
          <TextValue>1,284.5</TextValue>
          <TextLabel>TextLabel: section heading</TextLabel>
          <TextTitle>TextTitle: card or row heading</TextTitle>
          <TextBody>TextBody: running text in secondary ink.</TextBody>
          <TextUnits>TextUnits: kWh, ms, %</TextUnits>
          <TextSublabel>TextSublabel: metadata in muted ink</TextSublabel>
        </>,
      ),
  },
];

/** Render every preview to an HTML string, keyed by family name. */
export const renderAll = (): Record<string, string> =>
  Object.fromEntries(
    PREVIEWS.map((p) => [p.name, renderToString(() => p.render())]),
  );
