// Table field — identityLink (Depth 1: composes LongTextCell).
// The IdentityLink cell (ruled 2026-07-18): an entity that has a detail page
// displays its name AS the link to that page by default. The href derivation
// is configure-time — the cell never understands the entity's routing; an
// optional glyph fn renders a leading type icon. Name geometry (expanding,
// ellipsis + tooltip); renders a plain anchor — SPA routers (@solidjs/router)
// intercept same-origin anchor clicks, so no router import is needed here.
import type { JSX } from "@solidjs/web";
import { LongTextCell } from "../textCells";
import { geo as nameGeo, sizedNameGeo } from "./name";
import { floorGeoAtLabel, humanize, type FieldCol, type FieldGeo } from "./shared";

export interface IdentityLinkColOpts<T> {
  /** Configure-time routing: the entity's detail-page href for this row. */
  href: (row: T) => string;
  /** Optional leading glyph (e.g. an entity-type icon). */
  glyph?: (row: T) => JSX.Element;
  /** Header label (default: humanized key). */
  header?: string;
  /** Recede knob (ruled 2026-07-18): the name renders muted when true —
   *  a single boolean, not the Tone vocabulary (e.g. already in the bag). */
  muted?: (row: T) => boolean;
}

const makeIdentityLinkCol =
  (colGeo: FieldGeo) =>
  <T,>(key: keyof T, opts: IdentityLinkColOpts<T>): FieldCol<T> => {
  const label = opts.header ?? humanize(String(key));
  const geo = floorGeoAtLabel(colGeo, label);
  return {
  id: String(key),
  header: label,
  width: geo.css,
  ellipsis: true,
  sortValue: (row) => String(row[key] ?? ""),
  geo,
  accessor: (row) => {
    const value = String(row[key] ?? "");
    // Blank, not a dead link (ruled 2026-07-18: no empty markers).
    if (value === "") return "";
    const muted = opts.muted?.(row) === true;
    return (
      <a
        class={
          muted ? "sui-identity-link sui-identity-link--muted" : "sui-identity-link"
        }
        href={opts.href(row)}
      >
        {opts.glyph?.(row)}
        <LongTextCell value={value} clampLines={1} reveal="tooltip" />
      </a>
    );
  },
  };
  };

/** The primary identity column for an entity with a detail page: the name is
 *  the link. Left-aligned flowing text at name geometry, sortable by name. */
export const identityLinkCol = makeIdentityLinkCol(nameGeo);

/** Curried sized identity links (ruled 2026-07-21): the identity column is
 *  usually the link, so the name size classes exist here too — pick the
 *  nearest 5-ch class ≥ the longest legitimate name. */
export const identityLink10Col = makeIdentityLinkCol(sizedNameGeo(10));
export const identityLink15Col = makeIdentityLinkCol(sizedNameGeo(15));
export const identityLink20Col = makeIdentityLinkCol(sizedNameGeo(20));
export const identityLink25Col = makeIdentityLinkCol(sizedNameGeo(25));
export const identityLink30Col = makeIdentityLinkCol(sizedNameGeo(30));
