// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  CLIENT_SLOT_COUNT,
  CLIENT_SLOTS,
  type ClientSlot,
  clientSlot,
  normalizeClientSlug,
} from "./clientSlot";

// Algebra Driven Design: the laws come first, the hash is whatever satisfies them.
// clientSlot : (slug, map?) -> ClientSlot
//   totality      every string lands in 1..CLIENT_SLOT_COUNT
//   determinism   clientSlot(s) === clientSlot(s)
//   normalisation clientSlot(f(s)) === clientSlot(s) for f in { upper, trim, inner space -> dash }
//   override      map[normalize(s)] defined  =>  clientSlot(s, map) === map[normalize(s)]
//   fallthrough   map[normalize(s)] undefined => clientSlot(s, map) === clientSlot(s)
//   spread        the six placeholder clients the HUD bench uses take six distinct slots

const PLACEHOLDERS = ["acme", "globex", "apollo", "borealis", "cirrus", "initech"];
const SAMPLE = [
  ...PLACEHOLDERS,
  "umbrella",
  "vandelay",
  "",
  " ",
  "a",
  "Ωmega",
  "client-with-a-very-long-slug-indeed",
  "123",
];

describe("clientSlot laws", () => {
  it("totality: every slug lands in 1..CLIENT_SLOT_COUNT", () => {
    expect(CLIENT_SLOT_COUNT).toBe(8);
    expect(CLIENT_SLOTS).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    for (const s of SAMPLE) {
      const slot = clientSlot(s);
      expect(Number.isInteger(slot)).toBe(true);
      expect(slot).toBeGreaterThanOrEqual(1);
      expect(slot).toBeLessThanOrEqual(CLIENT_SLOT_COUNT);
    }
  });

  it("determinism: the same slug always gives the same slot", () => {
    for (const s of SAMPLE) expect(clientSlot(s)).toBe(clientSlot(s));
  });

  it("normalisation: case, surrounding whitespace and inner spaces do not change the slot", () => {
    expect(clientSlot("ACME")).toBe(clientSlot("acme"));
    expect(clientSlot("  acme ")).toBe(clientSlot("acme"));
    expect(clientSlot("Acme Corp")).toBe(clientSlot("acme-corp"));
    expect(normalizeClientSlug("  Acme  Corp ")).toBe("acme-corp");
  });

  it("override: an explicit mapping wins over the hash", () => {
    const map: Record<string, ClientSlot> = { acme: 7, globex: 7 };
    expect(clientSlot("acme", map)).toBe(7);
    expect(clientSlot("GLOBEX", map)).toBe(7);
  });

  it("fallthrough: a slug missing from the map takes the hashed slot", () => {
    const map: Record<string, ClientSlot> = { acme: 7 };
    expect(clientSlot("apollo", map)).toBe(clientSlot("apollo"));
  });

  it("spread: the six bench placeholders take six distinct slots", () => {
    const slots = new Set(PLACEHOLDERS.map((s) => clientSlot(s)));
    expect(slots.size).toBe(PLACEHOLDERS.length);
  });
});
