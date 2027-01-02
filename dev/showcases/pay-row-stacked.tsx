// Stacked pay rows — the payroll list on a phone: groups that open, and roles
// with a pay slider on a line of its own. Sample data; every control works.
import { type Component, createMemo, createSignal, For, Show } from "solid-js";
import {
  createRoleLift,
  LaterRolesRow,
  PayRowHeadings,
  PayRowIndent,
  PayRowList,
  RolePeopleDialog,
  RowNameField,
  RowPersonField,
  StackedGroupPayRow,
  StackedRolePayRow,
} from "../../src/components/PayRow";
import { RoundIconButton } from "../../src/components/Button";
import { Icon } from "../../src/components/Icon";
import { Stack } from "../../src/components/Layout/Stack";
import { MutedBody, SectionTitle, TextSublabel } from "../../src/components/Text";
import {
  AXIS,
  type DemoGroup,
  type DemoRole,
  figuresOf,
  groupStats,
  k,
  LATER_ROLES,
  parsePay,
  patchRole,
  roleMenu,
  SAMPLE_GROUPS,
  SAMPLE_ROLES,
} from "./pay-row-stacked.data";

/** One role with one person: the name under the role renames in place. Below it, one with three people. */
const PeopleDemo: Component = () => {
  const [names, setNames] = createSignal<readonly string[]>(["Alice Novak", "Bob Tanaka", ""]);
  const [open, setOpen] = createSignal(true);
  const [naming, setNaming] = createSignal(false);
  const [head, setHead] = createSignal("Grace Lindqvist");
  /** The person whose name is a field now: the head, or one of the three. */
  const [editing, setEditing] = createSignal<"head" | number | null>(null);
  const fieldFor = (who: "head" | number, Field: typeof RowNameField, name: string, save: (next: string) => void) =>
    editing() === who ? (
      <Field
        name={name}
        onSave={(next) => {
          setEditing(null);
          save(next);
        }}
        onCancel={() => setEditing(null)}
      />
    ) : undefined;
  const setName = (at: number, name: string) => setNames(names().map((was, i) => (i === at ? name : was)));
  /** Which of the three stands at `at` among those with a name. */
  const named = () => names().flatMap((name, i) => (name === "" ? [] : [{ name, i }]));
  const pays = [134_000, 122_000, 118_000];
  const range = [105_000, 150_000] as const;
  const shared = { range, axis: AXIS, format: k };
  const mean = pays.reduce((sum, pay) => sum + pay, 0) / pays.length;
  return (
    <PayRowList class="pay-row-phone" levels={1}>
      <StackedRolePayRow
        {...shared}
        name="Head of engineering"
        value={148_000}
        amount={k(148_000)}
        heads={1}
        people={[head()]}
        onRenamePerson={() => setEditing("head")}
        personEditor={fieldFor("head", RowPersonField, head(), setHead)}
      />
      <StackedGroupPayRow
        {...shared}
        name="Engineer"
        value={mean}
        amount={k(mean * pays.length)}
        each={{ amount: k(mean), word: "avg" }}
        heads={pays.length}
        people={open() ? [] : named().map(({ name }) => name)}
        onRenamePerson={(at) => setEditing(named()[at]?.i ?? null)}
        personEditor={open() ? undefined : named().flatMap(({ name, i }) => fieldFor(i, RowPersonField, name, (next) => setName(i, next)) ?? [])[0]}
        expanded={open()}
        onToggle={() => setOpen(!open())}
        menu={[{ id: "names", label: "People's names…" }]}
        onMenu={() => setNaming(true)}
      />
      <Show when={open()}>
        <PayRowIndent>
          <For each={pays}>{(pay, i) => <StackedRolePayRow {...shared} name={names()[i()] || "No name"} onRename={() => setEditing(i())} nameEditor={fieldFor(i(), RowNameField, names()[i()] || "No name", (next) => setName(i(), next))} value={pay} amount={k(pay)} heads={1} />}</For>
        </PayRowIndent>
      </Show>
      <RolePeopleDialog
        open={naming()}
        role="Engineer"
        names={names()}
        onClose={() => setNaming(false)}
        onSubmit={async (next) => {
          setNames(next);
          setNaming(false);
          return { kind: "done" };
        }}
      />
    </PayRowList>
  );
};

/** What to try, one line each. */
const TRY = [
  "Tap a role's name, or Office, to rename it. Enter or a tap elsewhere saves. Escape cancels.",
  "Tap a person's name, under a role or on a row of their own, to rename them the same way.",
  "Press − and +. A head count that changed is underlined.",
  "Press − at 1 to remove a role. Press + to bring it back.",
  "Tap a group's round button, its bar or an empty part of its row to open or close it.",
  "Hold a role's name for half a second, then drag it onto another group.",
  "Open the ⋮ menu on the lowest role. It opens upward when there is no room below.",
  "Tap the last row to see the roles that start later. Pick one to add it.",
] as const;

export const PayRowStackedShowcase: Component = () => {
  const [roles, setRoles] = createSignal<readonly DemoRole[]>(SAMPLE_ROLES);
  const [open, setOpen] = createSignal<readonly string[]>(["field"]);
  const [officeName, setOfficeName] = createSignal("Office");
  const [renaming, setRenaming] = createSignal<string | null>(null);
  /** The name's field for the row being renamed; none for the others. */
  const editorOf = (id: string, name: () => string, save: (name: string) => void) =>
    renaming() === id ? (
      <RowNameField
        name={name()}
        onSave={(next) => {
          setRenaming(null);
          save(next);
        }}
        onCancel={() => setRenaming(null)}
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
        {...figuresOf(role())}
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
          amount={k(stats().mean * stats().heads)}
          each={{ amount: k(stats().mean), word: "avg" }}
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
            <PayRowHeadings
              heads="People"
              amount="Cost"
              actions={
                <RoundIconButton aria-label="Add a role" title="Add a role">
                  <Icon name="plus" size="sm" />
                </RoundIconButton>
              }
            >
              <TextSublabel>{`${k(roles().reduce((sum, r) => sum + r.pay * r.heads, 0))} a year · ${roles().reduce((sum, r) => sum + r.heads, 0)} people`}</TextSublabel>
            </PayRowHeadings>
            <For each={SAMPLE_GROUPS}>{(g) => <Group group={g} />}</For>
            <LaterRolesRow roles={later()} onPick={startNow} />
          </PayRowList>
          <SectionTitle>The people in a role, each with their own pay</SectionTitle>
          <PeopleDemo />
        </Stack>
      </div>
    </div>
  );
};
