// Client Tag — the client/project tag of the diddit HUD (task 4, #4628), on a
// bench. Placeholder clients only: SUI knows eight colour slots, not clients.
// The theme switcher (top right of the gallery) covers light (bronze) and dark
// (default, hud, bronze-dark, colorblind): every slot is AA text on both
// surfaces by contract (src/themes/__tests__/contrast.test.ts).
import { type Component, For } from "solid-js";
import {
  CLIENT_SLOTS,
  ClientTag,
  type ClientSlot,
  ContentStack,
  MutedBody,
  SectionTitle,
  SimplePanel,
  TagRow,
  TextBody,
  TextSublabel,
  TightStack,
  ViewportColumn,
  clientSlot,
} from "../../../src";

export const meta = { label: "Client Tag" };

// Eight placeholder clients, domain-neutral. The first six are the ones the
// clientSlot "spread" law pins to six distinct hashed slots.
const CLIENTS = ["acme", "globex", "apollo", "borealis", "cirrus", "initech", "umbrella", "vandelay"];

// A consumer's explicit map: pins two clients, lets the rest hash.
const PINNED: Record<string, ClientSlot> = { umbrella: 1, vandelay: 2 };

// Task rows the way the HUD's current-block panel mixes clients.
const ROWS = [
  { client: "acme", title: "Pick the staging store for imports", who: "Peter" },
  { client: "globex", title: "Add the logo to the header", who: "Sara" },
  { client: "apollo", title: "Backfill October calls", who: "Agent" },
  { client: "borealis", title: "Forecast QA on the new scenario", who: "Adlai" },
  { client: "cirrus", title: "Estimate PDF polish", who: "Sara" },
  { client: "initech", title: "Rotate the staging credentials", who: "Agent" },
];

const ClientTagBench: Component = () => (
  <div class="component-section component-section--full">
    <ViewportColumn>
      <ContentStack>
        <SectionTitle>Client Tag</SectionTitle>
        <MutedBody>
          A TagPill in a client slot. Monochrome by default (diddit #4675): the eight slots are a lightness
          ramp of the theme's foreground hue (cyan shades in hud, diddit #4681), and `colored` (or the Colour checkbox top right) brings back the hues. Switch themes to
          check both light and dark; the label is always the client name, so the colour is never the
          only signal.
        </MutedBody>

        <TightStack>
          <TextSublabel>Colour opt-in: every slot with `colored`</TextSublabel>
          <TagRow>
            <For each={CLIENT_SLOTS}>{(s) => <ClientTag tag={{ client: `slot ${s}`, slot: s }} colored />}</For>
          </TagRow>
        </TightStack>

        <TightStack>
          <TextSublabel>Hashed slots on the page surface (bg-primary)</TextSublabel>
          <TagRow>
            <For each={CLIENTS}>{(c) => <ClientTag tag={{ client: c }} />}</For>
          </TagRow>
        </TightStack>

        <TightStack>
          <TextSublabel>Same tags on a panel surface (bg-secondary)</TextSublabel>
          <SimplePanel>
            <TagRow>
              <For each={CLIENTS}>{(c) => <ClientTag tag={{ client: c }} />}</For>
            </TagRow>
          </SimplePanel>
        </TightStack>

        <TightStack>
          <TextSublabel>Every slot, pinned 1 to 8</TextSublabel>
          <TagRow>
            <For each={CLIENT_SLOTS}>{(s) => <ClientTag tag={{ client: `slot ${s}`, slot: s }} />}</For>
          </TagRow>
        </TightStack>

        <TightStack>
          <TextSublabel>A consumer map pins umbrella and vandelay; the rest hash (acme is the active filter)</TextSublabel>
          <TagRow>
            <For each={CLIENTS}>
              {(c) => <ClientTag tag={{ client: c, active: c === "acme" }} slots={PINNED} />}
            </For>
          </TagRow>
        </TightStack>

        <TightStack>
          <TextSublabel>In task rows: a block mixes clients, so the tag belongs to the row</TextSublabel>
          <SimplePanel>
            <TightStack>
              <For each={ROWS}>
                {(r) => (
                  <TagRow>
                    <ClientTag tag={{ client: r.client }} />
                    <TextBody>{r.title}</TextBody>
                    <TextSublabel>{r.who}</TextSublabel>
                  </TagRow>
                )}
              </For>
            </TightStack>
          </SimplePanel>
        </TightStack>

        <TightStack>
          <TextSublabel>Which slot each placeholder hashed to</TextSublabel>
          <MutedBody>{CLIENTS.map((c) => `${c} ${clientSlot(c)}`).join(" · ")}</MutedBody>
        </TightStack>
      </ContentStack>
    </ViewportColumn>
  </div>
);

export default ClientTagBench;
