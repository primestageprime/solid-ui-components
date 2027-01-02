// Global reset + design tokens. Imported here (not just authored in source) so
// the box-sizing reset and base `body` rules (margin:0, theme background) ship
// in dist/index.css for consumers of `solid-ui-components/index.css`. Without
// this the default 8px body margin shows as a white frame around dark apps.
import "./styles/global.css";

// createSection is used below to reconstruct the legacy HUDSection alias.
import { createSection } from "./components/Section";

// Types
export type { ColorVariant, CornerStyle } from "./types";

// Components
export * from "./components/ActionPill";
export * from "./components/Layout";
export * from "./components/Placeholder";
export * from "./components/Text";
export * from "./components/ResponsiveMoney";
export * from "./components/InlineText";
export * from "./components/Surface";
export * from "./components/Badge";
export * from "./components/BulkActionBar";
export * from "./components/SlotFillBar";
export * from "./components/BatchBar";
export * from "./components/ExtractionBoard";
export * from "./components/Legend";
export * from "./components/LinkedRule";
export * from "./components/StatusLight";
export * from "./components/Dot";
export * from "./components/TruthIndicator";
export * from "./components/QuickFilter";
export * from "./components/MultiSelectFilter";
export * from "./components/FilterBar";
export * from "./components/ChartHeader";
export * from "./components/ChartFrame";
export * from "./components/ProgressFlags";
export * from "./components/ModeSplitButton";
export * from "./components/Sparkline";
export * from "./components/HeartbeatSparkline";
export * from "./components/TrendSparkline";
export * from "./components/DistributionSparkline";
export * from "./components/RateGauge";
export * from "./components/BuilderBoard";
export * from "./components/MarkedSlider";
export * from "./components/MutationSliders";
export * from "./components/PairedMutationSliders";
export * from "./components/GroupedMutationSliders";
export * from "./components/MutationToolbar";
export * from "./components/SettingsSection";
export * from "./components/NumberSettingRow";
export * from "./components/SubmitFieldRow";
export * from "./components/CopyField";
export * from "./components/TypeToConfirm";
export * from "./components/PageStatus";
export * from "./components/ConnectionBar";
export * from "./components/ConfirmListDialog";
export * from "./components/FormDialog";
export * from "./components/NameDialog";
export * from "./components/AccountSection";
export * from "./components/BalanceEditRow";
export * from "./components/LiveHeartbeatTrace";
export * from "./components/ConnectionStatus";
export * from "./components/ConversationTree";
export * from "./components/MessageBubble";
export * from "./components/ParticipantAvatar";
export * from "./components/ParticipantNameLabel";
export * from "./components/ParticipantTimeLabel";
export * from "./components/ThreadGroup";
export * from "./components/LabeledDivider";
export * from "./components/Chart";
export * from "./components/SvgMarks";
export * from "./components/FormulaCaption";
export * from "./components/StackedTimelineChart";
export * from "./components/ChartCanvas";
export * from "./components/Alarm";
export * from "./components/GroupBracket";
export * from "./components/RecentStarred";
export * from "./components/Cell";
export * from "./components/Button";
export * from "./components/ThemePicker";
export * from "./components/TimeDirectionDefault";
export * from "./components/HotkeyButton";
export * from "./components/Fab";
export * from "./components/Card";
export * from "./components/EntityCard";
export * from "./components/SlotCard";
export * from "./components/DataDisplay";
export * from "./components/Feedback";
export * from "./components/Checkbox";
export * from "./components/Icon";
export * from "./components/Inputs";
export * from "./components/FileDropZone";
export * from "./components/Navigation";
export * from "./components/OverflowNav";
export * from "./components/Toggle";
export * from "./components/SegmentedControl";
export * from "./components/GroupedSelector";
export * from "./components/LogLineList";
export * from "./components/ConfiguredViews";
export * from "./components/SettingsTabs";
export * from "./components/Progress";
export * from "./components/ProgressCard";
export * from "./components/Heatmap";
export * from "./components/Treemap";
export * from "./components/HeatStack";
export * from "./components/HeatStream";
export * from "./components/HeatStreamGrid";
export * from "./components/Table";
export * from "./components/TreeTable";
// Data-last functional utilities + typed pipe: namespaced (mirrors `fields`).
// Self-contained, liftable-to-own-package module — see src/fn/README.md.
export * as fn from "./fn";
// The animation algebra: namespaced, because its verbs (create, sort, remove)
// are too common for the root. See src/motion/README.md.
export * as motion from "./motion";
// Fields-as-functions table system: namespaced (columnHelpers still owns the
// bare intCol/textCol/... names until step ③ swaps them out of the barrel).
export * as fields from "./components/Table/fields";
export {
  FieldTable,
  SortableFieldTable,
} from "./components/Table/fields/FieldTable";
export type { FieldTableProps } from "./components/Table/fields/FieldTable";
// EllipsisText: explicit re-export from its committed Table location, so the barrel
// exports it independently of any in-progress DataDisplay refactor. An explicit
// named re-export takes precedence over the `export *` sub-barrels above, so this
// does not collide even while a DataDisplay copy is also (transiently) exported.
export { EllipsisText } from "./components/Table/EllipsisText";
export type { EllipsisTextProps } from "./components/Table/EllipsisText";
// TableSectionHeader: composable table/section header — title + record count on
// one line (space-between). Explicit re-export from its committed location.
export { TableSectionHeader } from "./components/Table/TableSectionHeader";
export type { TableSectionHeaderProps } from "./components/Table/TableSectionHeader";
export * from "./components/PivotGrid";
export * from "./components/ValueMatrix";
export * from "./components/Section";
export * from "./components/Panel";
export * from "./components/ScrollRegion";
export * from "./components/Divider";
export * from "./components/Page";
export * from "./components/Modal";
export * from "./components/BottomSheet";
export * from "./components/Tabs";
export * from "./components/TabbedCard";
export * from "./components/SegmentedTabs";
export * from "./components/Accordion";
export * from "./components/ReplyComposer";
export * from "./components/TabbedSidePanel";
export * from "./components/ButtonGroup";
export * from "./components/List";
export * from "./components/PopoverMenu";
export * from "./components/NotificationCenter";
export * from "./components/Selector";
export * from "./components/TitledTimeRangeHeader";
export * from "./components/DataList";
export * from "./components/MathFormula";
export * from "./components/ProgressCheck";
export * from "./components/BurndownChart";
export * from "./components/SignedAreaChart";
export * from "./components/TargetBarChart";
export * from "./components/SprintSelector";
export * from "./components/DagChart";
export * from "./components/TreeDiffChart";
// SwimlaneChart public API: as of v0.40 the *animated* variant is the
// public default. The underlying static implementation is still
// re-exported as `SwimlaneChartStatic` (and via the
// `./components/SwimlaneChart/SwimlaneChart` path) for internal
// consumers like StatusFlowChart that need synchronous DOM. Props/types
// are intentionally identical, so existing consumers (dside-ui's
// MonitorSwimlane etc.) keep compiling unchanged.
export {
  AnimatedSwimlaneChart as SwimlaneChart,
  createAnimatedSwimlaneChart as createSwimlaneChart,
} from "./components/AnimatedSwimlaneChart";
export type { AnimatedSwimlaneChartDataProps as SwimlaneChartDataProps } from "./components/AnimatedSwimlaneChart";
// Static variant under a distinct public name so the surface doesn't
// collide. Internal callers may also import directly from the folder.
export { SwimlaneChart as SwimlaneChartStatic } from "./components/SwimlaneChart/SwimlaneChart";
// Layout/converter/variants from the SwimlaneChart folder â these are
// component-independent and remain part of the public surface.
export {
  computeSwimlaneLayout,
  LinearFlowSwimlaneChart,
  convertSwimlaneDagInput,
} from "./components/SwimlaneChart";
export type {
  SwimlaneLayoutResult,
  SwimlaneSummary,
  SwimlaneOptions,
  SwimlaneDagInput,
  SwimlaneDagNode,
  SwimlaneDagEdge,
  SwimlaneDagLane,
  SwimlaneStateMachine,
  SwimlaneBucket,
  ConvertedNode,
  ConvertedNodeData,
  ConvertedResult,
} from "./components/SwimlaneChart";
// Animated variant also exported under its original name for callers
// that prefer to be explicit. Curried (data-only); bake overrides with
// createAnimatedSwimlaneChart.
export {
  AnimatedSwimlaneChart,
  createAnimatedSwimlaneChart,
} from "./components/AnimatedSwimlaneChart";
export type { AnimatedSwimlaneChartDataProps } from "./components/AnimatedSwimlaneChart";
// Consumer-facing types for building SwimlaneChart data + custom node cards.
export type { RenderNodeContext } from "./components/AnimatedSwimlaneChart";
// StatusFlowChart. This was `export type { StatusFlowNode }` alone until
// 0.143.0, which meant COMPONENTS.md documented a full component API — props,
// parent effective-status rules, and three "exposed for testing" layout
// helpers — that no consumer could import a single value from. Same class of
// bug as the DateAxis one fixed in 0.142.0 (a named re-export narrower than
// the family barrel), but type-only, so nothing of the value surface arrived.
// The base component stays unexported per the curried-only policy; the
// factory is the entry point.
export { createStatusFlowChart } from "./components/StatusFlowChart";
export type {
  StatusFlowChartDataProps,
  StatusFlowChartOverrides,
  StatusFlowRenderContext,
  StatusFlowNode,
  StatusFlowColumn,
  StatusFlowBreakpoint,
  ColAssignment,
} from "./components/StatusFlowChart";
// Pure layout logic, exported so a consumer can unit-test its own column
// configuration without mounting a chart. COMPONENTS.md has always claimed
// these were available.
export {
  pickVisibleCols,
  assignColumns,
  resolveParentStatuses,
} from "./components/StatusFlowChart";
export * from "./components/DragDrop";
export * from "./components/Duration";
export * from "./components/Dropdown";
export * from "./components/DirtyComboBox";
export * from "./components/SlideReveal";
export * from "./components/HeightReveal";
export * from "./components/ReservedWidth";
export * from "./components/ResizableContainer";
export * from "./components/Tooltip";
export * from "./components/IconLabel";
export * from "./components/Select";
export * from "./components/Combobox";
export * from "./components/ThemedNumberInput";
export * from "./components/Slider";
export * from "./components/CurrencyInput";
export * from "./components/Strips";
export * from "./components/IntervalInput";
export * from "./components/Toast";
export * from "./components/ValueRenderer";
export * from "./components/DiffPair";
export * from "./components/ChangeRenderer";
export * from "./components/CandlestickRenderer";
export * from "./components/DateRangePicker";
// DateAxis re-exports â `Cell` (time-bucket type) collides with the existing
// `Cell` table component at the root surface, so we list each export
// explicitly and alias the type to `DateAxisCell` for root-level consumers.
// Consumers who prefer the bare `Cell` name can still import it from
// `solid-ui-components/dist/components/DateAxis`.
// NOTE: this explicit list is why `DailyDateAxis`, `dayCellContent`,
// `dayCellContext` and `DayCellContext` were unreachable from the root for as
// long as they existed. They were added to
// `src/components/DateAxis/index.ts` and the list here never kept up — an
// `export *` would have carried them automatically. Anything added to the
// DateAxis family barrel must ALSO be added here, or it ships in the tarball
// and cannot be imported.
export {
  DateAxis,
  createDateAxis,
  DailyDateAxis,
  dayCellContent,
  dayCellContext,
} from "./components/DateAxis";
export type {
  DateAxisProps,
  DateAxisOverrides,
  DateAxisDataProps,
  DateAxisCellContext,
  DailyDateAxisProps,
  DayCellContext,
} from "./components/DateAxis";
export type { Cell as DateAxisCell } from "./components/DateAxis";
export {
  dailyCells,
  weeklyCells,
  monthlyCells,
  hourlyCells,
  isSameCalendarDay,
} from "./components/DateAxis";
export * from "./components/ThreePanelLayout";
export * from "./components/Markdown";
export * from "./components/Kbd";
export * from "./components/CodeBlock";
export * from "./components/DayOfMonthPicker";
export * from "./components/DayOfWeekPicker";
export * from "./components/DatePicker";
export * from "./components/SegmentedInput";
export * from "./components/RangeAmountGroup";
export * from "./components/RoleDetailsDialog";
export * from "./components/DialCardStrip";
export * from "./components/FormComposite";
export * from "./components/MonthOfYearPicker";
export * from "./components/BigNumberInput";
export * from "./components/CollapsiblePanel";
export * from "./components/WeekCalendar";
export * from "./components/ActionRow";
export * from "./components/AssigneeChips";
export * from "./components/CashflowChart";
export * from "./components/DnDHierarchySortBar";
export * from "./components/ScrubChart";
export * from "./components/CashflowScrubChart";
export * from "./components/ActualForecastChart";
export * from "./components/GhostLineChart";
export * from "./components/WorkProgressCard";
export * from "./components/TaskStatusRow";
export * from "./components/SplitQueueList";
export * from "./components/BucketQueue";
export * from "./components/GroupedBucketQueue";
export * from "./components/SortableList";
export * from "./components/RankedTable";
export * from "./components/CountFilter";
export * from "./components/WeekBoard";
export * from "./components/AssigneeToggle";
export * from "./components/ServiceHealthDot";
export * from "./components/MutableList";
// ActionList family — the ActionList Depth-3 list and its Depth-2 row. The
// four Depth-1 primitives ship inside existing families: AssigneeIcon via
// ParticipantAvatar, TagPill + StatusChip via Badge; EditableTitle is standalone
// (InlineText is styleless and non-editable, so genuinely different).
export * from "./components/EditableTitle";
export * from "./components/ActionListItem";
export * from "./components/ActionList";
export * from "./components/CensusView";
export * from "./components/Auth";

