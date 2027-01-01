// ============================================
// WORKSHOP BENCH — People and access (roundtuit #1003).
//
// One People section for every multi-user app, in three layers: Sign-in
// (ManagedListSection), Members (invite, role, revoke, delete) and Spaces (the
// same grants with more places). Sync is per app: live, or published at Save.
// The rules are pure, in people-access.model.ts. Library pieces come from the
// package barrel, as a consumer's would.
// ============================================
import { type Component, For, Show, createSignal } from "solid-js";
import {
  ConfirmListDialog,
  EllipsisText,
  EntityCard,
  FormDialog,
  ManagedListSection,
  LargeSheetModal,
  Picker,
  SearchInput,
  SettingRow,
  SettingsSection,
  SmallSegmentedControl,
  SpacedStack,
  SpreadRow,
  ClusterRow,
  FlushDivider,
  SubsectionTitle,
  TextBody,
  TextSublabel,
  TightStack,
  TooltipIconButton,
  type AuthApi,
} from "../../../src";
import { ROLES, SAMPLE, SPACES, TODAY } from "./people-access.fixtures";
import {
  APP,
  type Book,
  type Edit,
  type Rules,
  type People,
  type Person,
  type Sync,
  discard,
  edit,
  open,
  save,
  statusOf,
} from "./people-access.model";

export const meta = { label: "People and access" };

const ALL = "all";
const PLACES = [{ id: APP, label: "Whole app" }, ...SPACES];
const placeName = (id: string) => PLACES.find((p) => p.id === id)?.label ?? id;
const ROLE_OPTIONS = ROLES.map((r) => ({ id: r, label: r }));
const day = (iso: string) => iso.slice(5);
const nameOf = (p: Person) => p.name ?? p.email;

/** The role a card shows: the one in this place, or the widest plus a count. */
const roleText = (s: People, email: string, place: string): string => {
  const grants = s.grants.filter((g) => g.email === email);
  if (place !== ALL) return grants.find((g) => g.scope === place)?.role ?? "";
  const first = grants.find((g) => g.scope === APP) ?? grants[0];
  if (!first) return "";
  return grants.length > 1 ? `${first.role} +${grants.length - 1}` : first.role;
};

const statusText = (p: Person): string =>
  ({
    active: "Active",
    invited: `Invited ${day(p.invited)}`,
    revoked: "Revoked",
  })[statusOf(p)];

// PROMOTE PersonCard: identity and status on top, address and role under them.
// An invited person has no name yet, so the address is the identity.
const PersonCard: Component<{
  person: Person;
  role: string;
  onClick: () => void;
}> = (props) => (
  <EntityCard
    identifier={nameOf(props.person)}
    status={statusText(props.person)}
    timing={
      <EllipsisText tooltip={props.person.email}>
        {props.person.name ? props.person.email : "No name yet"}
      </EllipsisText>
    }
    counts={props.role}
    muted={statusOf(props.person) === "revoked"}
    onClick={props.onClick}
  />
);

// PROMOTE PersonDetail: who they are, how active, their places, and the actions.
const PersonDetail: Component<{
  people: People;
  person: Person;
  spaces: boolean;
  refused: string;
  onEdit: (e: Edit) => void;
  onDelete: () => void;
}> = (props) => {
  const email = () => props.person.email;
  const grants = () =>
    props.people.grants.filter(
      (g) => g.email === email() && (props.spaces || g.scope === APP),
    );
  const missing = () =>
    PLACES.filter(
      (p) => props.spaces && !grants().some((g) => g.scope === p.id),
    );
  return (
    <SpacedStack>
      <TightStack>
        <SpreadRow>
          <TextBody>{email()}</TextBody>
          <TextSublabel>{statusText(props.person)}</TextSublabel>
        </SpreadRow>
        <SpreadRow>
          <TextSublabel>
            {props.person.joined
              ? `Joined ${props.person.joined}`
              : "Not joined"}
          </TextSublabel>
          <TextSublabel>
            {props.person.lastActive
              ? `Last active ${props.person.lastActive}`
              : "Never active"}
          </TextSublabel>
        </SpreadRow>
      </TightStack>
      <TightStack>
        <For each={grants().map((g) => g.scope)}>
          {(scope) => (
            <SpreadRow>
              <TextBody>{placeName(scope)}</TextBody>
              <ClusterRow>
                <Picker
                  label={`Role in ${placeName(scope)}`}
                  options={ROLE_OPTIONS}
                  picked={grants().find((g) => g.scope === scope)?.role ?? null}
                  onPick={(role) =>
                    props.onEdit({ kind: "role", email: email(), scope, role })
                  }
                />
                <Show when={props.spaces && grants().length > 1}>
                  <TooltipIconButton
                    icon="minus"
                    label={`Remove from ${placeName(scope)}`}
                    onClick={() =>
                      props.onEdit({ kind: "leave", email: email(), scope })
                    }
                  />
                </Show>
              </ClusterRow>
            </SpreadRow>
          )}
        </For>
        <Show when={missing().length > 0}>
          <Picker
            label="Add to a space"
            placeholder="Add to…"
            options={missing()}
            picked={null}
            onPick={(scope) =>
              props.onEdit({
                kind: "role",
                email: email(),
                scope,
                role: ROLES[ROLES.length - 1],
              })
            }
          />
        </Show>
      </TightStack>
      <Show when={props.refused}>
        <TextSublabel role="alert">{props.refused}</TextSublabel>
      </Show>
      <SpreadRow>
        <ClusterRow>
          <Show when={statusOf(props.person) === "invited"}>
            <TooltipIconButton
              icon="refresh"
              label="Send the invite again"
              onClick={() =>
                props.onEdit({ kind: "resend", email: email(), at: TODAY })
              }
            />
            <TooltipIconButton
              icon="log-in"
              label="Prototype only: accept the invite"
              onClick={() =>
                props.onEdit({ kind: "accept", email: email(), at: TODAY })
              }
            />
          </Show>
          <Show
            when={statusOf(props.person) === "revoked"}
            fallback={
              <TooltipIconButton
                icon="lock"
                label="Revoke access"
                onClick={() =>
                  props.onEdit({ kind: "revoke", email: email(), at: TODAY })
                }
              />
            }
          >
            <TooltipIconButton
              icon="lock-open"
              label="Restore access"
              onClick={() => props.onEdit({ kind: "restore", email: email() })}
            />
          </Show>
        </ClusterRow>
        <TooltipIconButton
          icon="trash"
          label={
            statusOf(props.person) === "invited"
              ? "Cancel the invite"
              : "Delete"
          }
          onClick={props.onDelete}
        />
      </SpreadRow>
    </SpacedStack>
  );
};

