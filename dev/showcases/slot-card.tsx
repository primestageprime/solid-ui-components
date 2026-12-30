// SlotCard — the whole curried template family, each rendered at three widths
// so the priority-based slot dropping is visible rather than described.
// (Promoted out of the retired slot-cards workshop bench, 2026-07-27.)
import { type Component, For } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  SubsectionTitle,
  TextBody,
  TextSublabel,
} from "../../src/components/Text";
import {
  PageStack,
  TightStack,
  ContentStack,
  WrapRow,
} from "../../src/components/Layout";
import {
  TitleStatus,
  TitleCount,
  RangeCountStatus,
  DenseStatusRow,
  DenseStatusNote,
  ChipNote,
  IdStatusRange,
  SingleLine,
  TitleMeta3,
  TitleAssetDate,
  TitleProgress,
  TitleAssetProgress,
  TitleDotsMeta,
  TitleAssetMarks,
  TitleMetaCount,
  TitleNoteMetaRemovable,
  PickCard,
  StatTile,
  type SlotCardProps,
  type SlotValues,
} from "../../src/components/SlotCard";
import { Dot } from "../../src/components/Dot/Dot";
import { createRecentStarredStore } from "../../src/components/RecentStarred";

/** The star on the TitleAssetMarks example: pins a call, as the CEMS Explorer does. */
const PINS = createRecentStarredStore({ storageKey: "sui.showcase.slot-card.pins" });
import "./slot-card.css";

interface TemplateSpec {
  name: string;
  Card: (p: SlotCardProps) => JSX.Element;
  signature: string;
  props: Omit<SlotCardProps, "values">;
  values: SlotValues;
}

const noop = () => undefined;

// Widths start at the 200px minimum: at the floor priority-3 slots drop
// (name + status/count only); past ~260px everything shows.
const WIDTHS = [200, 280, 380];

