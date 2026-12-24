import { describe, expect, it } from "vitest";
import { acceptedNames, isAccepted } from "./acceptedFile";

const file = (name: string, type = "") => new File(["x"], name, { type });

describe("isAccepted", () => {
  it("takes an extension in any case, whatever type the system gives", () => {
    expect(
      isAccepted([".csv"], file("Deals.CSV", "application/vnd.ms-excel")),
    ).toBe(true);
    expect(isAccepted([".zip", ".xlsx"], file("a.pdf"))).toBe(false);
  });
  it("takes a type, and a family of types", () => {
    expect(isAccepted([".csv", "text/csv"], file("deals", "text/csv"))).toBe(
      true,
    );
    expect(isAccepted(["image/*"], file("a", "image/png"))).toBe(true);
    expect(isAccepted(["image/*"], file("a", "text/csv"))).toBe(false);
  });
  it("names the extensions only", () => {
    expect(acceptedNames([".csv", "text/csv"])).toBe(".csv");
    expect(acceptedNames([".zip", ".xlsx"])).toBe(".zip or .xlsx");
  });
});
