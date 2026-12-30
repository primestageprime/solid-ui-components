// ============================================
// RecordForm — Composite (Depth 3)
// Tags: shows:panel, shows:text, shows:badge, does:edit, data:scalar, role:container
// Composes Panel, Layout, EditableTitle, Badge, Tooltip and Icon. Zero CSS.
//
// The editor of one stored thing: its name with a pencil, what kind it is, and
// its actions on one line; the fields; and a block beside them. The block sits
// right of the fields when the form is 900px or wider, else under them: the
// form's own width decides, not the window's.
//
// The page puts in the fields and the action buttons. ResultLine reads the
// record back as one sentence, FormSection heads a group of fields, and
// CodeNote shows a record that has no form.
//
// For a form in a dialog use FormDialog.
// ============================================
import { type Component, For, Show, children } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Badge, type BadgeProps } from "../DataList";
import { EditableTitle } from "../EditableTitle";
import { Icon } from "../Icon";
import {
  ClusterRow,
  SpacedStack,
  SpreadWrapRow,
  WrappedClusterRow,
  createBox,
  createRow,
} from "../Layout";
import { SimplePanel } from "../Panel";
import { TextLabel, TextSublabel } from "../Text";
import { Tooltip } from "../Tooltip";

/** From this width of the form, the side block sits beside the fields. */
const SIDE_FROM = "900px";
const SIDE_WIDTH = "240px";
const GAP = "16px";
/** `beside` from SIDE_FROM up, else the whole row: a length far past 100%
 *  under the break and far below zero above it, held between the two. */
const basis = (beside: string): string =>
  `min(100%, max(${beside}, (${SIDE_FROM} - 100%) * 999))`;

const BodyRow = createRow({
  align: "start",
  wrap: true,
  style: { gap: GAP },
});
const FieldsBox = createBox({
  style: {
    flex: `1 1 ${basis(`100% - ${SIDE_WIDTH} - ${GAP}`)}`,
    "min-width": "0",
  },
});
const WholeBox = createBox({ style: { flex: "1 1 100%", "min-width": "0" } });
const SideBox = createBox({
  style: { flex: `0 0 ${basis(SIDE_WIDTH)}`, "min-width": "0" },
});

export interface RecordBadge {
  readonly label: string;
  readonly variant?: BadgeProps["variant"];
  /** What the word means, on hover. */
  readonly tip?: string;
}

export interface RecordFormProps {
  name: string;
  /** Absent, the name is plain text. */
  onRename?: (name: string) => void;
  /** Opens the name for typing, selected: when the form opens on a new
   *  record, and each time this turns true. */
  renameNow?: boolean;
  badges?: readonly RecordBadge[];
  /** The state of the edits, in words, before the actions. */
  state?: string;
  /** The buttons at the end of the first line: the quiet ones, then Save. */
  actions?: JSX.Element;
  /** A block beside the fields. */
  side?: JSX.Element;
  /** The fields. */
  children: JSX.Element;
}

const Pencil: Component = () => (
  <Icon name="edit" size="sm" aria-hidden="true" />
);

const RecordName: Component<
  Pick<RecordFormProps, "name" | "onRename" | "renameNow">
> = (props) => {
  const title = (open: boolean) => (
    <EditableTitle
      title={props.name}
      onChange={props.onRename}
      autoEdit={open}
      mark={props.onRename ? <Pencil /> : undefined}
    />
  );
  return (
    <TextLabel>
      <Show when={props.renameNow} fallback={title(false)}>
        {title(true)}
      </Show>
    </TextLabel>
  );
};

const RecordBadgeMark: Component<{ badge: RecordBadge }> = (props) => (
  <Show
    when={props.badge.tip}
    fallback={<Badge variant={props.badge.variant}>{props.badge.label}</Badge>}
  >
    {(tip) => (
      <Tooltip content={tip()} triggerAs="span">
        <Badge variant={props.badge.variant}>{props.badge.label}</Badge>
      </Tooltip>
    )}
  </Show>
);

export const RecordForm: Component<RecordFormProps> = (props) => {
  // Resolved once: each read of a JSX prop builds it again.
  const side = children(() => props.side);
  return (
    <SimplePanel>
      <SpacedStack>
        <SpreadWrapRow>
          <WrappedClusterRow>
            <RecordName
              name={props.name}
              onRename={props.onRename}
              renameNow={props.renameNow}
            />
            <For each={props.badges}>
              {(badge) => <RecordBadgeMark badge={badge} />}
            </For>
          </WrappedClusterRow>
          <ClusterRow>
            <Show when={props.state}>
              <TextSublabel>{props.state}</TextSublabel>
            </Show>
            {props.actions}
          </ClusterRow>
        </SpreadWrapRow>
        <Show
          when={side() !== undefined}
          fallback={
            <WholeBox>
              <SpacedStack>{props.children}</SpacedStack>
            </WholeBox>
          }
        >
          <BodyRow>
            <FieldsBox>
              <SpacedStack>{props.children}</SpacedStack>
            </FieldsBox>
            <SideBox>{side()}</SideBox>
          </BodyRow>
        </Show>
      </SpacedStack>
    </SimplePanel>
  );
};