const TEMPLATES: TemplateSpec[] = [
  { name: "TitleStatus", Card: TitleStatus, signature: "[name·1] · [status·2]", props: { active: true, onSelect: noop },
    values: { name: { text: "MSC Bellissima", icon: "⛴" }, status: { tone: "info", label: "complete" } } },
  { name: "TitleCount", Card: TitleCount, signature: "[name·1] · [count·2]", props: {},
    values: { name: { text: "Aframax Horizon", icon: "⛴" }, count: { n: 3, glyph: "⚠" } } },
  { name: "RangeCountStatus", Card: RangeCountStatus, signature: "[range·1] · [count·2][status·2]", props: {},
    values: { range: "Nov 15 – Dec 01", count: { n: 12, glyph: "⛴" }, status: { tone: "success", label: "PUBLISHED" } } },
  { name: "DenseStatusRow", Card: DenseStatusRow, signature: "[icon·2][name·1] · [status·2][duration·3][relTime·3] + accent", props: { accent: "success" },
    values: { icon: { name: "check", tone: "success" }, name: { text: "Pacific Trader" }, status: { tone: "success", label: "completed" }, duration: "2m 5s", relTime: "4h ago" } },
  { name: "DenseStatusNote", Card: DenseStatusNote, signature: "DenseStatusRow + [error·1] row (dropped when absent)", props: { accent: "danger" },
    values: { icon: { name: "error", tone: "danger" }, name: { text: "Nordic Star" }, status: { tone: "danger", label: "failed" }, duration: "0m 12s", relTime: "6h ago", error: "Upstream timeout fetching FTIR series (asset xbox5-1)" } },
  { name: "ChipNote", Card: ChipNote, signature: "[status·2][text·1] + accent", props: { accent: "danger" },
    values: { status: { tone: "danger", label: "BLOCKED" }, text: "Flow below 2 scfm for 40+ min — probable blockage." } },
  { name: "IdStatusRange", Card: IdStatusRange, signature: "[string·3][status·2][range·1]", props: {},
    values: { string: "xbox3-2", status: { tone: "info", label: "Berth 402" }, range: "2025-12-01 08:14 → 2025-12-02 08:14" } },
  { name: "SingleLine", Card: SingleLine, signature: "[text·1] + accent + selectable", props: { accent: "warning", active: true, onSelect: noop },
    values: { text: "14:05 → 14:32 · 27m · worst 142 ppm" } },
  { name: "TitleMeta3", Card: TitleMeta3, signature: "[name·1][status·2] / [string·3][date·3][duration·3]", props: {},
    values: { name: { text: "Pacific Trader", icon: "⛴" }, status: { tone: "danger", label: "NOx" }, string: "xbox5-1", date: "2025-12-01", duration: "24.0h" } },
  { name: "TitleAssetDate", Card: TitleAssetDate, signature: "[name·1] / [string·3][date·3]", props: { active: true, onSelect: noop },
    values: { name: { text: "MSC Bellissima", icon: "⛴" }, string: "xbox3-2", date: "2025-12-01" } },
  { name: "TitleProgress", Card: TitleProgress, signature: "[name·1][status·2] / [text·1][relTime·3] + accent", props: { accent: "info" },
    values: { name: { text: "MSC Bellissima", icon: "⛴" }, status: { tone: "info", label: "in_progress" }, text: "Caching minute metrics… 640 / 1440", relTime: "3m ago" } },
  { name: "TitleAssetProgress", Card: TitleAssetProgress, signature: "[name·1][string·3][status·2] / [text·1][relTime·3] + accent + action", props: { accent: "warning", action: { label: "Cancel", onClick: noop } },
    values: { name: { text: "Aframax Horizon", icon: "⛴" }, string: "xbox1-1", status: { tone: "warning", label: "queued" }, text: "Waiting for a worker", relTime: "Requested 5m ago" } },
  { name: "TitleDotsMeta", Card: TitleDotsMeta, signature: "[name·1][dots·2] / [string·2][date·2][duration·2]", props: {},
    values: { name: { text: "Pacific Trader", icon: "⛴" }, dots: [{ label: "NOx", tone: "danger" }, { label: "ROG", tone: "success" }], string: "xbox5-1", date: "2025-12-01", duration: "24.0h" } },
  { name: "TitleAssetMarks", Card: TitleAssetMarks, signature: "[name·1][string·3][star]? / [date·2 · duration·2][marks·2] / [label·2]?", props: { active: true, onSelect: noop, onIntent: noop, star: { store: PINS, item: { id: "eukor", label: "Eukor Morning Christina" }, ariaLabel: (on: boolean) => (on ? "Unpin call" : "Pin call") } },
    values: { name: { text: "Eukor Morning Christina", icon: "⛴" }, string: "3-1", date: "2026-10-01", duration: "17.0h", marks: [{ label: "NOx", ok: true }, { label: "ROG", ok: false }], label: "Pier T / T136" } },
  { name: "TitleMetaCount", Card: TitleMetaCount, signature: "[name·1] / [string·3][count·2]", props: {},
    values: { name: { text: "Themis Leader", icon: "⛴" }, string: "2025-12-01 · 24.0h", count: { n: 7, glyph: "⚠" } } },
  { name: "TitleNoteMetaRemovable", Card: TitleNoteMetaRemovable, signature: "[name·1] / [text·1] / [date·2 · duration·2 · string·3] + action + remove", props: { onSelect: noop, onRemove: noop, action: { label: "Open", onClick: noop } },
    values: { name: { text: "Eukor Morning Christina", icon: <Dot color="var(--sui-series-2)" size={10} /> }, text: "First 4h · 3 metrics", date: "2026-10-01 08:14", duration: "17.0h", string: "3-1" } },
  { name: "PickCard", Card: PickCard, signature: "[cornerBadge] [text·1] [remove]", props: { corner: "1", onRemove: noop, onSelect: noop },
    values: { text: "Instrument fault during control period — data excluded per SOP-14." } },
  { name: "StatTile", Card: StatTile, signature: "[label·1] / [value·1] (tile)", props: {},
    values: { label: "DB Coverage", value: { value: 92, units: "%" } } },
];

// One template, rendered at each width so the slot-drop progression is visible.
const ResponsiveStrip: Component<{ spec: TemplateSpec }> = (props) => (
  <ContentStack>
    <SubsectionTitle>{props.spec.name}</SubsectionTitle>
    <TextSublabel>{props.spec.signature}</TextSublabel>
    <WrapRow>
      <For each={WIDTHS}>
        {(w) => (
          <TightStack>
            <TextSublabel>{`${w}px`}</TextSublabel>
            <div class={`slot-strip-w${w}`}>
              <props.spec.Card values={props.spec.values} {...props.spec.props} maxWidth={w} />
            </div>
          </TightStack>
        )}
      </For>
    </WrapRow>
  </ContentStack>
);

