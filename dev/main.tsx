/* @refresh reload */
import "solid-devtools";
import { render, Dynamic } from "solid-js/web";
import {
  createSignal,
  createMemo,
  For,
  Show,
  type Component,
  onMount,
  onCleanup,
} from "solid-js";
import "../src/styles/global.css";
import "./main.css";
import { THEMES } from "./load-theme";
import { ThemeSwitcher } from "./theme-switcher";
import { Sandbox } from "./sandbox";
import { LayoutsGallery } from "./layouts-gallery";
import { HealthView } from "./health-view";
import { Icon } from "../src/components/Icon";
import { TagPill, type PillStats } from "./tag-pill";

// Atomic
import { BaseTableShowcase } from "./showcases/base-table";
import { TreeTableShowcase } from "./showcases/tree-table";
import { TableFieldsShowcase } from "./showcases/table-fields";
import { ValueMatrixShowcase } from "./showcases/value-matrix";
import { ButtonShowcase } from "./showcases/button";
import { DnDHierarchySortBarShowcase } from "./showcases/dnd-hierarchy-sort-bar";
import { FabShowcase } from "./showcases/fab";
import { CandlestickRendererShowcase } from "./showcases/candlestick-renderer";
import { CellRendererShowcase } from "./showcases/cell-renderers";
import { GapCellShowcase } from "./showcases/gap-cell";
import { ComboboxShowcase } from "./showcases/combobox";
import { DagChartShowcase } from "./showcases/dag-chart";
import { TreeDiffChartShowcase } from "./showcases/tree-diff-chart";
import { DateAxisShowcase } from "./showcases/date-axis";
import { ScrubChartShowcase } from "./showcases/scrub-chart";
import { CashflowScrubChartShowcase } from "./showcases/cashflow-scrub-chart";
import { ActualForecastChartShowcase } from "./showcases/actual-forecast-chart";
import { ChartShellShowcase } from "./showcases/chart-shell";
import { SwimlaneChartShowcase } from "./showcases/swimlane-chart";
import { DataTableContainerShowcase } from "./showcases/data-table-container";
import { DigitRollerShowcase } from "./showcases/digit-roller";
import { DividerShowcase } from "./showcases/divider";
import { GhostRowShowcase } from "./showcases/ghost-row";
import { NestedListShowcase } from "./showcases/nested-list";
import { DotchartShowcase } from "./showcases/dotchart";
import { HeatmapShowcase } from "./showcases/heatmap";
import { HeatStreamShowcase } from "./showcases/heatstream";
import { HeatStackShowcase } from "./showcases/heatstack";
import { ButtonGroupShowcase } from "./showcases/hud-button-group";
import { ListShowcase } from "./showcases/hud-list";
import { ModalShowcase } from "./showcases/hud-modal";
import { BottomSheetShowcase } from "./showcases/bottom-sheet";
import { PageShowcase } from "./showcases/hud-page";
import { PanelShowcase } from "./showcases/hud-panel";
import { AccentSectionShowcase } from "./showcases/hud-section";
import { TabsShowcase } from "./showcases/hud-tabs";
import { TabbedSidePanelShowcase } from "./showcases/tabbed-side-panel";
import { ToggleShowcase } from "./showcases/hud-toggle";
import { SegmentedControlShowcase } from "./showcases/segmented-control";
import { IconShowcase } from "./showcases/icon";
import { InputsShowcase } from "./showcases/inputs";
import { MathFormulaShowcase } from "./showcases/math-formula";
import { NavItemShowcase } from "./showcases/nav-item";
import { ProgressBarShowcase } from "./showcases/progress-bar";
import { AsyncProgressShowcase } from "./showcases/async-progress";
import { MarkdownEditorShowcase } from "./showcases/markdown-editor";
import { RangeAmountGroupShowcase } from "./showcases/range-amount-group";
import { RoleDetailsDialogShowcase } from "./showcases/role-details-dialog";
import { InlineChartErrorOverlayShowcase } from "./showcases/inline-chart-error-overlay";
import { ScrollRegionShowcase } from "./showcases/scroll-region";
import { SectionShowcase } from "./showcases/section";
import { SelectShowcase } from "./showcases/select";
import { SidebarSelectorShowcase } from "./showcases/sidebar-selector";
import { StatsTableShowcase } from "./showcases/stats-table";
import { StatusBadgeShowcase } from "./showcases/status-badge";
import { TextShowcase } from "./showcases/text";
import { ThemedNumberInputShowcase } from "./showcases/themed-number-input";
import { ThemePickerShowcase } from "./showcases/theme-picker";
import { TimeDirectionDefaultShowcase } from "./showcases/time-direction-default";
import { CurrencyInputShowcase } from "./showcases/currency-input";
import { StripsShowcase } from "./showcases/strips";
import { PayrollStripsShowcase } from "./showcases/payroll-strips";
import { IntervalInputShowcase } from "./showcases/interval-input";
import { DirtyComboBoxShowcase } from "./showcases/dirty-combo-box";
import { SlideRevealShowcase } from "./showcases/slide-reveal";
import { CollapsibleShowcase } from "./showcases/collapsible";
import { ReservedWidthShowcase } from "./showcases/reserved-width";
import { TruthIndicatorShowcase } from "./showcases/truth-indicator";
import { QuickFilterAtomShowcase } from "./showcases/quickfilter-atom";
import { AppShellShowcase } from "./showcases/app-shell";
import { DurationShowcase } from "./showcases/duration";
import { SlotFillBarShowcase } from "./showcases/slot-fill-bar";
import { ProductGridShowcase } from "./showcases/product-grid";
import { LegendShowcase } from "./showcases/legend";
import { StatusLightShowcase } from "./showcases/status-light";
import { DropdownShowcase } from "./showcases/dropdown";
import { PopoverMenuShowcase } from "./showcases/popover-menu";
import { NotificationOverDialogDemo } from "./showcases/notification-over-dialog";
import { NotificationCenterShowcase } from "./showcases/notification-center";
import { ProgressCheckShowcase } from "./showcases/progress-check";
import { SprintSelectorShowcase } from "./showcases/sprint-selector";
import { WorkerCardShowcase } from "./showcases/worker-card";
import { WorkProgressCardShowcase } from "./showcases/work-progress-card";
import { StatusCardShowcase } from "./showcases/status-card";
import { CheckboxShowcase } from "./showcases/checkbox";
import { MultiSelectFilterShowcase } from "./showcases/multi-select-filter";
import { PickersShowcase } from "./showcases/pickers";
import { SplitQueueListShowcase } from "./showcases/split-queue-list";
import { BucketQueueShowcase } from "./showcases/bucket-queue";
import { GroupedBucketQueueShowcase } from "./showcases/grouped-bucket-queue";
import { SortableListShowcase } from "./showcases/sortable-list";
import { CountFilterShowcase } from "./showcases/count-filter";
import { WeekBoardShowcase } from "./showcases/week-board";
import { RankedTableShowcase } from "./showcases/ranked-table";
import { AssigneeToggleShowcase } from "./showcases/assignee-toggle";
import { ActionListShowcase } from "./showcases/action-list";
import { MutableListShowcase } from "./showcases/mutable-list";
import { RecentStarredShowcase } from "./showcases/recent-starred";
import { IconLabelShowcase } from "./showcases/icon-label";
import { QuadrantGridShowcase } from "./showcases/quadrant-grid";
import { RingChartShowcase } from "./showcases/ring-chart";
import { ChartHeaderShowcase } from "./showcases/chart-header";
import { ChartFrameShowcase } from "./showcases/chart-frame";
import { SparklineShowcase } from "./showcases/sparkline";
import { TrendSparklineShowcase } from "./showcases/trend-sparkline";
import { DistributionSparklineShowcase } from "./showcases/distribution-sparkline";
import { RateGaugeShowcase } from "./showcases/rate-gauge";
import { ProgressFlagsShowcase } from "./showcases/progress-flags";
import { SvgMarksShowcase } from "./showcases/svg-marks";
import { SpanLanesShowcase } from "./showcases/span-lanes";
import { FormulaCaptionShowcase } from "./showcases/formula-caption";
import { ModeSplitButtonShowcase } from "./showcases/mode-split-button";
import { MutationToolbarShowcase } from "./showcases/mutation-toolbar";
import { StackedTimelineChartShowcase } from "./showcases/stacked-timeline-chart";
import { HighWaterMarkShowcase } from "./showcases/high-water-mark";
import { HotkeyScopeShowcase } from "./showcases/hotkey-scope";
import { MotionShowcase } from "./showcases/motion";
import { ThroughputChartShowcase } from "./showcases/throughput-chart";
import { BandRailShowcase } from "./showcases/band-rail";
import { MarkedSliderShowcase } from "./showcases/marked-slider";
import { MutationSlidersShowcase } from "./showcases/mutation-sliders";
import { DialCardStripShowcase } from "./showcases/dial-card-strip";
import { GroupedMutationSlidersShowcase } from "./showcases/grouped-mutation-sliders";
import { DialCardsShowcase } from "./showcases/dial-cards";
import { PairedMutationSlidersShowcase } from "./showcases/paired-mutation-sliders";
import { SliderShowcase } from "./showcases/slider";
import { ExtractionBoardShowcase } from "./showcases/extraction-board";
import { BurndownChartShowcase } from "./showcases/burndown-chart";
import { SignedAreaChartShowcase } from "./showcases/signed-area-chart";
import { TargetBarChartShowcase } from "./showcases/target-bar-chart";
import { CompletionTimelineShowcase } from "./showcases/completion-timeline";
import { LevelsTimelineShowcase } from "./showcases/levels-timeline";
import { ListDetailPartsShowcase } from "./showcases/list-detail-parts";
import { ThreePanelLayoutShowcase } from "./showcases/three-panel-layout";
import { ToastShowcase } from "./showcases/toast";
import { TooltipShowcase } from "./showcases/tooltip";
import { PopoverTooltipShowcase } from "./showcases/popover-tooltip";
import { ValueRendererShowcase } from "./showcases/value-renderer";

// Layout
import { ResizableContainerShowcase } from "./showcases/resizable-container";
import { RowShowcase } from "./showcases/row";
import { StackShowcase } from "./showcases/stack";
import { SurfaceShowcase } from "./showcases/surface";