// PROMOTE PeopleSection: the composite an app installs. It takes the app's
// people, whether Spaces is on, and one callback for every change.
const PeopleSection: Component<{
  people: People;
  spaces: boolean;
  /** Applies the change; returns why not, or "". */
  onEdit: (e: Edit) => string;
  /** Present while a change waits to be saved. */
  pending?: { onSave: () => void; onDiscard: () => void };
}> = (props) => {
  const [words, setWords] = createSignal("");
  const [place, setPlace] = createSignal(ALL);
  const [openEmail, setOpenEmail] = createSignal<string | null>(null);
  const [deleting, setDeleting] = createSignal<string | null>(null);
  const [inviting, setInviting] = createSignal(false);
  const [refused, setRefused] = createSignal("");
  const show = (email: string | null) => {
    setRefused("");
    setOpenEmail(email);
  };

  const shownPlace = () => (props.spaces ? place() : ALL);
  const inPlace = (p: Person) =>
    props.people.grants.some(
      (g) =>
        g.email === p.email &&
        (shownPlace() === ALL
          ? props.spaces || g.scope === APP
          : g.scope === shownPlace()),
    );
  const shown = () => {
    const q = words().trim().toLowerCase();
    return props.people.people
      .filter(
        (p) =>
          inPlace(p) && `${p.name ?? ""} ${p.email}`.toLowerCase().includes(q),
      )
      .map((p) => p.email);
  };
  const person = (email: string) =>
    props.people.people.find((p) => p.email === email);
  const cardRole = (email: string) =>
    roleText(props.people, email, props.spaces ? shownPlace() : APP);
  const opened = () => person(openEmail() ?? "");

  return (
    <TightStack>
      <SpreadRow>
        <SubsectionTitle>People</SubsectionTitle>
        <ClusterRow>
          <Show when={props.pending}>
            {(pending) => (
              <>
                <TextSublabel>Not saved</TextSublabel>
                <TooltipIconButton
                  icon="undo"
                  label="Discard changes"
                  onClick={pending().onDiscard}
                />
                <TooltipIconButton
                  icon="check"
                  label="Save changes"
                  onClick={pending().onSave}
                />
              </>
            )}
          </Show>
          <TooltipIconButton
            icon="plus"
            label="Invite by email"
            onClick={() => setInviting(true)}
          />
        </ClusterRow>
      </SpreadRow>
      <Show when={props.spaces}>
        <Picker
          label="Space"
          options={[{ id: ALL, label: "Every space" }, ...PLACES]}
          picked={place()}
          onPick={setPlace}
        />
      </Show>
      <SearchInput
        value={words()}
        onInput={(e) => setWords(e.currentTarget.value)}
        onClear={() => setWords("")}
        placeholder="Filter people"
        aria-label="Filter people"
      />
      <For each={shown()}>
        {(email) => (
          <Show when={person(email)}>
            {(p) => (
              <TightStack>
                <PersonCard
                  person={p()}
                  role={cardRole(email)}
                  onClick={() => show(email)}
                />
                <FlushDivider aria-hidden="true" />
              </TightStack>
            )}
          </Show>
        )}
      </For>
      <Show when={shown().length === 0}>
        <TextSublabel>Nobody matches</TextSublabel>
      </Show>

      <LargeSheetModal
        open={opened() !== undefined && deleting() === null}
        onClose={() => show(null)}
        title={opened() ? nameOf(opened()!) : ""}
      >
        <Show when={opened()}>
          {(p) => (
            <PersonDetail
              people={props.people}
              person={p()}
              spaces={props.spaces}
              refused={refused()}
              onEdit={(e) => setRefused(props.onEdit(e))}
              onDelete={() => setDeleting(p().email)}
            />
          )}
        </Show>
      </LargeSheetModal>

      <ConfirmListDialog
        open={deleting() !== null}
        title={`Delete ${deleting() ?? ""}`}
        groups={[
          {
            title: "Loses",
            lines: props.people.grants
              .filter(
                (g) =>
                  g.email === deleting() && (props.spaces || g.scope === APP),
              )
              .map((g) => `${placeName(g.scope)}: ${g.role}`),
          },
        ]}
        action="Delete"
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          const refused = props.onEdit({ kind: "delete", email: deleting()! });
          if (refused)
            return Promise.resolve({
              kind: "refused" as const,
              reason: refused,
            });
          setDeleting(null);
          show(null);
          return Promise.resolve({ kind: "done" as const });
        }}
      />

      <FormDialog
        open={inviting()}
        title="Invite by email"
        action="Invite"
        fields={{
          email: { kind: "text", label: "Email" },
          role: {
            kind: "choice",
            label: "Role",
            options: ROLE_OPTIONS,
            start: ROLES[ROLES.length - 1],
          },
          place: {
            kind: "choice",
            label: "Space",
            options: PLACES,
            start: shownPlace() === ALL ? APP : shownPlace(),
            when: () => props.spaces,
          },
        }}
        onClose={() => setInviting(false)}
        onSubmit={(v) => {
          const refused = props.onEdit({
            kind: "invite",
            email: v.email,
            role: v.role,
            scope: (props.spaces && v.place) || APP,
            at: TODAY,
          });
          if (refused)
            return Promise.resolve({
              kind: "refused" as const,
              reason: refused,
            });
          setInviting(false);
          return Promise.resolve({ kind: "done" as const });
        }}
      />
    </TightStack>
  );
};

