export { Chart } from "./Chart";
export type { ChartProps, ChartPickMeta } from "./Chart";
export { Grid } from "./Grid";
export type { GridProps } from "./Grid";
export { XAxis, YAxis } from "./Axes";
export type { AxisProps } from "./Axes";
export {
  LineSeries,
  AreaSeries,
  PointSeries,
  BarSeries,
  ReferenceLine,
} from "./Series";
export type {
  LineSeriesProps,
  AreaSeriesProps,
  PointSeriesProps,
  BarSeriesProps,
  BarSegment,
  ReferenceLineProps,
} from "./Series";
export { StackedAreaSeries } from "./StackedAreaSeries";
export type {
  StackedAreaSeriesProps,
  StackedAreaSeriesData,
  StackedAreaPoint,
} from "./StackedAreaSeries";
// The core (`buildStackedArea`) stays internal, as `buildDeviationBand` does:
// a consumer composes the SLOT, not the geometry. Only the types a caller
// needs to state its own data cross the barrel.
export type { StackedAreaCurve } from "./stackedArea";
export { Crosshair } from "./Crosshair";
export type { CrosshairProps, CrosshairSeries } from "./Crosshair";
export { DeviationBand } from "./DeviationBandMark";
export type { DeviationBandProps } from "./DeviationBandMark";
export { ChartLabels } from "./ChartLabels";
export { SlotTrack, SlotTrackSwatch } from "./SlotTrack";
export type {
  SlotTrackProps,
  SlotTrackSwatchProps,
  SlotState,
} from "./SlotTrack";
export { PointCaptions } from "./PointCaptions";
export type { PointCaptionsProps, CaptionSide } from "./PointCaptions";
export { XSpan } from "./XSpan";
export type { XSpanProps } from "./XSpan";
export { TickSeries } from "./TickSeries";
export type { TickSeriesProps } from "./TickSeries";
export { OutOfRangeMarkers } from "./OutOfRangeMarkers";
export { ExcursionMarks, EXCURSION_MARK_RISE } from "./ExcursionMarks";
export type { ExcursionMarksProps } from "./ExcursionMarks";
export { ExactPlotClip } from "./ExactPlotClip";
export { excursions, mergeOverlapping } from "./excursions";
export type {
  Excursion,
  ExcursionEdge,
  ExcursionMark,
  ExcursionPoint,
} from "./excursions";
export type {
  OutOfRangeMarkersProps,
  OutOfRangePoint,
} from "./OutOfRangeMarkers";
export { outOfRange, edgeLabelX } from "./outOfRange";
export type { OutOfRange, EdgeMarker, RangePoint } from "./outOfRange";
export { GapBracket, gapMidpoint } from "./GapBracket";
export type { GapBracketProps } from "./GapBracket";
export { buildGapBracket } from "./gapBracketGeometry";
export type {
  GapBracketGeometry,
  GapBracketMark,
  GapBracketSegment,
  GapBracketTickAlign,
} from "./gapBracketGeometry";
export type { ChartLabelsProps } from "./ChartLabels";
export { ChartReadoutLines } from "./Readout";
export type { ChartReadout, ChartReadoutLine } from "./Readout";
export { barSeriesColor, stackSeriesColor } from "./seriesColor";
export { ChartTooltip } from "./Tooltip";
export type { ChartTooltipProps } from "./Tooltip";
export { useChart } from "./context";
export type { ChartContextValue, Margin } from "./context";
export { linearScale, scaleTime, domainOf } from "./scales";
export type { Scale, TimeScale } from "./scales";

// Shared slot pointer types.
export { slotId } from "./slot-types";
export type {
  Id,
  ClickHandler,
  HoverHandler,
  DblClickHandler,
} from "./slot-types";

// Shape primitives.
export { ShapeGlyph, DEFAULT_GLYPH_SIZE } from "./shapes";
export type { Shape, Descriptor } from "./shapes";

// Slot family.
export {
  HighlightSegments,
  createHighlightSegments,
} from "./HighlightSegments";
export type {
  HighlightSegment,
  HighlightSegmentsProps,
  HighlightSegmentsDataProps,
} from "./HighlightSegments";
export * from "./HighlightSegments.variants";

export { TimelineBar, createTimelineBar } from "./TimelineBar";
export type {
  TimelineBarDatum,
  TimelineBarProps,
  TimelineBarDataProps,
} from "./TimelineBar";
export * from "./TimelineBar.variants";
export { SpanLanes, createSpanLanes } from "./SpanLanes";
export type {
  SpanDisplayProps,
  SpanLanesDataProps,
  SpanLanesOverrides,
  SpanLanesProps,
} from "./SpanLanes";
export {
  layoutSpans,
  packSpans,
  spanExtent,
  spanRowCount,
} from "./spanLanesGeometry";
export type {
  Extent as SpanExtent,
  LaidSegment,
  LaidSpan,
  PackedSpan,
  RowGeometry,
  SpanDatum,
  SpanSegment,
} from "./spanLanesGeometry";
export {
  createSpanBadge,
  createSpanEndLabels,
  createSpanRing,
} from "./spanAdornments";
export type { SpanCorner } from "./spanAdornments";

export { PinMarkers, createPinMarkers } from "./PinMarkers";
export type {
  Pin,
  PinMarkersLane,
  PinMarkersProps,
  PinMarkersDataProps,
  PinMarkersRenderContext,
} from "./PinMarkers";
export * from "./PinMarkers.variants";

export { GhostPin, createGhostPin } from "./GhostPin";
export type { GhostPinProps, GhostPinDataProps } from "./GhostPin";
export * from "./GhostPin.variants";

export { GhostArc, createGhostArc } from "./GhostArc";
export type { GhostArcProps, GhostArcDataProps, ArcPoint } from "./GhostArc";
export * from "./GhostArc.variants";

export { DragRangeSelect, createDragRangeSelect } from "./DragRangeSelect";
export type {
  DragRangeSelectProps,
  DragRangeSelectDataProps,
} from "./DragRangeSelect";
export * from "./DragRangeSelect.variants";

export {
  CurrentValueIndicator,
  createCurrentValueIndicator,
} from "./CurrentValueIndicator";
export type {
  CurrentValue,
  CurrentValueIndicatorProps,
  CurrentValueIndicatorDataProps,
} from "./CurrentValueIndicator";
export * from "./CurrentValueIndicator.variants";
export { ValueHandle } from "./ValueHandle";
export type { ValueHandleProps, ValueHandleMeta } from "./ValueHandle";
export {
  createPlotLock,
  lockedInsets,
  lockLabelMode,
  dayCellX,
  dayCellEnds,
  dayCount,
  hoverDayOf,
} from "./plotLock";
export type {
  PlotLock,
  PlotLockMember,
  PlotLockReport,
  PlotLockOptions,
  PlotLabelMode,
  PlotInsets,
  PlotTick,
  SharedHoverMember,
} from "./plotLock";