// Depth 2
import { AlertBoxShowcase } from "./showcases/alert-box";
import { AuthShowcase } from "./showcases/auth";
import { ChartShowcase } from "./showcases/chart";
import { ChangeRendererShowcase } from "./showcases/change-renderer";
import { DateRangePickerShowcase } from "./showcases/date-range-picker";
import { DateTimeRangeShowcase } from "./showcases/date-time-range";
import { EmptyStateShowcase } from "./showcases/empty-state";
import { FileDropZoneShowcase } from "./showcases/file-drop-zone";
import { SlotCardShowcase } from "./showcases/slot-card";
import { SectionTableShowcase } from "./showcases/section-table";
import { LayoutVariantsShowcase } from "./showcases/layout-variants";
import { VariantCoverageShowcase } from "./showcases/variant-coverage";
import { ChartSlotsShowcase } from "./showcases/chart-slots";
import { ChartScheduleSlotsShowcase } from "./showcases/chart-schedule-slots";
import { TableGridsShowcase } from "./showcases/table-grids";
import { FormsAndInputsShowcase } from "./showcases/forms-and-inputs";
import { OperatingWeekShowcase } from "./showcases/operating-week";
import { EntityCardShowcase } from "./showcases/entity-card";
import { HeatStreamGridShowcase } from "./showcases/heatstream-grid";
import { ConfirmAndChangesShowcase } from "./showcases/confirm-and-changes";
import { SettingsRowsShowcase } from "./showcases/settings-rows";
import { SettingsFitShowcase } from "./showcases/settings-fit";
import { CopyAndConfirmShowcase } from "./showcases/copy-and-confirm";
import { ComposeDialogsShowcase } from "./showcases/compose-dialogs";
import { SegmentFocusShowcase } from "./showcases/segment-focus";
import { FormDialogShowcase } from "./showcases/form-dialog";
import { EmptyBoardShowcase } from "./showcases/empty-board";
import { PageStatusShowcase } from "./showcases/page-status";
import { AccountPartsShowcase } from "./showcases/account-parts";
import { ConfirmationModalShowcase } from "./showcases/hud-confirmation-modal";
import { NavBarShowcase } from "./showcases/nav-bar";
import { NumberWithUnitsShowcase } from "./showcases/number-with-units";
import { PivotTreemapShowcase } from "./showcases/pivot-treemap";
import { ProgressCardShowcase } from "./showcases/progress-card";
import { QuickFilterShowcase } from "./showcases/quick-filter";
import { SelectableTableShowcase } from "./showcases/selectable-table";
import { RemovableItemCardShowcase } from "./showcases/removable-item-card";
import { ServiceHealthDotShowcase } from "./showcases/service-health-dot";

// Depth 3
import { CensusViewShowcase } from "./showcases/census-view";
import { ConnectionStatusShowcase } from "./showcases/connection-status";
import { ConversationTreeShowcase } from "./showcases/conversation-tree";
import { DataListShowcase } from "./showcases/data-list";
import { FormulaPanelShowcase } from "./showcases/formula-panel";
import { InteractiveFormulaShowcase } from "./showcases/interactive-formula";
import { MetricCardShowcase } from "./showcases/metric-card";
import { FilterBarShowcase } from "./showcases/filter-bar";
import { ResultDisplayShowcase } from "./showcases/result-display";
import { TitledTimeRangeHeaderShowcase } from "./showcases/titled-time-range-header";

// Depth 4
import { ResultPanelShowcase } from "./showcases/result-panel";

// Sandbox / design exploration
import { PillVariantsShowcase } from "./showcases/pill-variants";
import { DagTraversalSandboxShowcase } from "./showcases/dag-traversal-sandbox";
import { DagTraversalBulkSandboxShowcase } from "./showcases/dag-traversal-bulk-sandbox";
import { WorkshopShowcase } from "./showcases/workshop";
import { AnimatedSwimlaneChartShowcase } from "./showcases/animated-swimlane-chart";
import { RouterDemoShowcase } from "./showcases/router-demo";
import { SwimlaneNodeCardShowcase } from "./showcases/swimlane-node-card";
import { buildWorkshopItems, type BenchModule } from "./workshop-benches";
import { GeneratedVariantsShowcase } from "./showcases/generated-variants";
import { FixedOptionVariantsShowcase } from "./showcases/fixed-option-variants";

// Generated components (npm run new:component) — appended below, do not reorder.
import { PhraseTextShowcase } from "./showcases/phrase-text";
import { GestureVocabularyShowcase } from "./showcases/gesture-vocabulary";
import { ModeLineShowcase } from "./showcases/mode-line";
import { TargetShareBarShowcase } from "./showcases/target-share-bar";
import { FillVesselShowcase } from "./showcases/fill-vessel";
import { PageSkeletonShowcase } from "./showcases/page-skeleton";
import { CardSkeletonShowcase } from "./showcases/card-skeleton";
import { TableSkeletonShowcase } from "./showcases/table-skeleton";
import { RowSkeletonShowcase } from "./showcases/row-skeleton";
import { LoadingSectionShowcase } from "./showcases/loading-section";
import { SkeletonLineShowcase } from "./showcases/skeleton-line";
import { LetterReportShowcase } from "./showcases/letter-report";
import { MonthlyProfitLossChartShowcase } from "./showcases/monthly-profit-loss-chart";
import { KeepClearPopoverShowcase } from "./showcases/keep-clear-popover";
import { ProjectionBenchShowcase } from "./showcases/projection-bench";
import { QueueStepShowcase } from "./showcases/queue-step";
import { TrendFigureRowShowcase } from "./showcases/trend-figure-row";
import { HeadedStepShowcase } from "./showcases/headed-step";
import { SummaryStepShowcase } from "./showcases/summary-step";
import { PrintReportShowcase } from "./showcases/print-report";
import { StepTablesShowcase } from "./showcases/step-tables";
import { AttentionRingShowcase } from "./showcases/attention-ring";
import { PreviewGridShowcase } from "./showcases/preview-grid";
import { DescribedChoiceCardShowcase } from "./showcases/described-choice-card";
import { TrendListShowcase } from "./showcases/trend-list";
import { EntryRowShowcase } from "./showcases/entry-row";
import { ListDetailPanesShowcase } from "./showcases/list-detail-panes";
import { RecordFormShowcase } from "./showcases/record-form";
import { ChipChoiceShowcase } from "./showcases/chip-choice";
import { CaptionedFieldShowcase } from "./showcases/captioned-field";
import { ScenarioOutcomeRowShowcase } from "./showcases/scenario-outcome-row";
import { ShareBarListShowcase } from "./showcases/share-bar-list";
import { ReportPageShowcase } from "./showcases/report-page";
import { ArticlePageShowcase } from "./showcases/article-page";
import { AnswerLineShowcase } from "./showcases/answer-line";
import { CenteredPageShowcase } from "./showcases/centered-page";
import { FilePickerButtonShowcase } from "./showcases/file-picker-button";
import { SliderBesideShowcase } from "./showcases/slider-beside";
import { NotedCardShowcase } from "./showcases/noted-card";
import { ColumnChartShowcase } from "./showcases/column-chart";
import { ScatterChartShowcase } from "./showcases/scatter-chart";
import { CategoryMarkShowcase } from "./showcases/category-mark";
import { DatedChoiceCardsShowcase } from "./showcases/dated-choice-cards";
import { ChoiceStacksShowcase } from "./showcases/choice-stacks";
import { ActionPillShowcase } from "./showcases/action-pill";
import { FilterBoxShowcase } from "./showcases/filter-box";
import { TableSiftShowcase } from "./showcases/table-sift";
import { CashflowCompareCardShowcase } from "./showcases/cashflow-compare-card";
import { ChoiceCardsShowcase } from "./showcases/choice-cards";
import { OutcomeCardsShowcase } from "./showcases/outcome-cards";
import { NamedPairShowcase } from "./showcases/named-pair";
import { AssemblyTreeShowcase } from "./showcases/assembly-tree";
import { AlsoHereShowcase } from "./showcases/also-here";
import { ListHeaderShowcase } from "./showcases/list-header";
import { ShortDateRangeShowcase } from "./showcases/short-date-range";
import { CashflowChartCardShowcase } from "./showcases/cashflow-chart-card";
import { HorizonPickerShowcase } from "./showcases/horizon-picker";
import { PickerShowcase } from "./showcases/picker";
import { NavTabsShowcase } from "./showcases/nav-tabs";
import { TopBarActionsShowcase } from "./showcases/top-bar-actions";
import { ProtoGapsShowcase } from "./showcases/proto-gaps";
import { LayoutStructureShowcase } from "./showcases/layout-structure";
import { PanelRegionGridShowcase } from "./showcases/panel-region-grid";
import { DivisionCardShowcase } from "./showcases/division-card";
import { ProfitLossBarShowcase } from "./showcases/profit-loss-bar";
import { AssetCardShowcase } from "./showcases/asset-card";
import { ContractTypeCardShowcase } from "./showcases/contract-type-card";
import { ContractTypeDetailsShowcase } from "./showcases/contract-type-details";
import { ChartsTrayLayoutShowcase } from "./showcases/charts-tray-layout";
import { MonthBadgeTableShowcase } from "./showcases/month-badge-table";
import { PageShortcutsShowcase } from "./showcases/page-shortcuts";
import { UndoRedoControlShowcase } from "./showcases/undo-redo-control";
import { PayRowShowcase } from "./showcases/pay-row";
import { PayRowStackedShowcase } from "./showcases/pay-row-stacked";
import { PaySliderShowcase } from "./showcases/pay-slider";
import { GaugeTilesLayoutShowcase } from "./showcases/gauge-tiles-layout";
import { GaugeTilesPanelShowcase } from "./showcases/gauge-tiles-panel";
import { BoardGridShowcase } from "./showcases/board-grid";
import { MonthHeatCalendarShowcase } from "./showcases/month-heat-calendar";
import { MonthFitGridShowcase } from "./showcases/month-fit-grid";
import { TooltipTableShowcase } from "./showcases/tooltip-table";
import { TooltipIconButtonShowcase } from "./showcases/tooltip-icon-button";
import { TabTrayShowcase } from "./showcases/tab-tray";
import { PhoneBuilderPageShowcase } from "./showcases/phone-builder-page";
import { FolderTabShowcase } from "./showcases/folder-tab";
import { FoldingSegmentedControlShowcase } from "./showcases/folding-segmented-control";
import { StackedChartFrameShowcase } from "./showcases/stacked-chart-frame";
import { TabbedCardShowcase } from "./showcases/tabbed-card";
import { SubHeaderShowcase } from "./showcases/sub-header";
import { BreakdownRowShowcase } from "./showcases/breakdown-row";
import { RangedSparklineShowcase } from "./showcases/ranged-sparkline";
import { BalanceTileShowcase } from "./showcases/balance-tile";
import { StatHeadlineShowcase } from "./showcases/stat-headline";
import { ProportionBarShowcase } from "./showcases/proportion-bar";
import { SignedTextShowcase } from "./showcases/signed-text";
import { ActivityChipShowcase } from "./showcases/activity-chip";
import { WeightedGroupCardShowcase } from "./showcases/weighted-group-card";
import { FixedCardShowcase } from "./showcases/fixed-card";
import { SlotStackChartShowcase } from "./showcases/slot-stack-chart";
import { MonthDayGridShowcase } from "./showcases/month-day-grid";
import { PayChainShowcase } from "./showcases/pay-chain";
import { ConfigGlyphsShowcase } from "./showcases/config-glyphs";
import { PopoverFieldShowcase } from "./showcases/popover-field";
import { ShortcutHelpShowcase } from "./showcases/shortcut-help";
import { TieableRankListShowcase } from "./showcases/tieable-rank-list";
import { PairwiseMatrixShowcase } from "./showcases/pairwise-matrix";
import { PaceProjectionChartShowcase } from "./showcases/pace-projection-chart";
import { NumberPickGridShowcase } from "./showcases/number-pick-grid";
import { BottomTabBarShowcase } from "./showcases/bottom-tab-bar";
import { RedactedRowShowcase } from "./showcases/redacted-row";
import { SearchInputShowcase } from "./showcases/search-input";
import { ClampedTextShowcase } from "./showcases/clamped-text";
import { StampedRowShowcase } from "./showcases/stamped-row";
import { PinnedFillColumnShowcase } from "./showcases/pinned-fill-column";
import { GapBoxShowcase } from "./showcases/gap-box";
import { StepTimelineShowcase } from "./showcases/step-timeline";
import { AppBarShowcase } from "./showcases/app-bar";
import { AppTopBarShowcase } from "./showcases/app-top-bar";
import { UserMenuShowcase } from "./showcases/user-menu";
import { ThreeSlotRowShowcase } from "./showcases/three-slot-row";
import { VarianceStripChartShowcase } from "./showcases/variance-strip-chart";
import { VarianceStripShowcase } from "./showcases/variance-strip";
import { BalanceReviewChartShowcase } from "./showcases/balance-review-chart";
import { ChannelChartShowcase } from "./showcases/channel-chart";
import { BandedSeriesChartShowcase } from "./showcases/banded-series-chart";
import { SeriesTileShowcase } from "./showcases/series-tile";
import { GroupedChipPickerShowcase } from "./showcases/grouped-chip-picker";
import {
  ImportAutoStepShowcase,
  ImportStepShellShowcase,
  ImportSummaryGridShowcase,
  ImportTierTableShowcase,
  PaymentsPopoverShowcase,
  ScoreBadgeShowcase,
} from "./showcases/import-kit/steps";
import {
  ImportChangedTableShowcase,
  ImportHaltedTablesShowcase,
  ImportManualGroupStepShowcase,
  ImportProposalsTreeShowcase,
} from "./showcases/import-kit/review";
import {
  LaneChartShowcase,
  ManualProjectionShowcase,
  ManualRailCardShowcase,
} from "./showcases/import-kit/manual";
import { FullscreenBoxShowcase } from "./showcases/fullscreen-box";