// Styles - import this in your app: import "solid-ui-components/styles.css"

// Backward compatibility â will be removed in a future version
export { Page as HUDPage } from "./components/Page";
export { Modal as HUDModal } from "./components/Modal";
export { ConfirmationModal as HUDConfirmationModal } from "./components/Modal";
export { Tabs as HUDTabs } from "./components/Tabs";
export { ButtonGroup as HUDButtonGroup } from "./components/ButtonGroup";
export { ListItem as HUDListItem } from "./components/List";
// Section's base component is intentionally unexported on this version (consumers
// use createSection()/curried variants). HUDSection was the old raw default
// Section; recreate it as a default-configured Section so legacy consumers keep
// working. title/subtitle/children remain accepted (not in the overridable set).
export const HUDSection = createSection({});
export { createPanel as createHUDPanel } from "./components/Panel";
export * from "./components/WorkerCard";
export * from "./components/CompletionTimeline";
export * from "./components/LevelsTimeline";
export * from "./components/ThroughputChart";
export * from "./components/BandRail";
export * from "./components/RingChart";
export * from "./components/PivotTreemap";
export * from "./components/AreaFocusGrid";
export * from "./components/ProductGridCard";
export * from "./components/FocusLabelBand";
export * from "./components/ProductGrid";

// Hooks
export * from "./hooks";

