// ============================================
// BrandMark — Atomic (Depth 1)
// Tags: shows:icon, shows:text, does:view, role:header
// Owns BrandMark.css; no component imports.
//
// The app's name in the header, after its mark: a small badge in the primary
// colour, then the name in the brand type. The theme draws both through
// treatment tokens (`--sui-brand-*`): the old themes a 18px rounded square
// and a 13px semibold name; Material 3 a 22px scalloped badge (the expressive
// shape set) and a 17px heavy, widened name. A call site passes the name.
//
// The mark is decorative (aria-hidden): the name is the label. Pass `href`
// to make the whole mark a link home.
// ============================================
import { type Component, type JSX, Show, mergeProps, splitProps } from "solid-js";
import "./BrandMark.css";

export interface BrandMarkProps extends Omit<JSX.HTMLAttributes<HTMLElement>, "children"> {
  /** The app's name. */
  name: string;
  /** A link home: the mark becomes an `<a>`. */
  href?: string;
}

export const BrandMark: Component<BrandMarkProps> = (props) => {
  const [local, others] = splitProps(props, ["name", "href", "class"]);
  const classes = () => (local.class ? `sui-brand-mark ${local.class}` : "sui-brand-mark");
  const body = (): JSX.Element => (
    <>
      <span class="sui-brand-mark__badge" aria-hidden="true" />
      <span class="sui-brand-mark__name">{local.name}</span>
    </>
  );
  return (
    <Show
      when={local.href}
      fallback={
        <span class={classes()} {...others}>
          {body()}
        </span>
      }
    >
      {(href) => (
        <a class={classes()} href={href()} {...(others as JSX.AnchorHTMLAttributes<HTMLAnchorElement>)}>
          {body()}
        </a>
      )}
    </Show>
  );
};

/** What a curried variant bakes: nothing yet; the theme draws the mark. */
export type BrandMarkOverrides = Pick<BrandMarkProps, never>;

/** What a call site passes: the name, and a link home if any (data). */
export type BrandMarkDataProps = Omit<BrandMarkProps, keyof BrandMarkOverrides>;

export function createBrandMark(defaults: BrandMarkOverrides): Component<BrandMarkDataProps> {
  return (props) => <BrandMark {...mergeProps(defaults, props)} />;
}

/** The app header's brand: the theme's badge, then the name. */
export const HeaderBrandMark: Component<BrandMarkDataProps> = createBrandMark({});
