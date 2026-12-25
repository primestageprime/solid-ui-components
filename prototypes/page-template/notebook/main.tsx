import { renderNotebook } from "../../page-kit/notebook/notebook";
import { GAPS } from "../needs/gaps";
import { FRICTION } from "../friction";
import { LOG } from "../log";

renderNotebook({ prototype: null /* the prototype artifact's link, from step 2 */, log: LOG, friction: FRICTION, gaps: GAPS });
