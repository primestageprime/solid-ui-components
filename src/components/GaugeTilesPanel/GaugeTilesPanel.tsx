// ============================================
// GaugeTilesPanel — Composite (Depth 2)
// Tags: shows:gauge, role:panel, does:layout
// Composes GaugeTilesLayout, FillFullscreenBox, ButtonGroup +
// TooltipIconButton and TextTitle. Owns zero CSS and zero inline style={}.
//
// A gauge card with two tiles, laid out by the box it is given:
//
//   tall (portrait)          wide (landscape)
//   ┌ Title ───── [⤢] ┐      ┌ Title ─── [⤢] ┬──────────┐
//   │ top tile        │      │               │ top tile │
//   │     gauge       │      │     gauge     ├──────────┤
//   │ bottom tile     │      │               │ bottom   │
//   └─────────────────┘      └───────────────┴──────────┘
//
// Wide, the title sits over the gauge only and the two tiles split the
// card's full height evenly, from its top edge to its bottom edge. The panel
// fills its parent (which must have a definite size) and never scrolls.
// ============================================
import type { Component } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { mergeProps } from "../../internal/solid-compat";
import { ButtonGroup } from "../ButtonGroup";
import { FillFullscreenBox } from "../FullscreenBox";
import { CardGaugeTilesLayout, type GaugeReading } from "../GaugeTilesLayout";
import { ChartTitleRow, ClusterRow } from "../Layout";
import { TextTitle } from "../Text";
import { TooltipIconButton } from "../TooltipIconButton";

export interface GaugeTilesPanelProps {
  /** The card's title. */
  title: JSX.Element;
  /** The gauge. It grows to the room left to it. */
  gauge: JSX.Element;
  /** The first tile: above the gauge when tall, top right when wide. */
  top: JSX.Element;
  /** The second tile: under the gauge when tall, bottom right when wide. */
  bottom: JSX.Element;
  /** The gauge's reading in words: under the dial when tall, beside it when wide. */
  reading?: GaugeReading;
}

export const GaugeTilesPanel: Component<GaugeTilesPanelProps> = (props) => {
  const [fullscreen, setFullscreen] = createSignal(false);
  return (
    <FillFullscreenBox
      fullscreen={fullscreen()}
      onFullscreenChange={setFullscreen}
      renderCorner={() => null}
    >
      <CardGaugeTilesLayout
        head={
          <ChartTitleRow>
            <TextTitle>{props.title}</TextTitle>
            <ClusterRow>
              <ButtonGroup>
                <TooltipIconButton
                  icon={fullscreen() ? "fullscreen-exit" : "fullscreen"}
                  label={fullscreen() ? "Exit full screen" : "Full screen"}
                  onClick={() => setFullscreen(!fullscreen())}
                />
              </ButtonGroup>
            </ClusterRow>
          </ChartTitleRow>
        }
        gauge={props.gauge}
        top={props.top}
        bottom={props.bottom}
        {...(props.reading === undefined ? {} : { reading: props.reading })}
      />
    </FillFullscreenBox>
  );
};

/** Props that are visual/static overrides — locked at variant-definition time. */
export type GaugeTilesPanelOverrides = Pick<GaugeTilesPanelProps, never>;

/** Props that remain available to consumers of a curried GaugeTilesPanel variant. */
export type GaugeTilesPanelDataProps = Omit<
  GaugeTilesPanelProps,
  keyof GaugeTilesPanelOverrides
>;

export function createGaugeTilesPanel(
  defaults: Partial<GaugeTilesPanelOverrides>,
): Component<GaugeTilesPanelDataProps> {
  return (props) => <GaugeTilesPanel {...mergeProps(defaults, props)} />;
}

/** The scenario page's slope card: the gauge with its two runway tiles. */
export const SlopeTilesPanel: Component<GaugeTilesPanelDataProps> =
  createGaugeTilesPanel({});