// A stand-in for the app's Auth0 client, so the Sign-in layer can be shown.
const DEMO_AUTH: AuthApi = {
  getAuth0User: async () => ({
    sub: "google-oauth2|1",
    name: "Dana Ortiz",
    email: "dana@acme.co",
  }),
  logout: async () => {},
  getMyIdentities: async () => [
    {
      provider: "google-oauth2",
      user_id: "1",
      connection: "google-oauth2",
      isSocial: true,
    },
  ],
  linkAnotherMethod: async () => [],
  unlinkMethod: async () => [],
  getUnlinkedSiblingHint: async () => null,
  connections: () => [
    { connection: "google-oauth2", label: "Google" },
    { connection: "Username-Password-Authentication", label: "Password" },
  ],
  connectionLabel: (c) => (c === "google-oauth2" ? "Google" : "Password"),
};

const PeopleAccessBench: Component = () => {
  const [book, setBook] = createSignal<Book>(open(SAMPLE));
  const [modules, setModules] = createSignal("spaces");
  const [sync, setSync] = createSignal<Sync>("live");
  const rules = (): Rules => ({
    roles: ROLES,
    places: modules() === "spaces" ? PLACES : PLACES.slice(0, 1),
  });

  const change = (e: Edit): string => {
    const result = edit(rules(), sync(), book(), e);
    if (result.ok) setBook(result.value);
    return result.ok ? "" : result.refused;
  };
  const pickSync = (next: string) => {
    setBook(save(book()));
    setSync(next as Sync);
  };
  const pending = () =>
    book().saved === book().draft
      ? undefined
      : {
          onSave: () => setBook(save(book())),
          onDiscard: () => setBook(discard(book())),
        };

  return (
    <SpacedStack>
      <SettingsSection title="Prototype: what this app turns on">
        <SettingRow label="Modules">
          <SmallSegmentedControl
            options={[
              { value: "signin", label: "Sign-in" },
              { value: "members", label: "Members" },
              { value: "spaces", label: "+ Spaces" },
            ]}
            value={modules()}
            onValueChange={setModules}
          />
        </SettingRow>
        <SettingRow label="Changes show">
          <SmallSegmentedControl
            options={[
              { value: "live", label: "Live" },
              { value: "save", label: "On save" },
            ]}
            value={sync()}
            onValueChange={pickSync}
          />
        </SettingRow>
      </SettingsSection>

      <Show when={modules() !== "signin"}>
        <PeopleSection
          people={book().draft}
          spaces={modules() === "spaces"}
          onEdit={change}
          pending={pending()}
        />

        <SettingsSection title="Prototype: what another person sees">
          <For each={book().saved.people}>
            {(p) => (
              <SpreadRow>
                <TextSublabel>{nameOf(p)}</TextSublabel>
                <TextSublabel>
                  {`${statusText(p)} · ${roleText(book().saved, p.email, modules() === "spaces" ? ALL : APP)}`}
                </TextSublabel>
              </SpreadRow>
            )}
          </For>
        </SettingsSection>
      </Show>

      <ManagedListSection auth={DEMO_AUTH} mergeBeforeLink={async () => {}} />
    </SpacedStack>
  );
};

export default PeopleAccessBench;
