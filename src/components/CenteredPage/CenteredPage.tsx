// ============================================
// CenteredPage — Composite (Depth 2)
// Tags: shows:header, does:layout, data:text, role:shell
// Composes Box + NarrowStack + Text variants. Zero CSS.
//
// A page with one short job and no app bar: sign in, accept an invite, connect
// an account, finish a set-up step. A title, an optional sentence, then the
// content, in one narrow column in the middle of the page.
//
// The title stands at ONE height, in the upper third. The column is not centred
// top to bottom: steps and answers have different heights, and the title would
// jump each time the content changes. Long content runs down and scrolls.
// ============================================
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createBox, createStack } from "../Layout";
import { TextBody, createText } from "../Text";

const Room = createBox({
  style: {
    height: "100%",
    "box-sizing": "border-box",
    overflow: "auto",
    padding: "clamp(24px, 22vh, 220px) 16px 48px",
  },
});
const PageColumn = createStack({
  gap: "sm",
  style: { width: "100%", "max-width": "440px", margin: "0 auto" },
});
const Title = createText({
  variant: "title",
  as: "h1",
  style: { margin: "0" },
});

export interface CenteredPageProps {
  title: string;
  /** One sentence under the title: what the page is for. */
  sentence?: JSX.Element;
  children?: JSX.Element;
}

/**
 * @example
 *   <CenteredPage title="Connect QuickBooks" sentence="Sign in to connect your account.">
 *     <SmallPrimaryButton onClick={login}>Sign in</SmallPrimaryButton>
 *   </CenteredPage>
 */
export const CenteredPage: Component<CenteredPageProps> = (props) => (
  <Room>
    <PageColumn>
      <Title>{props.title}</Title>
      <Show when={props.sentence}>
        {(words) => <TextBody>{words()}</TextBody>}
      </Show>
      {props.children}
    </PageColumn>
  </Room>
);