type ShowcaseProps = {
  onNavigate?: (id: string, pushHash?: boolean) => void;
};
type Item = {
  id: string;
  label: string;
  component: Component<ShowcaseProps>;
  tags: string[];
};

// Auto-discovered workshop benches (dev/showcases/workshop/*.tsx). Each file
// default-exports a Component; new benches appear here with no registration edit.
const workshopBenchItems = buildWorkshopItems(
  import.meta.glob<BenchModule>("./showcases/workshop/*.tsx", { eager: true }),
);

const items: Item[] = [
  {
    id: "generated-variants",
    label: "Generated Variants",
    component: GeneratedVariantsShowcase,
    tags: ["workshop"],
  },
  {
    id: "fixed-option-variants",
    label: "Fixed-Option Variants",
    component: FixedOptionVariantsShowcase,
    tags: ["depth:1", "layout"],
  },
  // Workshop: standalone entry, surfaced via the dedicated sidebar link.
  // Tagged "workshop" so the depth-grouped list filters it out.
  {
    id: "workshop",
    label: "Workshop",
    component: WorkshopShowcase,
    tags: ["workshop"],
  },
  ...workshopBenchItems,
  {
    id: "base-table",
    label: "BaseTable",
    component: BaseTableShowcase,
    tags: ["depth:1", "table", "data"],
  },
  {
    id: "tree-table",
    label: "TreeTable",
    component: TreeTableShowcase,
    tags: ["depth:2", "table", "data"],
  },
  {
    id: "table-fields",
    label: "Table Fields",
    component: TableFieldsShowcase,
    tags: ["depth:2", "table", "data"],
  },
  {
    id: "value-matrix",
    label: "ValueMatrix",
    component: ValueMatrixShowcase,
    tags: ["depth:2", "table", "data"],
  },
  {
    id: "button",
    label: "Button",
    component: ButtonShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "dnd-hierarchy-sort-bar",
    label: "DnDHierarchySortBar",
    component: DnDHierarchySortBarShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "fab",
    label: "Fab",
    component: FabShowcase,
    tags: ["depth:1", "form"],
  },
  {
    id: "hud-button-group",
    label: "ButtonGroup",
    component: ButtonGroupShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "candlestick-renderer",
    label: "CandlestickRenderer",
    component: CandlestickRendererShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "cell-renderers",
    label: "CellRenderers",
    component: CellRendererShowcase,
    tags: ["depth:1", "data"],
  },
  {
    id: "gap-cell",
    label: "GapCell",
    component: GapCellShowcase,
    tags: ["depth:2", "table", "data"],
  },
  {
    id: "combobox",
    label: "Combobox",
    component: ComboboxShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "dag-chart",
    label: "DagChart",
    component: DagChartShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "tree-diff-chart",
    label: "TreeDiffChart",
    component: TreeDiffChartShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "date-axis",
    label: "DateAxis",
    component: DateAxisShowcase,
    tags: ["depth:0", "chart", "time"],
  },
  {
    id: "scrub-chart",
    label: "ScrubChart",
    component: ScrubChartShowcase,
    tags: ["depth:1", "chart", "time", "data"],
  },
  {
    id: "cashflow-scrub-chart",
    label: "CashflowScrubChart",
    component: CashflowScrubChartShowcase,
    tags: ["depth:2", "chart", "time", "data"],
  },
  {
    id: "actual-forecast-chart",
    label: "ActualForecastChart (deprecated)",
    component: ActualForecastChartShowcase,
    tags: ["depth:4", "chart", "time", "data"],
  },
  {
    id: "chart-shell",
    label: "Chart shell primitives",
    component: ChartShellShowcase,
    tags: ["depth:2", "chart", "layout"],
  },
  {
    id: "swimlane-chart",
    label: "SwimlaneChart",
    component: SwimlaneChartShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "animated-swimlane-chart",
    label: "AnimatedSwimlaneChart",
    component: AnimatedSwimlaneChartShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "router-demo",
    label: "Edge routers (dag-svg)",
    component: RouterDemoShowcase,
    tags: ["depth:0", "chart"],
  },
  {
    id: "swimlane-node-card",
    label: "SwimlaneNodeCard",
    component: SwimlaneNodeCardShowcase,
    tags: ["depth:0", "chart"],
  },
  {
    id: "data-table-container",
    label: "DataTableContainer",
    component: DataTableContainerShowcase,
    tags: ["depth:1", "table", "data", "container"],
  },
  {
    id: "digit-roller",
    label: "DigitRoller",
    component: DigitRollerShowcase,
    tags: ["depth:2", "indicator", "data"],
  },
  {
    id: "divider",
    label: "Divider",
    component: DividerShowcase,
    tags: ["depth:0", "layout"],
  },
  {
    id: "ghost-row",
    label: "GhostRow",
    component: GhostRowShowcase,
    tags: ["depth:1", "list", "indicator"],
  },
  {
    id: "nested-list",
    label: "NestedList",
    component: NestedListShowcase,
    tags: ["depth:1", "layout", "list"],
  },
  {
    id: "heatmap",
    label: "Heatmap",
    component: HeatmapShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "heatstream",
    label: "HeatStream",
    component: HeatStreamShowcase,
    tags: ["depth:0", "chart", "time", "data"],
  },
  {
    id: "heatstack",
    label: "HeatStack",
    component: HeatStackShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "icon",
    label: "Icon",
    component: IconShowcase,
    tags: ["depth:0", "text"],
  },
  {
    id: "inputs",
    label: "Inputs",
    component: InputsShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "hud-list",
    label: "List",
    component: ListShowcase,
    tags: ["depth:0", "list"],
  },
  {
    id: "math-formula",
    label: "MathFormula",
    component: MathFormulaShowcase,
    tags: ["depth:0", "math", "text"],
  },
  {
    id: "hud-modal",
    label: "Modal",
    component: ModalShowcase,
    tags: ["depth:1", "feedback"],
  },
  {
    id: "bottom-sheet",
    label: "BottomSheet",
    component: BottomSheetShowcase,
    tags: ["depth:0", "feedback"],
  },
  {
    id: "nav-item",
    label: "NavItem",
    component: NavItemShowcase,
    tags: ["depth:0", "navigation"],
  },
  {
    id: "hud-page",
    label: "Page",
    component: PageShowcase,
    tags: ["depth:0", "layout"],
  },
  {
    id: "hud-panel",
    label: "Panel",
    component: PanelShowcase,
    tags: ["depth:0", "container"],
  },
  {
    id: "progress-bar",
    label: "ProgressBar",
    component: ProgressBarShowcase,
    tags: ["depth:0", "indicator"],
  },
  {
    id: "async-progress",
    label: "AsyncProgress",
    component: AsyncProgressShowcase,
    tags: ["depth:1", "indicator"],
  },
  {
    id: "markdown-editor",
    label: "MarkdownEditor",
    component: MarkdownEditorShowcase,
    tags: ["depth:2", "data"],
  },
  {
    id: "range-amount-group",
    label: "RangeAmountGroup",
    component: RangeAmountGroupShowcase,
    tags: ["depth:2", "input"],
  },
  {
    id: "role-details-dialog",
    label: "RoleDetailsDialog",
    component: RoleDetailsDialogShowcase,
    tags: ["depth:3", "form"],
  },
  {
    id: "inline-chart-error-overlay",
    label: "InlineChartErrorOverlay",
    component: InlineChartErrorOverlayShowcase,
    tags: ["depth:1", "feedback"],
  },
  {
    id: "scroll-region",
    label: "ScrollRegion",
    component: ScrollRegionShowcase,
    tags: ["depth:0", "container", "layout"],
  },
  {
    id: "section",
    label: "Section",
    component: SectionShowcase,
    tags: ["depth:0", "container"],
  },
  {
    id: "hud-section",
    label: "Section (Accent)",
    component: AccentSectionShowcase,
    tags: ["depth:0", "container"],
  },
  {
    id: "select",
    label: "Select",
    component: SelectShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "sidebar-selector",
    label: "SidebarSelector",
    component: SidebarSelectorShowcase,
    tags: ["depth:0", "navigation", "form"],
  },
  {
    id: "stats-table",
    label: "StatsTable",
    component: StatsTableShowcase,
    tags: ["depth:2", "table", "data"],
  },
  {
    id: "status-badge",
    label: "StatusBadge",
    component: StatusBadgeShowcase,
    tags: ["depth:0", "indicator", "status"],
  },
  {
    id: "hud-tabs",
    label: "Tabs",
    component: TabsShowcase,
    tags: ["depth:0", "navigation"],
  },
  {
    id: "tabbed-side-panel",
    label: "TabbedSidePanel",
    component: TabbedSidePanelShowcase,
    tags: ["depth:1", "container", "navigation"],
  },
  {
    id: "text",
    label: "Text",
    component: TextShowcase,
    tags: ["depth:0", "text"],
  },
  {
    id: "theme-picker",
    label: "ThemePicker",
    component: ThemePickerShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "time-direction-default",
    label: "TimeDirectionDefault",
    component: TimeDirectionDefaultShowcase,
    tags: ["depth:1", "layout"],
  },
  {
    id: "themed-number-input",
    label: "ThemedNumberInput",
    component: ThemedNumberInputShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "currency-input",
    label: "CurrencyInput",
    component: CurrencyInputShowcase,
    tags: ["depth:1", "form"],
  },
  {
    id: "strips",
    label: "Strips",
    component: StripsShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "payroll-strips",
    label: "Payroll strips",
    component: PayrollStripsShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "interval-input",
    label: "IntervalInput",
    component: IntervalInputShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "dirty-combo-box",
    label: "DirtyComboBox",
    component: DirtyComboBoxShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "slide-reveal",
    label: "SlideReveal",
    component: SlideRevealShowcase,
    tags: ["depth:1", "layout"],
  },
  {
    id: "collapsible",
    label: "Collapsible",
    component: CollapsibleShowcase,
    tags: ["depth:1", "layout"],
  },
  {
    id: "reserved-width",
    label: "ReservedWidth",
    component: ReservedWidthShowcase,
    tags: ["depth:1", "layout"],
  },
  {
    id: "app-shell",
    label: "AppShell",
    component: AppShellShowcase,
    tags: ["depth:0", "layout", "navigation"],
  },
  {
    id: "signed-area-chart",
    label: "SignedAreaChart",
    component: SignedAreaChartShowcase,
    tags: ["depth:2", "chart", "time", "data"],
  },
  {
    id: "target-bar-chart",
    label: "TargetBarChart",
    component: TargetBarChartShowcase,
    tags: ["depth:2", "chart", "time", "data"],
  },
  {
    id: "burndown-chart",
    label: "BurndownChart",
    component: BurndownChartShowcase,
    tags: ["depth:1", "chart", "time", "data"],
  },
  {
    id: "completion-timeline",
    label: "CompletionTimeline",
    component: CompletionTimelineShowcase,
    tags: ["depth:1", "chart", "time", "data"],
  },
  {
    id: "levels-timeline",
    label: "LevelsTimeline",
    component: LevelsTimelineShowcase,
    tags: ["depth:1", "chart", "time"],
  },
  {
    id: "dropdown",
    label: "Dropdown",
    component: DropdownShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "duration",
    label: "Duration",
    component: DurationShowcase,
    tags: ["depth:0", "time", "text"],
  },
  {
    id: "popover-menu",
    label: "PopoverMenu",
    component: PopoverMenuShowcase,
    tags: ["depth:0", "navigation", "feedback"],
  },
  {
    id: "notification-center",
    label: "NotificationCenter",
    component: NotificationCenterShowcase,
    tags: ["depth:3", "feedback", "navigation"],
  },
  {
    id: "notification-over-dialog",
    label: "Notifications over a dialog",
    component: NotificationOverDialogDemo,
    tags: ["depth:3", "feedback", "navigation"],
  },
  {
    id: "progress-check",
    label: "ProgressCheck",
    component: ProgressCheckShowcase,
    tags: ["depth:0", "indicator"],
  },
  {
    id: "quadrant-grid",
    label: "QuadrantGrid",
    component: QuadrantGridShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "ring-chart",
    label: "RingChart",
    component: RingChartShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "chart-header",
    label: "ChartHeader",
    component: ChartHeaderShowcase,
    tags: ["depth:2", "chart", "indicator"],
  },
  {
    id: "chart-frame",
    label: "ChartFrame",
    component: ChartFrameShowcase,
    tags: ["depth:2", "chart", "container"],
  },
  {
    id: "sparkline",
    label: "Sparkline",
    component: SparklineShowcase,
    tags: ["depth:1", "chart", "indicator"],
  },
  {
    id: "trend-sparkline",
    label: "TrendSparkline",
    component: TrendSparklineShowcase,
    tags: ["depth:1", "chart", "indicator"],
  },
  {
    id: "distribution-sparkline",
    label: "DistributionSparkline",
    component: DistributionSparklineShowcase,
    tags: ["depth:1", "chart", "indicator", "data"],
  },
  {
    id: "rate-gauge",
    label: "RateGauge",
    component: RateGaugeShowcase,
    tags: ["depth:2", "chart", "indicator"],
  },
  {
    id: "progress-flags",
    label: "ProgressFlags",
    component: ProgressFlagsShowcase,
    tags: ["depth:3", "chart", "indicator"],
  },
  {
    id: "svg-marks",
    label: "SvgMarks",
    component: SvgMarksShowcase,
    tags: ["depth:1", "chart"],
  },
  {
    id: "span-lanes",
    label: "SpanLanes",
    component: SpanLanesShowcase,
    tags: ["depth:2", "chart", "time"],
  },
  {
    id: "formula-caption",
    label: "FormulaCaption",
    component: FormulaCaptionShowcase,
    tags: ["depth:2", "text"],
  },
  {
    id: "mode-split-button",
    label: "ModeSplitButton",
    component: ModeSplitButtonShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "sprint-selector",
    label: "SprintSelector",
    component: SprintSelectorShowcase,
    tags: ["depth:0", "form", "time"],
  },
  {
    id: "slot-fill-bar",
    label: "SlotFillBar",
    component: SlotFillBarShowcase,
    tags: ["depth:0", "indicator", "chart"],
  },
  {
    id: "product-grid",
    label: "ProductGrid",
    component: ProductGridShowcase,
    tags: ["depth:1", "data", "chart"],
  },
  {
    id: "pivot-treemap",
    label: "PivotTreemap",
    component: PivotTreemapShowcase,
    tags: ["depth:1", "chart", "data"],
  },
  {
    id: "legend",
    label: "Legend",
    component: LegendShowcase,
    tags: ["depth:0", "indicator", "chart"],
  },
  {
    id: "status-light",
    label: "StatusLight",
    component: StatusLightShowcase,
    tags: ["depth:0", "indicator", "status"],
  },
  {
    id: "throughput-chart",
    label: "ThroughputChart",
    component: ThroughputChartShowcase,
    tags: ["depth:1", "chart", "time", "data"],
  },
  {
    id: "band-rail",
    label: "BandRail",
    component: BandRailShowcase,
    tags: ["depth:1", "chart", "form", "data"],
  },
  {
    id: "marked-slider",
    label: "MarkedSlider",
    component: MarkedSliderShowcase,
    tags: ["depth:1", "form", "data"],
  },
  {
    id: "mutation-sliders",
    label: "MutationSliders",
    component: MutationSlidersShowcase,
    tags: ["depth:3", "form", "data"],
  },
  {
    id: "dial-card-strip",
    label: "DialCardStrip",
    component: DialCardStripShowcase,
    tags: ["depth:3", "layout"],
  },
  {
    id: "paired-mutation-sliders",
    label: "PairedMutationSliders",
    component: PairedMutationSlidersShowcase,
    tags: ["depth:3", "form", "data"],
  },
  {
    id: "grouped-mutation-sliders",
    label: "GroupedMutationSliders",
    component: GroupedMutationSlidersShowcase,
    tags: ["depth:3", "form", "data"],
  },
  {
    id: "dial-cards",
    label: "Dial cards (payroll role mockup)",
    component: DialCardsShowcase,
    tags: ["depth:3", "form", "data"],
  },
  {
    id: "mutation-toolbar",
    label: "MutationToolbar",
    component: MutationToolbarShowcase,
    tags: ["depth:2", "form", "navigation"],
  },
  {
    id: "stacked-timeline-chart",
    label: "StackedTimelineChart",
    component: StackedTimelineChartShowcase,
    tags: ["depth:2", "chart", "time", "data"],
  },
  {
    id: "hotkey-scope",
    label: "useHotkeys",
    component: HotkeyScopeShowcase,
    tags: ["depth:1", "hook", "keyboard"],
  },
  {
    id: "motion",
    label: "motion (animation verbs)",
    component: MotionShowcase,
    tags: ["depth:1", "hook"],
  },
  {
    id: "high-water-mark",
    label: "createHighWaterMark",
    component: HighWaterMarkShowcase,
    tags: ["depth:2", "chart", "math"],
  },
  {
    id: "slider",
    label: "Slider",
    component: SliderShowcase,
    tags: ["depth:1", "form", "data"],
  },
  {
    id: "extraction-board",
    label: "ExtractionBoard",
    component: ExtractionBoardShowcase,
    tags: ["depth:1", "chart", "data", "container"],
  },
  {
    id: "truth-indicator",
    label: "TruthIndicator",
    component: TruthIndicatorShowcase,
    tags: ["depth:0", "indicator"],
  },
  {
    id: "quickfilter-atom",
    label: "QuickFilter (atom)",
    component: QuickFilterAtomShowcase,
    tags: ["depth:1", "form"],
  },
  {
    id: "worker-card",
    label: "WorkerCard",
    component: WorkerCardShowcase,
    tags: ["depth:1", "container", "indicator"],
  },
  {
    id: "work-progress-card",
    label: "WorkProgressCard",
    component: WorkProgressCardShowcase,
    tags: ["depth:1", "container", "indicator", "data", "time"],
  },
  {
    id: "status-card",
    label: "StatusCard",
    component: StatusCardShowcase,
    tags: ["depth:2", "container", "status", "data"],
  },
  {
    id: "split-queue-list",
    label: "SplitQueueList (deprecated)",
    component: SplitQueueListShowcase,
    tags: ["depth:1", "list", "navigation", "container"],
  },
  {
    id: "bucket-queue",
    label: "BucketQueue",
    component: BucketQueueShowcase,
    tags: ["depth:1", "list", "navigation", "container"],
  },
  {
    id: "grouped-bucket-queue",
    label: "GroupedBucketQueue",
    component: GroupedBucketQueueShowcase,
    tags: ["depth:2", "list", "navigation", "container"],
  },
  {
    id: "sortable-list",
    label: "SortableList",
    component: SortableListShowcase,
    tags: ["depth:1", "list", "form", "container"],
  },
  {
    id: "week-board",
    label: "WeekBoard",
    component: WeekBoardShowcase,
    tags: ["depth:2", "time", "data", "container"],
  },
  {
    id: "count-filter",
    label: "CountFilter",
    component: CountFilterShowcase,
    tags: ["depth:2", "list", "navigation", "form"],
  },
  {
    id: "ranked-table",
    label: "RankedTable",
    component: RankedTableShowcase,
    tags: ["depth:2", "list", "data", "container"],
  },
  {
    id: "assignee-toggle",
    label: "AssigneeToggle",
    component: AssigneeToggleShowcase,
    tags: ["depth:1", "form"],
  },
  {
    id: "action-list",
    label: "ActionList",
    component: ActionListShowcase,
    tags: ["depth:3", "list", "data"],
  },
  {
    id: "mutable-list",
    label: "MutableList",
    component: MutableListShowcase,
    tags: ["depth:2", "list", "form", "container"],
  },
  {
    id: "icon-label",
    label: "IconLabel",
    component: IconLabelShowcase,
    tags: ["depth:2", "text", "icon"],
  },
  {
    id: "recent-starred",
    label: "RecentStarred",
    component: RecentStarredShowcase,
    tags: ["depth:1", "list", "navigation", "container"],
  },
  {
    id: "list-detail-parts",
    label: "GroupedSelector, LogLineList",
    component: ListDetailPartsShowcase,
    tags: ["depth:2", "list", "navigation", "table"],
  },
  {
    id: "three-panel-layout",
    label: "ThreePanelLayout",
    component: ThreePanelLayoutShowcase,
    tags: ["depth:0", "layout"],
  },
  {
    id: "toast",
    label: "Toast",
    component: ToastShowcase,
    tags: ["depth:0", "feedback"],
  },
  {
    id: "toggle",
    label: "Toggle",
    component: ToggleShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "checkbox",
    label: "Checkbox",
    component: CheckboxShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "multi-select-filter",
    label: "MultiSelectFilter",
    component: MultiSelectFilterShowcase,
    tags: ["depth:1", "form", "filter"],
  },
  {
    id: "pickers",
    label: "Recurrence pickers",
    component: PickersShowcase,
    tags: ["depth:1", "form", "time"],
  },
  {
    id: "segmented-control",
    label: "SegmentedControl",
    component: SegmentedControlShowcase,
    tags: ["depth:0", "form"],
  },
  {
    id: "tooltip",
    label: "Tooltip",
    component: TooltipShowcase,
    tags: ["depth:0", "feedback"],
  },
  {
    id: "popover-tooltip",
    label: "PopoverTooltip",
    component: PopoverTooltipShowcase,
    tags: ["depth:0", "feedback"],
  },
  {
    id: "value-renderer",
    label: "ValueRenderer",
    component: ValueRendererShowcase,
    tags: ["depth:0", "data"],
  },

  {
    id: "resizable-container",
    label: "ResizableContainer",
    component: ResizableContainerShowcase,
    tags: ["depth:0", "layout"],
  },
  {
    id: "row",
    label: "Row",
    component: RowShowcase,
    tags: ["depth:0", "layout"],
  },
  {
    id: "stack",
    label: "Stack",
    component: StackShowcase,
    tags: ["depth:0", "layout"],
  },
  {
    id: "surface",
    label: "Surface",
    component: SurfaceShowcase,
    tags: ["depth:0", "layout", "container"],
  },

  {
    id: "alert-box",
    label: "AlertBox",
    component: AlertBoxShowcase,
    tags: ["depth:1", "feedback"],
  },
  {
    id: "auth",
    label: "Auth",
    component: AuthShowcase,
    tags: ["depth:2", "form", "feedback", "list"],
  },
  {
    id: "chart",
    label: "Chart",
    component: ChartShowcase,
    tags: ["depth:0", "chart", "data"],
  },
  {
    id: "dotchart",
    label: "DotChart (composition smoke)",
    component: DotchartShowcase,
    tags: ["depth:1", "chart", "time", "data"],
  },
  {
    id: "change-renderer",
    label: "ChangeRenderer",
    component: ChangeRendererShowcase,
    tags: ["depth:1", "data", "indicator"],
  },
  {
    id: "confirm-and-changes",
    label: "Confirm dialogs and Changes header",
    component: ConfirmAndChangesShowcase,
    tags: ["depth:2", "feedback"],
  },
  {
    id: "settings-rows",
    label: "Settings section and rows",
    component: SettingsRowsShowcase,
    tags: ["depth:2", "form"],
  },
  {
    id: "settings-fit",
    label: "Settings page: numbers, a field with its button",
    component: SettingsFitShowcase,
    tags: ["depth:3", "form"],
  },
  {
    id: "copy-and-confirm",
    label: "Copy field and type-to-confirm",
    component: CopyAndConfirmShowcase,
    tags: ["depth:2", "form", "feedback"],
  },
  {
    id: "account-parts",
    label: "Accounts and starting balance",
    component: AccountPartsShowcase,
    tags: ["depth:3", "form", "list"],
  },
  {
    id: "compose-dialogs",
    label: "Compose dialogs",
    component: ComposeDialogsShowcase,
    tags: ["depth:3", "form", "overlay"],
  },
  {
    id: "segment-focus",
    label: "Segment focus",
    component: SegmentFocusShowcase,
    tags: ["depth:1", "form"],
  },
  {
    id: "form-dialog",
    label: "Form dialog",
    component: FormDialogShowcase,
    tags: ["depth:3", "form", "overlay"],
  },
  {
    id: "empty-board",
    label: "Empty boards",
    component: EmptyBoardShowcase,
    tags: ["depth:2", "feedback"],
  },
  {
    id: "page-status",
    label: "Page status, connection bar and name dialog",
    component: PageStatusShowcase,
    tags: ["depth:2", "feedback", "form"],
  },
  {
    id: "hud-confirmation-modal",
    label: "ConfirmationModal",
    component: ConfirmationModalShowcase,
    tags: ["depth:1", "feedback"],
  },
  {
    id: "date-range-picker",
    label: "DateRangePicker",
    component: DateRangePickerShowcase,
    tags: ["depth:0", "form", "time"],
  },
  {
    id: "date-time-range",
    label: "DateTimeRange",
    component: DateTimeRangeShowcase,
    tags: ["depth:2", "time"],
  },
  {
    id: "empty-state",
    label: "EmptyState",
    component: EmptyStateShowcase,
    tags: ["depth:1", "feedback"],
  },
  {
    id: "file-drop-zone",
    label: "FileDropZone",
    component: FileDropZoneShowcase,
    tags: ["depth:2", "form", "container"],
  },
  {
    id: "slot-card",
    label: "SlotCard",
    component: SlotCardShowcase,
    tags: ["depth:2", "list", "container", "data"],
  },
  {
    id: "section-table",
    label: "SectionTable",
    component: SectionTableShowcase,
    tags: ["depth:2", "table", "data"],
  },
  {
    id: "layout-variants",
    label: "Layout variants",
    component: LayoutVariantsShowcase,
    tags: ["depth:0", "layout", "container"],
  },
  {
    id: "variant-coverage",
    label: "Variant coverage",
    component: VariantCoverageShowcase,
    tags: ["depth:1", "feedback", "navigation", "form"],
  },
  {
    id: "chart-slots",
    label: "Chart slots",
    component: ChartSlotsShowcase,
    tags: ["depth:1", "chart", "data", "status"],
  },
  {
    id: "chart-schedule-slots",
    label: "Chart schedule slots",
    component: ChartScheduleSlotsShowcase,
    tags: ["depth:1", "chart", "data", "status"],
  },
  {
    id: "table-grids",
    label: "Tables and grids",
    component: TableGridsShowcase,
    tags: ["depth:2", "table", "data", "list"],
  },
  {
    id: "forms-and-inputs",
    label: "Forms and inputs",
    component: FormsAndInputsShowcase,
    tags: ["depth:2", "form", "time", "data"],
  },
  {
    id: "operating-week",
    label: "Operating week — WeekCalendar + WeeklyCashflowChart (deprecated)",
    component: OperatingWeekShowcase,
    tags: ["depth:2", "chart", "time", "data"],
  },
  {
    id: "entity-card",
    label: "EntityCard",
    component: EntityCardShowcase,
    tags: ["depth:2", "list", "container", "status"],
  },
  {
    id: "heatstream-grid",
    label: "HeatStreamGrid",
    component: HeatStreamGridShowcase,
    tags: ["depth:1", "chart", "time", "data"],
  },
  {
    id: "nav-bar",
    label: "NavBar",
    component: NavBarShowcase,
    tags: ["depth:0", "navigation"],
  },
  {
    id: "number-with-units",
    label: "NumberWithUnits",
    component: NumberWithUnitsShowcase,
    tags: ["depth:2", "data"],
  },
  {
    id: "progress-card",
    label: "ProgressCard",
    component: ProgressCardShowcase,
    tags: ["depth:1", "container", "indicator"],
  },
  {
    id: "quick-filter",
    label: "QuickFilter",
    component: QuickFilterShowcase,
    tags: ["depth:1", "form"],
  },
  {
    id: "selectable-table",
    label: "SelectableTable",
    component: SelectableTableShowcase,
    tags: ["depth:1", "table", "data", "form"],
  },
  {
    id: "removable-item-card",
    label: "RemovableItemCard",
    component: RemovableItemCardShowcase,
    tags: ["depth:1", "container", "data"],
  },

  {
    id: "census-view",
    label: "CensusView",
    component: CensusViewShowcase,
    tags: ["depth:3", "table", "data"],
  },
  {
    id: "connection-status",
    label: "ConnectionStatus",
    component: ConnectionStatusShowcase,
    tags: ["depth:2", "indicator", "status"],
  },
  {
    id: "service-health-dot",
    label: "ServiceHealthDot",
    component: ServiceHealthDotShowcase,
    tags: ["depth:2", "indicator", "status"],
  },
  {
    id: "conversation-tree",
    label: "ConversationTree",
    component: ConversationTreeShowcase,
    tags: ["depth:1", "list", "chat"],
  },
  {
    id: "data-list",
    label: "DataList",
    component: DataListShowcase,
    tags: ["depth:1", "list", "data"],
  },
  {
    id: "titled-time-range-header",
    label: "TitledTimeRangeHeader",
    component: TitledTimeRangeHeaderShowcase,
    tags: ["depth:0", "container", "data"],
  },
  {
    id: "formula-panel",
    label: "FormulaPanel",
    component: FormulaPanelShowcase,
    tags: ["depth:2", "container", "math"],
  },
  {
    id: "interactive-formula",
    label: "InteractiveFormula",
    component: InteractiveFormulaShowcase,
    tags: ["depth:3", "form", "math"],
  },
  {
    id: "filter-bar",
    label: "FilterBar",
    component: FilterBarShowcase,
    tags: ["depth:1", "form", "navigation", "container"],
  },
  {
    id: "metric-card",
    label: "MetricCard",
    component: MetricCardShowcase,
    tags: ["depth:2", "container", "indicator", "data"],
  },
  {
    id: "result-display",
    label: "ResultDisplay",
    component: ResultDisplayShowcase,
    tags: ["depth:2", "math", "data"],
  },

  {
    id: "result-panel",
    label: "ResultPanel",
    component: ResultPanelShowcase,
    tags: ["depth:2", "container", "math", "data"],
  },

  {
    id: "pill-variants",
    label: "Pill Variants (sandbox)",
    component: PillVariantsShowcase,
    tags: [],
  },
  {
    id: "dag-traversal-detail",
    label: "DAG Traversal · Detail (sandbox)",
    component: DagTraversalSandboxShowcase,
    tags: [],
  },
  {
    id: "dag-traversal-bulk",
    label: "DAG Traversal · Bulk (sandbox)",
    component: DagTraversalBulkSandboxShowcase,
    tags: [],
  },
  {
    id: "balance-review-chart",
    label: "BalanceReviewChart (deprecated)",
    component: BalanceReviewChartShowcase,
    tags: ["depth:1"],
  },
  {
    id: "variance-strip",
    label: "VarianceStrip",
    component: VarianceStripShowcase,
    tags: ["depth:1"],
  },
  {
    id: "variance-strip-chart",
    label: "VarianceStripChart",
    component: VarianceStripChartShowcase,
    tags: ["depth:2"],
  },
  {
    id: "gap-box",
    label: "GapBox",
    component: GapBoxShowcase,
    tags: ["depth:2"],
  },
  {
    id: "pinned-fill-column",
    label: "PinnedFillColumn",
    component: PinnedFillColumnShowcase,
    tags: ["depth:2"],
  },
  {
    id: "stamped-row",
    label: "StampedRow",
    component: StampedRowShowcase,
    tags: ["depth:2"],
  },
  {
    id: "clamped-text",
    label: "ClampedText",
    component: ClampedTextShowcase,
    tags: ["depth:1"],
  },
  {
    id: "search-input",
    label: "SearchInput",
    component: SearchInputShowcase,
    tags: ["depth:2"],
  },
  {
    id: "three-slot-row",
    label: "ThreeSlotRow",
    component: ThreeSlotRowShowcase,
    tags: ["depth:2"],
  },
  {
    id: "user-menu",
    label: "UserMenu",
    component: UserMenuShowcase,
    tags: ["depth:2"],
  },
  {
    id: "app-bar",
    label: "AppBar",
    component: AppBarShowcase,
    tags: ["depth:3"],
  },
  {
    id: "app-top-bar",
    label: "AppTopBar",
    component: AppTopBarShowcase,
    tags: ["depth:2"],
  },
  {
    id: "step-timeline",
    label: "StepTimeline",
    component: StepTimelineShowcase,
    tags: ["depth:3"],
  },
  // Import kit — UNSTABLE (/unstable only), promoted 2026-10-26 on the owner's word, pending Peter's review.
  {
    id: "score-badge",
    label: "ScoreBadge (unstable)",
    component: ScoreBadgeShowcase,
    tags: ["depth:2", "feedback", "unstable"],
  },
  {
    id: "payments-popover",
    label: "PaymentsPopover (unstable)",
    component: PaymentsPopoverShowcase,
    tags: ["depth:2", "data", "unstable"],
  },
  {
    id: "import-step-shell",
    label: "ImportStepShell (unstable)",
    component: ImportStepShellShowcase,
    tags: ["depth:2", "navigation", "unstable"],
  },
  {
    id: "import-tier-table",
    label: "ImportTierTable (unstable)",
    component: ImportTierTableShowcase,
    tags: ["depth:3", "table", "unstable"],
  },
  {
    id: "import-auto-step",
    label: "ImportAutoStep (unstable)",
    component: ImportAutoStepShowcase,
    tags: ["depth:4", "table", "unstable"],
  },
  {
    id: "import-summary-grid",
    label: "ImportSummaryGrid (unstable)",
    component: ImportSummaryGridShowcase,
    tags: ["depth:2", "data", "unstable"],
  },
  {
    id: "import-manual-group-step",
    label: "ImportManualGroupStep (unstable)",
    component: ImportManualGroupStepShowcase,
    tags: ["depth:3", "form", "unstable"],
  },
  {
    id: "import-proposals-tree",
    label: "ImportProposalsTree (unstable)",
    component: ImportProposalsTreeShowcase,
    tags: ["depth:3", "table", "unstable"],
  },
  {
    id: "import-changed-table",
    label: "ImportChangedTable (unstable)",
    component: ImportChangedTableShowcase,
    tags: ["depth:3", "table", "unstable"],
  },
  {
    id: "import-halted-tables",
    label: "ImportHaltedTables (unstable)",
    component: ImportHaltedTablesShowcase,
    tags: ["depth:2", "table", "unstable"],
  },
  {
    id: "lane-chart",
    label: "LaneChart (unstable)",
    component: LaneChartShowcase,
    tags: ["depth:2", "chart", "unstable"],
  },
  {
    id: "manual-projection",
    label: "ManualProjection (unstable)",
    component: ManualProjectionShowcase,
    tags: ["depth:2", "container", "unstable"],
  },
  {
    id: "manual-rail-card",
    label: "ManualProjectionCardRail (unstable)",
    component: ManualRailCardShowcase,
    tags: ["depth:2", "container", "unstable"],
  },
  {
    id: "redacted-row",
    label: "RedactedRow",
    component: RedactedRowShowcase,
    tags: ["depth:1"],
  },
  {
    id: "bottom-tab-bar",
    label: "BottomTabBar",
    component: BottomTabBarShowcase,
    tags: ["depth:1"],
  },
  {
    id: "number-pick-grid",
    label: "NumberPickGrid",
    component: NumberPickGridShowcase,
    tags: ["depth:1"],
  },
  {
    id: "pace-projection-chart",
    label: "PaceProjectionChart",
    component: PaceProjectionChartShowcase,
    tags: ["depth:3"],
  },
  {
    id: "pairwise-matrix",
    label: "PairwiseMatrix",
    component: PairwiseMatrixShowcase,
    tags: ["depth:3"],
  },
  {
    id: "tieable-rank-list",
    label: "TieableRankList",
    component: TieableRankListShowcase,
    tags: ["depth:3"],
  },
  {
    id: "month-day-grid",
    label: "MonthDayGrid",
    component: MonthDayGridShowcase,
    tags: ["depth:1"],
  },
  {
    id: "pay-chain",
    label: "PayChain / StepChain",
    component: PayChainShowcase,
    tags: ["depth:2"],
  },
  {
    id: "config-glyphs",
    label: "DirectionGlyph / CadenceGlyph / AmountShapeGlyph",
    component: ConfigGlyphsShowcase,
    tags: ["depth:2"],
  },
  {
    id: "popover-field",
    label: "PopoverField / DayOfMonthField",
    component: PopoverFieldShowcase,
    tags: ["depth:2"],
  },
  {
    id: "shortcut-help",
    label: "ShortcutHelp",
    component: ShortcutHelpShowcase,
    tags: ["depth:2"],
  },
  {
    id: "slot-stack-chart",
    label: "SlotStackChart",
    component: SlotStackChartShowcase,
    tags: ["depth:2", "chart", "time", "data"],
  },
  {
    id: "weighted-group-card",
    label: "WeightedGroupCard",
    component: WeightedGroupCardShowcase,
    tags: ["depth:3"],
  },
  {
    id: "fixed-card",
    label: "FixedCard",
    component: FixedCardShowcase,
    tags: ["depth:2", "card", "modal"],
  },
  {
    id: "signed-text",
    label: "SignedText",
    component: SignedTextShowcase,
    tags: ["depth:2", "data"],
  },
  {
    id: "proportion-bar",
    label: "ProportionBar",
    component: ProportionBarShowcase,
    tags: ["depth:2", "chart"],
  },
  {
    id: "stat-headline",
    label: "StatHeadline",
    component: StatHeadlineShowcase,
    tags: ["depth:3", "data"],
  },
  {
    id: "balance-tile",
    label: "BalanceTile",
    component: BalanceTileShowcase,
    tags: ["depth:3", "card"],
  },
  {
    id: "ranged-sparkline",
    label: "RangedSparkline",
    component: RangedSparklineShowcase,
    tags: ["depth:2", "chart"],
  },
  {
    id: "breakdown-row",
    label: "BreakdownRow",
    component: BreakdownRowShowcase,
    tags: ["depth:3", "data"],
  },
  {
    id: "sub-header",
    label: "SubHeader",
    component: SubHeaderShowcase,
    tags: ["depth:2"],
  },
  {
    id: "tabbed-card",
    label: "TabbedCard",
    component: TabbedCardShowcase,
    tags: ["depth:2"],
  },
  {
    id: "stacked-chart-frame",
    label: "StackedChartFrame",
    component: StackedChartFrameShowcase,
    tags: ["depth:2"],
  },
  {
    id: "folding-segmented-control",
    label: "FoldingSegmentedControl",
    component: FoldingSegmentedControlShowcase,
    tags: ["depth:2"],
  },
  {
    id: "folder-tab",
    label: "FolderTab",
    component: FolderTabShowcase,
    tags: ["depth:1"],
  },
  {
    id: "tab-tray",
    label: "TabTray",
    component: TabTrayShowcase,
    tags: ["depth:2"],
  },
  {
    id: "phone-builder-page",
    label: "Phone builder page",
    component: PhoneBuilderPageShowcase,
    tags: ["depth:2"],
  },
  {
    id: "tooltip-icon-button",
    label: "TooltipIconButton",
    component: TooltipIconButtonShowcase,
    tags: ["depth:2"],
  },
  {
    id: "tooltip-table",
    label: "TooltipTable",
    component: TooltipTableShowcase,
    tags: ["depth:2"],
  },
  {
    id: "month-fit-grid",
    label: "MonthFitGrid",
    component: MonthFitGridShowcase,
    tags: ["depth:1"],
  },
  {
    id: "month-heat-calendar",
    label: "MonthHeatCalendar",
    component: MonthHeatCalendarShowcase,
    tags: ["depth:2"],
  },
  {
    id: "board-grid",
    label: "BoardGrid",
    component: BoardGridShowcase,
    tags: ["depth:1"],
  },
  {
    id: "gauge-tiles-panel",
    label: "GaugeTilesPanel",
    component: GaugeTilesPanelShowcase,
    tags: ["depth:2"],
  },
  {
    id: "gauge-tiles-layout",
    label: "GaugeTilesLayout",
    component: GaugeTilesLayoutShowcase,
    tags: ["depth:1"],
  },
  {
    id: "pay-slider",
    label: "PaySlider",
    component: PaySliderShowcase,
    tags: ["depth:1"],
  },
  {
    id: "pay-row",
    label: "PayRow",
    component: PayRowShowcase,
    tags: ["depth:2"],
  },
  {
    id: "pay-row-stacked",
    label: "PayRow (two lines)",
    component: PayRowStackedShowcase,
    tags: ["depth:2"],
  },
  {
    id: "layout-structure",
    label: "Page structure (boxes)",
    component: LayoutStructureShowcase,
    tags: ["depth:2"],
  },
  {
    id: "panel-region-grid",
    label: "PanelRegionGrid",
    component: PanelRegionGridShowcase,
    tags: ["depth:1"],
  },
  {
    id: "proto-gaps",
    label: "Scenarios prototype parts (review)",
    component: ProtoGapsShowcase,
    tags: ["depth:2"],
  },
  {
    id: "undo-redo-control",
    label: "UndoRedoControl",
    component: UndoRedoControlShowcase,
    tags: ["depth:3"],
  },
  {
    id: "page-shortcuts",
    label: "PageShortcuts",
    component: PageShortcutsShowcase,
    tags: ["depth:3"],
  },
  {
    id: "contract-type-card",
    label: "ContractTypeCard",
    component: ContractTypeCardShowcase,
    tags: ["depth:4"],
  },
  {
    id: "contract-type-details",
    label: "ContractTypeDetails",
    component: ContractTypeDetailsShowcase,
    tags: ["depth:3"],
  },
  {
    id: "charts-tray-layout",
    label: "ChartsTrayLayout",
    component: ChartsTrayLayoutShowcase,
    tags: ["depth:3"],
  },
  {
    id: "month-badge-table",
    label: "MonthBadgeTable",
    component: MonthBadgeTableShowcase,
    tags: ["depth:3"],
  },
  {
    id: "asset-card",
    label: "AssetCard",
    component: AssetCardShowcase,
    tags: ["depth:3"],
  },
  {
    id: "division-card",
    label: "DivisionCard",
    component: DivisionCardShowcase,
    tags: ["depth:3"],
  },
  {
    id: "profit-loss-bar",
    label: "ProfitLossBar",
    component: ProfitLossBarShowcase,
    tags: ["depth:1"],
  },
  {
    id: "horizon-picker",
    label: "HorizonPicker",
    component: HorizonPickerShowcase,
    tags: ["depth:2"],
  },
  {
    id: "nav-tabs",
    label: "NavTabs",
    component: NavTabsShowcase,
    tags: ["depth:1"],
  },
  {
    id: "top-bar-actions",
    label: "TopBarActions",
    component: TopBarActionsShowcase,
    tags: ["depth:4"],
  },
  {
    id: "cashflow-chart-card",
    label: "CashflowChartCard",
    component: CashflowChartCardShowcase,
    tags: ["depth:3"],
  },
  {
    id: "picker",
    label: "Picker",
    component: PickerShowcase,
    tags: ["depth:1"],
  },
  {
    id: "short-date-range",
    label: "ShortDateRange",
    component: ShortDateRangeShowcase,
    tags: ["depth:2", "time"],
  },
  {
    id: "list-header",
    label: "ListHeader",
    component: ListHeaderShowcase,
    tags: ["depth:2"],
  },
  {
    id: "also-here",
    label: "AlsoHere",
    component: AlsoHereShowcase,
    tags: ["depth:2"],
  },
  {
    id: "assembly-tree",
    label: "AssemblyTree",
    component: AssemblyTreeShowcase,
    tags: ["depth:3"],
  },
  {
    id: "named-pair",
    label: "NamedPair",
    component: NamedPairShowcase,
    tags: ["depth:3"],
  },
  {
    id: "outcome-cards",
    label: "OutcomeCards",
    component: OutcomeCardsShowcase,
    tags: ["depth:3"],
  },
  {
    id: "choice-cards",
    label: "ChoiceCards",
    component: ChoiceCardsShowcase,
    tags: ["depth:3"],
  },
  {
    id: "cashflow-compare-card",
    label: "CashflowCompareCard",
    component: CashflowCompareCardShowcase,
    tags: ["depth:4"],
  },
  {
    id: "action-pill",
    label: "ActionPill",
    component: ActionPillShowcase,
    tags: ["depth:2"],
  },
  {
    id: "filter-box",
    label: "FilterBox",
    component: FilterBoxShowcase,
    tags: ["depth:2"],
  },
  {
    id: "table-sift",
    label: "SiftedTable",
    component: TableSiftShowcase,
    tags: ["depth:3"],
  },
  {
    id: "choice-stacks",
    label: "ChoiceStacks",
    component: ChoiceStacksShowcase,
    tags: ["depth:5"],
  },
  {
    id: "dated-choice-cards",
    label: "DatedChoiceCards",
    component: DatedChoiceCardsShowcase,
    tags: ["depth:5"],
  },
  {
    id: "category-mark",
    label: "CategoryMark",
    component: CategoryMarkShowcase,
    tags: ["depth:1"],
  },
  {
    id: "scatter-chart",
    label: "ScatterChart",
    component: ScatterChartShowcase,
    tags: ["depth:2"],
  },
  {
    id: "column-chart",
    label: "ColumnChart",
    component: ColumnChartShowcase,
    tags: ["depth:2"],
  },
  {
    id: "noted-card",
    label: "NotedCard",
    component: NotedCardShowcase,
    tags: ["depth:2"],
  },
  {
    id: "slider-beside",
    label: "SliderBeside",
    component: SliderBesideShowcase,
    tags: ["depth:2"],
  },
  {
    id: "file-picker-button",
    label: "FilePickerButton",
    component: FilePickerButtonShowcase,
    tags: ["depth:2"],
  },
  {
    id: "centered-page",
    label: "CenteredPage",
    component: CenteredPageShowcase,
    tags: ["depth:2"],
  },
  {
    id: "answer-line",
    label: "AnswerLine",
    component: AnswerLineShowcase,
    tags: ["depth:2"],
  },
  {
    id: "article-page",
    label: "ArticlePage",
    component: ArticlePageShowcase,
    tags: ["depth:3"],
  },
  {
    id: "report-page",
    label: "ReportPage",
    component: ReportPageShowcase,
    tags: ["depth:2"],
  },
  {
    id: "share-bar-list",
    label: "ShareBarList",
    component: ShareBarListShowcase,
    tags: ["depth:2"],
  },
  {
    id: "scenario-outcome-row",
    label: "ScenarioOutcomeRow",
    component: ScenarioOutcomeRowShowcase,
    tags: ["depth:3"],
  },
  {
    id: "captioned-field",
    label: "CaptionedField",
    component: CaptionedFieldShowcase,
    tags: ["depth:2"],
  },
  {
    id: "chip-choice",
    label: "ChipChoice",
    component: ChipChoiceShowcase,
    tags: ["depth:2"],
  },
  {
    id: "record-form",
    label: "RecordForm",
    component: RecordFormShowcase,
    tags: ["depth:3"],
  },
  {
    id: "list-detail-panes",
    label: "ListDetailPanes",
    component: ListDetailPanesShowcase,
    tags: ["depth:2"],
  },
  {
    id: "entry-row",
    label: "EntryRow",
    component: EntryRowShowcase,
    tags: ["depth:2"],
  },
  {
    id: "trend-list",
    label: "TrendList",
    component: TrendListShowcase,
    tags: ["depth:3"],
  },
  {
    id: "described-choice-card",
    label: "DescribedChoiceCard",
    component: DescribedChoiceCardShowcase,
    tags: ["depth:2"],
  },
  {
    id: "preview-grid",
    label: "PreviewGrid",
    component: PreviewGridShowcase,
    tags: ["depth:2"],
  },
  {
    id: "attention-ring",
    label: "AttentionRing",
    component: AttentionRingShowcase,
    tags: ["depth:1"],
  },
  {
    id: "step-tables",
    label: "StepTables",
    component: StepTablesShowcase,
    tags: ["depth:2"],
  },
  {
    id: "print-report",
    label: "PrintReport",
    component: PrintReportShowcase,
    tags: ["depth:2"],
  },
  {
    id: "summary-step",
    label: "SummaryStep",
    component: SummaryStepShowcase,
    tags: ["depth:3"],
  },
  {
    id: "headed-step",
    label: "HeadedStep",
    component: HeadedStepShowcase,
    tags: ["depth:2"],
  },
  {
    id: "queue-step",
    label: "QueueStep",
    component: QueueStepShowcase,
    tags: ["depth:2"],
  },
  {
    id: "projection-bench",
    label: "ProjectionBench",
    component: ProjectionBenchShowcase,
    tags: ["depth:2"],
  },
  {
    id: "trend-figure-row",
    label: "TrendFigureRow",
    component: TrendFigureRowShowcase,
    tags: ["depth:2"],
  },
  {
    id: "keep-clear-popover",
    label: "KeepClearPopover",
    component: KeepClearPopoverShowcase,
    tags: ["depth:1"],
  },
  {
    id: "monthly-profit-loss-chart",
    label: "MonthlyProfitLossChart",
    component: MonthlyProfitLossChartShowcase,
    tags: ["depth:1"],
  },
  {
    id: "letter-report",
    label: "LetterReport",
    component: LetterReportShowcase,
    tags: ["depth:1"],
  },
  {
    id: "activity-chip",
    label: "ActivityChip",
    component: ActivityChipShowcase,
    tags: ["depth:1", "indicator", "chart"],
  },
  {
    id: "mode-line",
    label: "ModeLine",
    component: ModeLineShowcase,
    tags: ["depth:1"],
  },
  {
    id: "gesture-vocabulary",
    label: "GestureVocabulary",
    component: GestureVocabularyShowcase,
    tags: ["depth:2"],
  },
  {
    id: "phrase-text",
    label: "PhraseText",
    component: PhraseTextShowcase,
    tags: ["depth:1"],
  },
  {
    id: "fill-vessel",
    label: "FillVessel",
    component: FillVesselShowcase,
    tags: ["depth:1"],
  },
  {
    id: "target-share-bar",
    label: "TargetShareBar",
    component: TargetShareBarShowcase,
    tags: ["depth:1"],
  },
  {
    id: "skeleton-line",
    label: "SkeletonLine",
    component: SkeletonLineShowcase,
    tags: ["depth:1"],
  },
  {
    id: "loading-section",
    label: "LoadingSection",
    component: LoadingSectionShowcase,
    tags: ["depth:1"],
  },
  {
    id: "row-skeleton",
    label: "RowSkeleton",
    component: RowSkeletonShowcase,
    tags: ["depth:2"],
  },
  {
    id: "table-skeleton",
    label: "TableSkeleton",
    component: TableSkeletonShowcase,
    tags: ["depth:2"],
  },
  {
    id: "card-skeleton",
    label: "CardSkeleton",
    component: CardSkeletonShowcase,
    tags: ["depth:2"],
  },
  {
    id: "page-skeleton",
    label: "PageSkeleton",
    component: PageSkeletonShowcase,
    tags: ["depth:3"],
  },
  // Generated component entries (npm run new:component) — appended above this line.
  {
    id: "channel-chart",
    label: "ChannelChart",
    component: ChannelChartShowcase,
    tags: ["depth:2", "chart", "data"],
  },
  {
    id: "banded-series-chart",
    label: "BandedSeriesChart",
    component: BandedSeriesChartShowcase,
    tags: ["depth:2", "chart", "data"],
  },
  {
    id: "series-tile",
    label: "SeriesTile",
    component: SeriesTileShowcase,
    tags: ["depth:2", "card", "chart"],
  },
  {
    id: "grouped-chip-picker",
    label: "GroupedChipPicker",
    component: GroupedChipPickerShowcase,
    tags: ["depth:2", "chip", "form"],
  },
  {
    id: "fullscreen-box",
    label: "FullscreenBox",
    component: FullscreenBoxShowcase,
    tags: ["depth:1", "layout", "chart"],
  },
];

