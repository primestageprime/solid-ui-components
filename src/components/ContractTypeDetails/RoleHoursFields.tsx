// ============================================
// RoleHoursFields — Composite (Depth 2)
// Tags: shows:field, shows:number, does:edit, data:list, role:panel
// Owns zero CSS files and zero inline style={}.
//
// The low and high hours one contract takes from each role: a title, a row
// per role with its remove button, and a field that adds a role.
//
// THE ROWS ARE KEYED BY THE ROLE'S NAME, so a row stays mounted while its
// hours move and its fields keep focus. A number field answers when it
// mounts, so `onHours` may repeat the figure the row shows: the page checks.
// ============================================
import { type Component, createMemo, For, Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { find, pluck } from "../../fn";
import { GhostButton, IconOnlyButton } from "../Button";
import { Icon } from "../Icon";
import { ThemedInput } from "../Inputs";
import { ClusterRow, NarrowStack } from "../Layout";
import { Box } from "../Layout/Box";
import { NoteText, TextTitle } from "../Text";
import { WholeNumberInput } from "../ThemedNumberInput";

export const ROLE_HOURS_TITLE = "Hours per contract, by role";
export const ROLE_ADD_LABEL = "New role";

export interface RoleHours {
  readonly role: string;
  readonly low: number;
  readonly high: number;
}

export interface RoleHoursFieldsProps {
  readonly roles: readonly RoleHours[];
  /** One end of a role's range, in hours; undefined while the field is empty. */
  readonly onHours: (
    role: string,
    end: "low" | "high",
    hours: number | undefined,
  ) => void;
  readonly onRemove: (role: string) => void;
  readonly onAdd: (role: string) => void;
  /** True when the page can add a role of this name. */
  readonly canAdd: (role: string) => boolean;
}

export const RoleHoursFields: Component<RoleHoursFieldsProps> = (props) => {
  const [draft, setDraft] = createSignal("");
  const names = createMemo(() => pluck("role", props.roles));
  const hoursOf = (role: string): RoleHours =>
    find((row) => row.role === role, props.roles) ?? { role, low: 0, high: 0 };
  const canAdd = (): boolean => props.canAdd(draft());
  const add = (): void => {
    const role = draft();
    setDraft("");
    props.onAdd(role);
  };
  return (
    <NarrowStack>
      <TextTitle>{ROLE_HOURS_TITLE}</TextTitle>
      <Show when={props.roles.length === 0}>
        <NoteText>
          No roles yet. Add one to see this type on the Capacity tab.
        </NoteText>
      </Show>
      <For each={names()}>
        {(role) => (
          <ClusterRow>
            <WholeNumberInput
              name={`role-${role}-low`}
              label={`${role} low`}
              value={() => hoursOf(role).low}
              onChange={(hours) => props.onHours(role, "low", hours)}
            />
            <WholeNumberInput
              name={`role-${role}-high`}
              label={`${role} high`}
              value={() => hoursOf(role).high}
              onChange={(hours) => props.onHours(role, "high", hours)}
            />
            <IconOnlyButton
              aria-label={`Remove ${role}`}
              title={`Stop counting ${role} hours for this type`}
              onClick={() => props.onRemove(role)}
            >
              <Icon name="trash" />
            </IconOnlyButton>
          </ClusterRow>
        )}
      </For>
      <ClusterRow>
        <Box>
          <ThemedInput
            label={ROLE_ADD_LABEL}
            value={draft()}
            onInput={(event) => setDraft(event.currentTarget.value)}
          />
        </Box>
        <GhostButton
          disabled={!canAdd()}
          title={
            canAdd() ? undefined : "Type a role this type doesn't list yet"
          }
          onClick={add}
        >
          Add role
        </GhostButton>
      </ClusterRow>
    </NarrowStack>
  );
};
