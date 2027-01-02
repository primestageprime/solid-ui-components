// ============================================
// CardSkeleton — Composite (Depth 2)
// Tags: shows:placeholder, shows:card, does:view, data:scalar, role:panel
// Zero CSS. Composes CardSurface, NarrowStack (Layout), Text and SkeletonLine.
//
// A card while its data loads: the real card surface at once, with a title and
// `lines` lines of body text in bars.
//
// For a card with another shape, put SkeletonLine bars in the card itself.
// ============================================
import { type Component, Index } from "solid-js";
import { NarrowStack } from "../Layout";
import { FillSkeletonLine, MediumSkeletonLine } from "../SkeletonLine";
import { CardSurface } from "../Surface";
import { TextBody, TextTitle } from "../Text";

export interface CardSkeletonProps {
  /** How many lines of body text you expect under the title. */
  lines: number;
}

export const CardSkeleton: Component<CardSkeletonProps> = (props) => (
  <CardSurface>
    <NarrowStack>
      <TextTitle>
        <MediumSkeletonLine />
      </TextTitle>
      <Index each={Array.from({ length: props.lines })}>
        {() => (
          <TextBody>
            <FillSkeletonLine />
          </TextBody>
        )}
      </Index>
    </NarrowStack>
  </CardSurface>
);