const NAME_255 =
  "MSC Bellissima Grande Container Vessel of the Mediterranean Shipping Company registered in Panama carrying refrigerated and dry cargo across the transpacific route calling at Long Beach Oakland and Seattle before returning to Yokohama and Busan on schedule.";

// The card caps at its max-width and the name ellipsises there. Default is
// ~40ch; wider caps (in px) reveal more of the name.
const MAX_WIDTHS = [320, 480, 640, 960];

const MaxWidthDemo: Component = () => (
  <ContentStack>
    <SubsectionTitle>TitleStatus — card max-width (name caps ~40 chars by default)</SubsectionTitle>
    <TextSublabel>
      Same long name; the card stops growing at its max-width and the name
      ellipsises. Wider caps show more of the name.
    </TextSublabel>
    <WrapRow>
      <For each={MAX_WIDTHS}>
        {(mw) => (
          <TightStack>
            <TextSublabel>{`${mw}px`}</TextSublabel>
            <TitleStatus
              maxWidth={mw}
              values={{ name: { text: NAME_255, icon: "⛴" }, status: { tone: "info", label: "complete" } } as SlotValues}
            />
          </TightStack>
        )}
      </For>
    </WrapRow>
  </ContentStack>
);

// The vessel-call sidebar (Peter's 2-row sketch, jtf-ui /vessel-calls): a 300px
// rail of TitleAssetMarks cards with real call names. The longest,
// "Eukor Morning Christina", must show in full.
const SIDEBAR_CALLS: SlotValues[] = [
  { name: { text: "Eukor Morning Christina", icon: "⛴" }, string: "3-1", date: "2026-10-01", duration: "17.0h",
    marks: [{ label: "NOx", ok: true }, { label: "ROG", ok: true }] },
  { name: { text: "MSC Bellissima", icon: "⛴" }, string: "2-2", date: "2026-09-28", duration: "31.5h",
    marks: [{ label: "NOx", ok: false }, { label: "ROG", ok: true }] },
  { name: { text: "Themis Leader", icon: "⛴" }, string: "8-1", date: "2026-09-27", duration: "9.2h",
    marks: [{ label: "NOx", ok: true }, { label: "ROG", ok: null }] },
  { name: { text: "Pacific Trader", icon: "⛴" }, string: "5-1", date: "2026-09-25", duration: "22.0h",
    marks: [{ label: "NOx", ok: null }, { label: "ROG", ok: null }] },
];

const VesselCallSidebarDemo: Component = () => (
  <ContentStack>
    <SubsectionTitle>TitleAssetMarks — vessel-call sidebar at 300px</SubsectionTitle>
    <TextSublabel>
      ✓ pass · circle-slash fail · – no data. The glyph carries the meaning
      without colour.
    </TextSublabel>
    <div class="slot-sidebar-w300">
      <TightStack>
        <For each={SIDEBAR_CALLS}>
          {(values, i) => <TitleAssetMarks values={values} active={i() === 0} onSelect={noop} />}
        </For>
      </TightStack>
    </div>
  </ContentStack>
);

export const SlotCardShowcase: Component = () => (
  <div class="component-section component-section--full">
    <h2>SlotCard — Composite (Depth 2, owns CSS)</h2>
    <p class="text-meta">
      A card is a fixed, NAMED layout template whose slots are TYPED — SUI
      renders each slot, the client supplies the value. The factory is
      SUI-internal; these curried templates are the entire public surface.
    </p>
    <TextBody>
      Each card reacts to its OWN width (container queries). Slots carry a
      priority — low-priority slots drop as the card narrows; the primary slot
      ellipsises rather than dropping.
    </TextBody>
    <PageStack>
      <VesselCallSidebarDemo />
      <MaxWidthDemo />
      <For each={TEMPLATES}>{(spec) => <ResponsiveStrip spec={spec} />}</For>
    </PageStack>
  </div>
);
