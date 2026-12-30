// lastReviewedAt: 2026-05-28
// lastReviewedBy: adlai.arnold
// ============================================
// Link — Atomic (Depth 1)
// Tags: shows:link, shows:text, does:navigate, data:scalar, role:inline
// Owns CSS (Link.css), no component imports.
// Minimal anchor wrapper with accent color.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { splitProps, classText } from "../../internal/solid-compat";
import "./Link.css";

export interface LinkProps
  extends JSX.AnchorHTMLAttributes<HTMLAnchorElement> {}

export const Link: Component<LinkProps> = (props) => {
  const [local, others] = splitProps(props, ["class", "children"]);

  const classes = () => {
    const classList = ["link"];
    if (local.class) classList.push(classText(local.class));
    return classList.join(" ");
  };

  return (
    <a class={classes()} {...others}>
      {local.children}
    </a>
  );
};

/**
 * NewTabLink — curried Link that always opens in a new tab.
 */
export const NewTabLink: Component<LinkProps> = (props) => {
  return <Link target="_blank" rel="noopener noreferrer" {...props} />;
};

/**
 * StandaloneLink — a link that stands on a line of its own ("Back to Settings"), where
 * Link is for a link inside a line of text. A finger gets 44px to tap.
 */
export const StandaloneLink: Component<LinkProps> = (props) => (
  <Link {...props} class="link--standalone" />
);

/**
 * SentenceLink — a link that reads as part of its text: the page's main text color,
 * underlined, at the size and weight of the line it stands in. For a link that is the message
 * itself ("Import your books or set your starting balance"), where Link is an action beside it.
 */
export const SentenceLink: Component<LinkProps> = (props) => (
  <Link {...props} class="link--sentence" />
);
