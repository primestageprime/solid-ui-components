// Timeline's constraints come from the one place every page run reads.
import { VIEWS } from "../../page-kit/constraints/primestage";

export const view = VIEWS.timeline;
export type Id = keyof typeof view.holds;
