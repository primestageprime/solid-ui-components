// ============================================
// ArticlePage — Composite (Depth 3)
// Tags: shows:text, shows:link, does:scroll, data:text, role:shell
// Composes Box + WarningSurface + Markdown + StandaloneLink + Text. Zero CSS.
//
// A page that is one long text to read: terms, a privacy policy, release notes.
// An optional notice over it ("Draft"), the title, the text from markdown, and
// a link out at the end. The lines stop at a width that reads well.
// ============================================
import { type Component, Show } from "solid-js";
import { createBox } from "../Layout";
import { Markdown } from "../Markdown";
import { StandaloneLink } from "../Navigation";
import { WarningSurface } from "../Surface";
import { createText } from "../Text";

const Room = createBox({
  style: {
    height: "100%",
    "box-sizing": "border-box",
    overflow: "auto",
    padding: "32px 16px",
  },
});
const Measure = createBox({
  style: { "max-width": "760px", margin: "0 auto" },
});
const NoticeRoom = createBox({ style: { "margin-bottom": "20px" } });
const EndRoom = createBox({ style: { "margin-top": "24px" } });
const Title = createText({
  variant: "title",
  as: "h1",
  style: { margin: "0" },
});

const NoticeText = createText({
  variant: "body",
  style: {
    "font-size": "13px",
    "font-weight": "600",
    color: "var(--sui-warning)",
  },
});

export interface ArticlePageProps {
  title: string;
  /** The text, in markdown. */
  source: string;
  /** What the reader must know first, such as that the text is a draft. */
  notice?: string;
  /** The way out, under the text. An arrow comes before its words. */
  back: { readonly href: string; readonly label: string };
}

/**
 * @example
 *   <ArticlePage
 *     title="Privacy Policy"
 *     notice="Draft pending legal review."
 *     source={PRIVACY}
 *     back={{ href: "/", label: "Back to the app" }}
 *   />
 */
export const ArticlePage: Component<ArticlePageProps> = (props) => (
  <Room>
    <Measure>
      <Show when={props.notice}>
        {(words) => (
          <NoticeRoom>
            <WarningSurface>
              <NoticeText>{words()}</NoticeText>
            </WarningSurface>
          </NoticeRoom>
        )}
      </Show>
      <Title>{props.title}</Title>
      <Markdown source={props.source} />
      <EndRoom>
        <StandaloneLink href={props.back.href}>
          ← {props.back.label}
        </StandaloneLink>
      </EndRoom>
    </Measure>
  </Room>
);