// GhostRow — de-emphasized clickable rows (rail children, link rows)
export * from "./components/GhostRow";
export * from "./components/ChannelChart";
export * from "./components/BandedSeriesChart";
export * from "./components/SeriesTile";
export * from "./components/GroupedChipPicker";
export * from "./components/FullscreenBox";
export * from "./components/BalanceReviewChart";
export * from "./components/VarianceStrip";
export * from "./components/VarianceStripChart";
export * from "./components/GapBox";
export * from "./components/PinnedFillColumn";
export * from "./components/StampedRow";
export * from "./components/ClampedText";
export * from "./components/SearchInput";
export * from "./components/ThreeSlotRow";
export * from "./components/UserMenu";
export * from "./components/AppBar";
export * from "./components/StepTimeline";
export * from "./components/RedactedRow";
export * from "./components/BottomTabBar";
export * from "./components/NumberPickGrid";
export * from "./components/PaceProjectionChart";
export * from "./components/PairwiseMatrix";
export * from "./components/TieableRankList";
export * from "./components/MonthDayGrid";
export * from "./components/StepChain";
export * from "./components/PayChain";
export * from "./components/Glyphs";
export * from "./components/PopoverField";
export * from "./components/PickCountPopover";
export * from "./components/ShortcutHelp";
export * from "./components/SlotStackChart";
export * from "./components/WeightedGroupCard";
export * from "./components/FixedCard";
export * from "./components/SignedText";
export * from "./components/ProportionBar";
export * from "./components/StatHeadline";
export * from "./components/BalanceTile";
export * from "./components/RangedSparkline";
export * from "./components/BreakdownRow";
export * from "./components/SubHeader";
export * from "./components/StackedChartFrame";
export * from "./components/FoldingSegmentedControl";
export * from "./components/FolderTab";
export * from "./components/TabTray";
export * from "./components/TooltipIconButton";
export * from "./components/TooltipTable";
export * from "./components/MonthFitGrid";
export * from "./components/MonthHeatCalendar";
export * from "./components/BoardGrid";
export * from "./components/GaugeTilesPanel";
export * from "./components/GaugeTilesLayout";
export * from "./components/PaySlider";
export * from "./components/PayRow";
export * from "./components/UndoRedoControl";
export * from "./components/PageShortcuts";
export * from "./components/ContractTypeCard";
export * from "./components/ContractTypeDetails";
export * from "./components/ChartsTrayLayout";
export * from "./components/ControlCard";
export * from "./components/DatedJumpRow";
export * from "./components/MonthBadgeTable";
export * from "./components/AssetCard";
export * from "./components/DivisionCard";
export * from "./components/ProfitLossBar";
export * from "./components/CalendarDayGrid";
export * from "./components/CountGroup";
export * from "./components/ActivityChip";

