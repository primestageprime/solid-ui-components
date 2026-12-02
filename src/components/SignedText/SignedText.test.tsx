import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { SignedText, createSignedText, toneOfSign } from "./SignedText";
import { SignedChangeLine, SignedShare } from "./variants";

describe("SignedText", () => {
  it("colours by sign: success at or above zero, danger below, muted for null", () => {
    expect(toneOfSign(0)).toBe("success");
    expect(toneOfSign(5)).toBe("success");
    expect(toneOfSign(-1)).toBe("danger");
    expect(toneOfSign(null)).toBe("muted");
  });

  it("renders the caller's text with the tone class", () => {
    const { container } = render(() => <SignedText value={-3}>-3.0%</SignedText>);
    expect(container.textContent).toBe("-3.0%");
    expect(container.querySelector(".sui-text-tone--danger")).not.toBeNull();
  });

  it("SignedChangeLine is a div change line; SignedShare is a span", () => {
    const { container } = render(() => (
      <>
        <SignedChangeLine value={10}>up</SignedChangeLine>
        <SignedShare value={null}>basis unknown</SignedShare>
      </>
    ));
    expect(container.querySelector("div.sui-text-tone--success")?.textContent).toBe("up");
    expect(container.querySelector("span.sui-text-tone--muted")?.textContent).toBe("basis unknown");
  });

  it("createSignedText bakes the size", () => {
    const Curried = createSignedText({ size: "change" });
    const { container } = render(() => <Curried value={1}>x</Curried>);
    expect(container.querySelector("div")).not.toBeNull();
  });
});
