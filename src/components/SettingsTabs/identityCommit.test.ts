import { describe, expect, it } from "vitest";
import { identityCommit } from "./identityCommit";

describe("identityCommit", () => {
  it("saves a changed value, trimmed, and nothing when unchanged", () => {
    expect(identityCommit("displayName", "  Dana Oslo ", "Dana")).toBe("Dana Oslo");
    expect(identityCommit("displayName", " Dana ", "Dana")).toBeNull();
    expect(identityCommit("email", "dana@example.com", "d@example.com")).toBe("dana@example.com");
  });

  it("refuses a malformed email and takes a blank one", () => {
    for (const bad of ["dana", "dana@", "dana@example", "da na@example.com"]) {
      expect(identityCommit("email", bad, "d@example.com")).toBeNull();
    }
    expect(identityCommit("email", "  ", "d@example.com")).toBe("");
    expect(identityCommit("displayName", "", "Dana")).toBe("");
  });
});
