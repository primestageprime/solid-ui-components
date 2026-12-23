// ============================================
// BrandLink — Atomic (Depth 1)
// Tags: shows:link, does:navigate, role:header
// Owns BrandLink.css. Composes TextLabel.
//
// The app's name in its top bar, as a real link to the app's first page. It
// never handles the click: a client-side router's link delegation sees a plain
// click, and a new-tab click works. Use it as the `title` of an AppTopBar.
// ============================================
import type { Component } from "solid-js";
import { TextLabel } from "../Text";
import "./BrandLink.css";

export interface BrandLinkProps {
  /** The app's name. */
  name: string;
  /** The address of the app's first page. */
  href: string;
}

/** The app's name, as a link to its first page. */
export const BrandLink: Component<BrandLinkProps> = (props) => (
  <a class="sui-brand-link" href={props.href}>
    <TextLabel>{props.name}</TextLabel>
  </a>
);