const TAG_CATEGORIES: { label: string; tags: string[] }[] = [
  {
    label: "Depth",
    tags: ["depth:0", "depth:1", "depth:2", "depth:3", "depth:4"],
  },
  {
    label: "Shape",
    tags: [
      "chart",
      "table",
      "list",
      "form",
      "layout",
      "feedback",
      "navigation",
      "indicator",
      "container",
      "text",
    ],
  },
  { label: "Domain", tags: ["data", "time", "math", "status", "chat"] },
];

const itemById = new Map(items.map((i) => [i.id, i]));

const TOTAL_ITEMS = items.length;

// scripts/visual-qa.mjs opens each of these showcases in each theme.
Object.assign(window, {
  __SUI_GALLERY__: {
    showcases: items.map((i) => i.id),
    themes: Object.keys(THEMES),
  },
});

type Route = { id: string | null; tags: Set<string>; query: string };

const parseHash = (hash: string): Route => {
  const raw = hash.replace(/^#\/?/, "");
  const [path, queryStr = ""] = raw.split("?");
  const segments = path.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? null;
  const id = last && itemById.has(last) ? last : null;
  const params = new URLSearchParams(queryStr);
  const tags = new Set((params.get("tags") ?? "").split(",").filter(Boolean));
  const query = params.get("q") ?? "";
  return { id, tags, query };
};

const buildHash = (
  id: string | null,
  tags: Set<string>,
  query: string,
): string => {
  const path = id ?? "";
  const params = new URLSearchParams();
  if (tags.size > 0) params.set("tags", [...tags].sort().join(","));
  if (query.trim()) params.set("q", query.trim());
  const qs = params.toString();
  return `#/${path}${qs ? `?${qs}` : ""}`;
};

const App: Component = () => {
  const initial = parseHash(location.hash);
  const fallbackId = items[0]?.id ?? "";
  const [activeId, setActiveId] = createSignal(initial.id ?? fallbackId);
  const [selectedTags, setSelectedTags] = createSignal<Set<string>>(
    initial.tags,
  );
  const [query, setQuery] = createSignal(initial.query);

  const syncHash = () => {
    location.hash = buildHash(activeId(), selectedTags(), query());
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
    syncHash();
  };

  const clearTags = () => {
    setSelectedTags(new Set<string>());
    syncHash();
  };

  const navigate = (id: string, pushHash = true) => {
    setActiveId(id);
    if (pushHash) syncHash();
  };

  // Filter items: AND across categories, OR within. Text query AND on top.
  const matches = (item: Item, tags: Set<string>, q: string): boolean => {
    if (q && !item.label.toLowerCase().includes(q.toLowerCase())) return false;
    if (tags.size === 0) return true;
    for (const cat of TAG_CATEGORIES) {
      const catSelected = cat.tags.filter((t) => tags.has(t));
      if (catSelected.length === 0) continue;
      const itemHasAny = catSelected.some((t) => item.tags.includes(t));
      if (!itemHasAny) return false;
    }
    return true;
  };

  const filteredItems = createMemo(() => {
    const tags = selectedTags();
    const q = query();
    return items.filter((i) => matches(i, tags, q));
  });

  const currentSetIds = createMemo(
    () => new Set(filteredItems().map((i) => i.id)),
  );

  const computeStatsFor = (tag: string): PillStats => {
    const sel = selectedTags();
    const q = query();
    const active = sel.has(tag);
    const next = new Set(sel);
    if (active) next.delete(tag);
    else next.add(tag);
    const newSet = new Set(
      items.filter((i) => matches(i, next, q)).map((i) => i.id),
    );
    const cur = currentSetIds();
    let added = 0;
    let removed = 0;
    for (const id of newSet) if (!cur.has(id)) added++;
    for (const id of cur) if (!newSet.has(id)) removed++;
    return {
      active,
      currentCount: cur.size,
      newCount: newSet.size,
      added,
      removed,
    };
  };

  // Group filtered items by depth (depth:N or "Other" for untagged).
  // Items tagged "workshop" are surfaced via the dedicated sidebar link,
  // not in the depth-grouped list.
  const groupedItems = createMemo(() => {
    const filtered = filteredItems().filter(
      (i) => !i.tags.includes("workshop"),
    );
    const groups: { label: string; items: Item[] }[] = [
      { label: "Depth 0 (primitive)", items: [] },
      { label: "Depth 1", items: [] },
      { label: "Depth 2", items: [] },
      { label: "Depth 3", items: [] },
      { label: "Depth 4", items: [] },
      { label: "Other", items: [] },
    ];
    for (const item of filtered) {
      const depthTag = item.tags.find((t) => t.startsWith("depth:"));
      if (depthTag === "depth:0") groups[0].items.push(item);
      else if (depthTag === "depth:1") groups[1].items.push(item);
      else if (depthTag === "depth:2") groups[2].items.push(item);
      else if (depthTag === "depth:3") groups[3].items.push(item);
      else if (depthTag === "depth:4") groups[4].items.push(item);
      else groups[5].items.push(item);
    }
    for (const g of groups)
      g.items.sort((a, b) => a.label.localeCompare(b.label));
    return groups.filter((g) => g.items.length > 0);
  });

  // Sync hash → state on browser back/forward
  onMount(() => {
    const handler = () => {
      const r = parseHash(location.hash);
      if (r.id) setActiveId(r.id);
      setSelectedTags(r.tags);
      setQuery(r.query);
    };
    window.addEventListener("hashchange", handler);
    onCleanup(() => window.removeEventListener("hashchange", handler));
  });

  // Set initial hash if missing
  if (!location.hash) syncHash();

  const matchCount = () => filteredItems().length;

  return (
    <div class="showcase">
      <nav class="showcase__sidebar">
        <div class="showcase__sidebar-head">
          <div class="showcase__brand">
            <div class="showcase__brand-row">
              <div>
                <h1>Solid Components</h1>
                <p>SolidJS Component Library</p>
              </div>
              <a
                class="health-link"
                href="#/health"
                title="SUI health — ratchet metrics"
              >
                <Icon name="stethoscope" size="sm" />
              </a>
            </div>
            <ThemeSwitcher />
          </div>

          <button
            type="button"
            class={`workshop-link ${activeId() === "workshop" ? "workshop-link--active" : ""}`}
            onClick={() => navigate("workshop")}
            title="Live focus area for whatever's being worked on"
          >
            Workshop
          </button>

          <For each={workshopBenchItems}>
            {(bench) => (
              <button
                type="button"
                class={`workshop-link workshop-link--bench ${activeId() === bench.id ? "workshop-link--active" : ""}`}
                onClick={() => navigate(bench.id)}
                title="Workshop bench (in-progress component)"
              >
                {bench.label}
              </button>
            )}
          </For>

          <button
            type="button"
            class="workshop-link"
            onClick={() => {
              location.hash = "#/layouts";
            }}
            title="Gallery of saved default layouts"
          >
            Layouts →
          </button>

          <div class="showcase__tags">
            <For each={TAG_CATEGORIES}>
              {(cat) => (
                <div class="tag-category">
                  <div class="tag-category__label">{cat.label}</div>
                  <div class="tag-category__pills">
                    <For each={cat.tags}>
                      {(tag) => (
                        <TagPill
                          tag={tag}
                          stats={computeStatsFor(tag)}
                          onToggle={() => toggleTag(tag)}
                          totalItems={TOTAL_ITEMS}
                        />
                      )}
                    </For>
                  </div>
                </div>
              )}
            </For>
            <Show when={selectedTags().size > 0}>
              <button type="button" class="tag-clear" onClick={clearTags}>
                Clear filters ({matchCount()} match
                {matchCount() === 1 ? "" : "es"})
              </button>
            </Show>
          </div>

          <div class="showcase__filter">
            <input
              type="search"
              class="showcase__filter-input"
              placeholder="Filter by name…"
              value={query()}
              onInput={(e) => {
                setQuery(e.currentTarget.value);
                syncHash();
              }}
            />
          </div>
        </div>

        <div class="showcase__sidebar-list">
          <For each={groupedItems()}>
            {(group) => (
              <div class="nav-group">
                <div class="nav-group__toggle nav-group__toggle--static">
                  {group.label}{" "}
                  <span class="nav-group__count">{group.items.length}</span>
                </div>
                <div class="nav-group__items">
                  <For each={group.items}>
                    {(item) => (
                      <button
                        class={`nav-item ${activeId() === item.id ? "nav-item--active" : ""}`}
                        onClick={() => navigate(item.id)}
                        title={item.tags.join(" · ")}
                      >
                        {item.label}
                      </button>
                    )}
                  </For>
                </div>
              </div>
            )}
          </For>
        </div>
      </nav>

      <main class="showcase__content">
        <Dynamic
          component={itemById.get(activeId())?.component}
          onNavigate={navigate}
        />
      </main>
    </div>
  );
};

const Root: Component = () => {
  const [route, setRoute] = createSignal(location.hash);
  onMount(() => {
    const onHash = () => setRoute(location.hash);
    window.addEventListener("hashchange", onHash);
    onCleanup(() => window.removeEventListener("hashchange", onHash));
  });
  return (
    <Show
      when={route().startsWith("#/health")}
      fallback={
        <Show
          when={route().startsWith("#/layouts")}
          fallback={
            <Show when={route().startsWith("#/sandbox")} fallback={<App />}>
              <Sandbox />
            </Show>
          }
        >
          <LayoutsGallery />
        </Show>
      }
    >
      <HealthView />
    </Show>
  );
};

render(() => <Root />, document.getElementById("root")!);
