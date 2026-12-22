// Stacked pay rows — the payroll list on a phone: groups that open, and roles
// with a pay slider on a line of its own. Sample data; every control works.
import { type Component, createMemo, createSignal, For, Show } from "solid-js";
import { DialNameInput } from "../../src/components/Inputs";
import {
  createRoleLift,
  LaterRolesRow,
  PayRowIndent,
  PayRowList,
  StackedGroupPayRow,
  StackedRolePayRow,
} from "../../src/components/PayRow";
import { Stack } from "../../src/components/Layout/Stack";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import {
  AXIS,
  type DemoGroup,
  type DemoRole,
  deltaOf,
  groupStats,
  k,
  LATER_ROLES,
  parsePay,
  patchRole,
  roleMenu,
  SAMPLE_GROUPS,
  SAMPLE_ROLES,
} from "./pay-row-stacked.data";

/** What to try, one line each. */
const TRY = [
  "Tap a role's name, or Office, to rename it. Enter or a tap elsewhere saves. Escape cancels.",
  "Press − and +. A head count that changed is underlined.",
  "Press − at 1 to remove a role. Press + to bring it back.",
  "Tap a group's round button, its bar or an empty part of its row to open or close it.",
  "Hold a role's name for half a second, then drag it onto another group.",
  "Open the ⋮ menu on the lowest role. It opens upward when there is no room below.",
  "Tap the last row to see the roles that start later. Pick one to add it.",
] as const;

/** The name's field while it is renamed: Enter or blur saves, Escape cancels. */
const RenameField: Component<{ name: string; onDone: (name: string) => void }> = (p) => {
  let done = false;
  const finish = (name: string) => {
    if (done) return; // the field also loses focus when it leaves the page
    done = true;
    p.onDone(name.trim() || p.name);
  };
  return (
    <DialNameInput
      aria-label={`New name for ${p.name}`}
      value={p.name}
      onBlur={(e) => finish(e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish(e.currentTarget.value);
        if (e.key === "Escape") finish(p.name);
      }}
    />
  );
};

export const PayRowStackedShowcase: Component = () => {
  const [roles, setRoles] = createSignal<readonly DemoRole[]>(SAMPLE_ROLES);
  const [open, setOpen] = createSignal<readonly string[]>(["field"]);
  const [officeName, setOfficeName] = createSignal("Office");
  const [renaming, setRenaming] = createSignal<string | null>(null);
  /** The name's field for the row being renamed; none for the others. */
  const editorOf = (id: string, name: () => string, save: (name: string) => void) =>
    renaming() === id ? (
      <RenameField
        name={name()}
        onDone={(next) => {
          setRenaming(null);
          save(next);
        }}
      />
    ) : undefined;
  const patch = (id: string, change: Partial<DemoRole>) =>
    setRoles(patchRole(roles(), id, change));
  const [later, setLater] = createSignal(LATER_ROLES);
  const moveTo = (roleId: string, group: string) => {
    patch(roleId, { group });
    if (!open().includes(group)) toggle(group);
  };
  const lift = createRoleLift({ onDrop: moveTo });
  /** The demo's answer to a pick: the role joins its group and the group opens. */
  const startNow = (id: string) => {
    const picked = later().find((r) => r.id === id);
    if (!picked) return;
    setLater(later().filter((r) => r.id !== id));
    setRoles([...roles(), picked.role]);
    if (!open().includes(picked.role.group)) toggle(picked.role.group);
  };
  const toggle = (id: string) =>
    setOpen(
      open().includes(id) ? open().filter((x) => x !== id) : [...open(), id],
    );
  const inGroup = (id: string) => roles().filter((r) => r.group === id);

  // Keyed by id, so a change to a role keeps its row (and a drag in progress).
  const Role: Component<{ id: string }> = (p) => {
    const role = createMemo<DemoRole>(
      (last) => roles().find((r) => r.id === p.id) ?? last!,
    );
    return (
      <StackedRolePayRow
        name={role().name}
        value={role().pay}
        saved={role().savedPay}
        range={role().range}
        axis={AXIS}
        format={k}
        step={1000}
        amount={k(role().pay)}
        delta={deltaOf(role())}
        heads={role().heads}
        savedHeads={role().savedHeads}
        changed={
          role().pay !== role().savedPay || role().heads !== role().savedHeads
        }
        struck={role().heads === 0}
        menu={roleMenu(role())}
        onMenu={(id) =>
          id === "reset"
            ? patch(p.id, { pay: role().savedPay, heads: role().savedHeads })
            : moveTo(p.id, id)
        }
        onMove={(pay) => patch(p.id, { pay })}
        onType={(text) => {
          const pay = parsePay(text);
          if (pay !== null) patch(p.id, { pay });
        }}
        onHeads={(heads) => patch(p.id, { heads })}
        onRename={() => setRenaming(p.id)}
        nameEditor={editorOf(p.id, () => role().name, (name) => patch(p.id, { name }))}
        lift={lift.role({ roleId: p.id, groupId: role().group })}
      />
    );
  };

  const Group: Component<{ group: DemoGroup }> = (p) => {
    const stats = () => groupStats(inGroup(p.group.id));
    const isOpen = () => open().includes(p.group.id);
    return (
      <>
        <StackedGroupPayRow
          name={p.group.id === "office" ? officeName() : p.group.name}
          value={stats().mean}
          range={stats().range}
          axis={AXIS}
          format={k}
          amount={k(stats().total)}
          heads={stats().heads}
          savedHeads={stats().savedHeads}
          expanded={isOpen()}
          onToggle={() => toggle(p.group.id)}
          {...(p.group.id === "office" ? { onRename: () => setRenaming("office") } : {})}
          nameEditor={editorOf(p.group.id, officeName, setOfficeName)}
          drop={lift.group(p.group.id)}
        />
        <Show when={isOpen()}>
          <PayRowIndent>
            <For each={inGroup(p.group.id).map((r) => r.id)}>
              {(id) => <Role id={id} />}
            </For>
          </PayRowIndent>
        </Show>
      </>
    );
  };

  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <Stack gap="md">
          <SectionTitle>Payroll list on a phone</SectionTitle>
          <Stack gap="sm">
            <For each={TRY}>{(line) => <MutedBody>{line}</MutedBody>}</For>
          </Stack>
          <PayRowList class="pay-row-phone">
            <For each={SAMPLE_GROUPS}>{(g) => <Group group={g} />}</For>
            <LaterRolesRow roles={later()} onPick={startNow} />
          </PayRowList>
        </Stack>
      </div>
    </div>
  );
};
