// Stacked pay rows — the payroll list on a phone: groups that open, and roles
// with a pay slider on a line of its own. Sample data; every control works.
import { type Component, createMemo, createSignal, For, Show } from "solid-js";
import {
  LaterRolesRow,
  PayRowIndent,
  PayRowList,
  StackedGroupPayRow,
  StackedRolePayRow,
} from "../../src/components/PayRow";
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

export const PayRowStackedShowcase: Component = () => {
  const [roles, setRoles] = createSignal<readonly DemoRole[]>(SAMPLE_ROLES);
  const [open, setOpen] = createSignal<readonly string[]>(["field"]);
  const [officeName, setOfficeName] = createSignal("Office");
  const patch = (id: string, change: Partial<DemoRole>) =>
    setRoles(patchRole(roles(), id, change));
  const [later, setLater] = createSignal(LATER_ROLES);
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
          patch(
            p.id,
            id === "reset"
              ? { pay: role().savedPay, heads: role().savedHeads }
              : { group: id },
          )
        }
        onMove={(pay) => patch(p.id, { pay })}
        onType={(text) => {
          const pay = parsePay(text);
          if (pay !== null) patch(p.id, { pay });
        }}
        onHeads={(heads) => patch(p.id, { heads })}
        onRename={() =>
          patch(p.id, {
            name: role().name.endsWith(" *")
              ? role().name.slice(0, -2)
              : `${role().name} *`,
          })
        }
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
          {...(p.group.id === "office" ? { onRename: () => setOfficeName(officeName() === "Office" ? "Office staff" : "Office") } : {})}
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
        <SectionTitle>StackedGroupPayRow · StackedRolePayRow</SectionTitle>
        <MutedBody>
          The payroll list at a phone's width. Step the heads: a count that
          differs from the saved one is underlined. − at 1 removes a role, and + brings it back.
          A group opens from its round button, its bar or an empty part of its row. The Office name renames; the other group names toggle.
        </MutedBody>
        <PayRowList class="pay-row-phone">
          <For each={SAMPLE_GROUPS}>{(g) => <Group group={g} />}</For>
          <LaterRolesRow roles={later()} onPick={startNow} />
        </PayRowList>
      </div>
    </div>
  );
};
