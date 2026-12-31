// ============================================
// TaskStatusRow — Composite (Depth 3)
// Tags: shows:status, shows:progress, shows:duration, shows:text, does:hover, data:scalar, role:row
// Composes ClientTag (Depth 2), HatchedProgressBar, Icon, Tooltip, Text and
// Layout variants. One task of the current block in the diddit HUD: a 2px
// left status bar, the kind icon plus its word, the client tag and title,
// who holds it, a progress bar with its percent, and a duration line whose
// hover (and keyboard focus: the Tooltip trigger is a button) gives the exact
// start, updated and due times.
//
// Owns TaskStatusRow.css as the same deliberate Depth-2+ exception ClientTag
// and StatusCard take: the left bar, the per-kind tinting and the dense meta
// line are intrinsic to this row. Every value is a token; the kind rides a
// `data-kind` attribute, never an inline style.
//
// State never by colour alone: each kind has its own word (Done, In progress,
// Not started, Overdue, Blocked) and icon beside the title, and the duration
// line repeats it in words (took / running / overdue / the blocked reason).
// Done rows are muted, doing / overdue / blocked rows are bright.
// Monochrome by default (diddit #4675): the bright kinds share one neutral
// bar; `colored` (or an ancestor's data-sui-color="on") brings back accent /
// warning / danger per kind.
//
// Nothing here animates (the panel owns the bar's fill animation), so there
// is nothing for prefers-reduced-motion to switch off.
//
// Data-only props (the task record, the consumer's slot map, `now`, a clock
// formatter), so no curried variant: the same exemption as ClientTag.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { ClientTag } from "../Badge/ClientTag";
import type { ClientSlot } from "../Badge/clientSlot";
import { Icon, type IconName } from "../Icon/Icon";
import { ClusterRow, GrowBox, TightStack } from "../Layout/variants";
import { HatchedProgressBar } from "../Progress/HatchedProgressBar";
import { Text } from "../Text/Text";
import { colorOptIn } from "../../themes/colorOptIn";
import { Tooltip } from "../Tooltip/Tooltip";
import {
  type TaskKind,
  type TaskStatusRowTask,
  clampPercent,
  durationLine,
  taskKindLabel,
  taskKind,
  timesTooltip,
} from "./taskRowModel";
import "./TaskStatusRow.css";

export interface TaskStatusRowProps {
  task: TaskStatusRowTask;
  /** The consumer's client slug -> colour slot map (see ClientTag). */
  slots?: Readonly<Record<string, ClientSlot>>;
  /** The clock the durations are measured against. Default: the render time;
   *  pass a signal-driven Date for a live row. */
  now?: Date;
  /** Formats the exact times in the hover. Default: locale `h:mm AM`. */
  formatTime?: (d: Date) => string;
  /** Colour the kinds (accent doing, warning overdue, danger blocked) and the client tag. Default: monochrome. */
  colored?: boolean;
}

const KIND_ICON: Record<TaskKind, IconName> = {
  done: "check",
  doing: "hourglass",
  todo: "minus",
  overdue: "clock",
  blocked: "error",
};

const defaultFormatTime = (d: Date): string =>
  d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

/** One current-block task: 2px left status bar, kind icon plus word, client tag and title, who, progress bar with percent, and a duration line whose tooltip gives the exact times. Muted for done, bright for doing. */
export const TaskStatusRow: Component<TaskStatusRowProps> = (props) => {
  const kind = () => taskKind(props.task);
  const now = () => props.now ?? new Date();
  const percent = () => clampPercent(props.task.percent);
  const line = () => durationLine(props.task, now());
  const times = () => timesTooltip(props.task, props.formatTime ?? defaultFormatTime);

  return (
    <TightStack class="sui-task-row" data-kind={attrValue(kind())} {...colorOptIn(props.colored)}>
      <ClusterRow class="sui-task-row__top">
        <ClientTag tag={{ client: props.task.client }} slots={props.slots} />
        <GrowBox>
          <Text as="span" class="sui-task-row__title">
            {props.task.title}
          </Text>
        </GrowBox>
        <Text as="span" class="sui-task-row__kind">
          <Icon name={KIND_ICON[kind()]} size="xs" aria-hidden="true" />
          {taskKindLabel(kind())}
        </Text>
      </ClusterRow>

      <HatchedProgressBar
        class="sui-task-row__bar"
        done={percent()}
        total={100}
        label={`${props.task.title}: ${percent()}%`}
      />

      <ClusterRow class="sui-task-row__meta">
        <Text as="span" class="sui-task-row__who">
          {props.task.who}
        </Text>
        <Tooltip content={times} class="sui-task-row__since">
          <span>{line()}</span>
        </Tooltip>
        <GrowBox />
        <Text as="span" class="sui-task-row__pct">
          {percent()}%
        </Text>
      </ClusterRow>
    </TightStack>
  );
};
