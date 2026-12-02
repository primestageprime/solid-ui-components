// RankedTable is data-only (no curried variant, the SortableList exemption), so
// the component itself is exported; rankMove's functions are its pure companions.
export { RankedTable, RANKED_ROW } from "./RankedTable";
export type { RankedTableProps, RankedTableHeaders } from "./RankedTable";
export { applyRankMove, stepRankMove, rankMoveAt } from "./rankMove";
export type { RankMove, RowExtent } from "./rankMove";