// Choreography — compose + sequence animation effects across components
// (collapse/expand/fadeIn/fadeOut/slideDown/rollUp/glowIn/settleIn, step/
// commit/choreograph, and the anim() data-anim spread helper). Public API;
// the implementation lives beside the other animation engines in
// src/internal/animation/.
export {
  anim,
  choreograph,
  step,
  weightedStep,
  commit,
  collapse,
  expand,
  fadeIn,
  fadeOut,
  slideDown,
  rollUp,
  glowIn,
  settleIn,
  DEFAULT_TOTAL_MS,
} from "./internal/animation/choreography";
export type {
  EffectFn,
  EffectInstance,
  Step,
} from "./internal/animation/choreography";

// Theme-switching API — see src/themes/README.md.
export {
  THEMES,
  loadTheme,
  loadBaseline,
  getPersistedTheme,
  persistTheme,
} from "./themes/loader";
export type { ThemeId, ThemeEntry } from "./themes/manifest";
export { STOCK_THEMES } from "./themes/stock";
export type { StockTheme } from "./themes/stock";
// The treatment contract: how a theme draws its surfaces (treatment.ts). A tool
// that writes a theme file (a consumer's theme tuner) states LEGACY_TREATMENT.
export {
  LEGACY_TREATMENT,
  m3Treatment,
  TREATMENT_TOKENS,
} from "./themes/treatment";
export type { Treatment, TreatmentToken } from "./themes/treatment";
// Page structure (2026-12-21): a page is PageShell › RegionGrid › side / main / aside.
export * from "./components/RegionGrid";
export * from "./components/PageShell";
export * from "./components/BrandLink";
export * from "./components/TimeChartStack";
export * from "./components/NavTabs";
export * from "./components/TopBarActions";
export * from "./components/HorizonPicker";
export * from "./components/CashflowChartCard";
export * from "./components/Picker";
export * from "./components/ShortDateRange";
export * from "./components/ListHeader";
export * from "./components/AlsoHere";
export * from "./components/AssemblyTree";
export * from "./components/NamedPair";
export * from "./components/OutcomeCards";
export * from "./components/ChoiceCards";
export * from "./components/CashflowCompareCard";
export * from "./components/FilterBox";
export * from "./components/TableSift";
export * from "./components/ChoiceStacks";
export * from "./components/DatedChoiceCards";
export * from "./components/CategoryMark";
export * from "./components/ScatterChart";
export * from "./components/ColumnChart";
export * from "./components/NotedCard";
export * from "./components/SliderBeside";
export * from "./components/FilePickerButton";
export * from "./components/CenteredPage";
export * from "./components/AnswerLine";
export * from "./components/ArticlePage";
export * from "./components/ReportPage";
export * from "./components/ShareBarList";
export * from "./components/ScenarioOutcomeRow";
export * from "./components/CaptionedField";
export * from "./components/ChipChoice";
export * from "./components/RecordForm";
export * from "./components/ListDetailPanes";
export * from "./components/EntryRow";
export * from "./components/TrendList";
export * from "./components/DescribedChoiceCard";
export * from "./components/PreviewGrid";
export * from "./components/AttentionRing";
export * from "./components/StepTables";
export * from "./components/PaperSheet";
export * from "./components/PrintReport";
export * from "./components/SummaryStep";
export * from "./components/HeadedStep";
export * from "./components/QueueStep";
export * from "./components/TrendFigureRow";
export * from "./components/ProjectionBench";
export * from "./components/KeepClearPopover";
export * from "./components/MonthlyProfitLossChart";
export * from "./components/LetterReport";
// Colour opt-in: monochrome by default, `data-sui-color="on"` for a subtree (diddit #4675).
export { SUI_COLOR_ATTR, colorOptIn, documentColor, setDocumentColor } from "./themes/colorOptIn";
export type { ColorOptInAttrs } from "./themes/colorOptIn";
export * from "./components/ModeLine";
export * from "./components/GestureVocabulary";
export * from "./components/PhraseText";
export * from "./components/FillVessel";
export * from "./components/TargetShareBar";
export * from "./components/SkeletonLine";
export * from "./components/LoadingSection";
export * from "./components/RowSkeleton";
export * from "./components/TableSkeleton";
export * from "./components/CardSkeleton";
export * from "./components/PageSkeleton";
