import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { IdentitySettings } from "./IdentitySettings";

const setup = () => {
  const saved: [string, string][] = [];
  const view = render(() => (
    <IdentitySettings
      displayName="Dana"
      email="dana@example.com"
      onDisplayNameChange={(v) => saved.push(["displayName", v])}
      onEmailChange={(v) => saved.push(["email", v])}
    />
  ));
  const field = (label: string) => view.getByLabelText(label) as HTMLInputElement;
  return { ...view, saved, field };
};

describe("IdentitySettings", () => {
  it("shows the two fields, named by their rows", () => {
    const { field } = setup();
    expect(field("Display name").value).toBe("Dana");
    expect(field("Email").value).toBe("dana@example.com");
  });

  it("saves on Enter or on leaving the field, not on each keystroke", () => {
    const { field, saved } = setup();
    fireEvent.input(field("Display name"), { target: { value: "Dana Oslo" } });
    expect(saved).toEqual([]);
    fireEvent.keyDown(field("Display name"), { key: "Enter" });
    fireEvent.input(field("Email"), { target: { value: "d@example.org" } });
    fireEvent.blur(field("Email"));
    expect(saved).toEqual([["displayName", "Dana Oslo"], ["email", "d@example.org"]]);
  });

  it("keeps a malformed email on screen, says so and saves nothing", () => {
    const { field, saved, getByText, queryByText } = setup();
    fireEvent.input(field("Email"), { target: { value: "dana@" } });
    fireEvent.blur(field("Email"));
    expect(saved).toEqual([]);
    expect(getByText("Not an email address")).toBeTruthy();
    expect(field("Email").value).toBe("dana@");
    fireEvent.input(field("Email"), { target: { value: "dana@example.net" } });
    fireEvent.blur(field("Email"));
    expect(queryByText("Not an email address")).toBeNull();
    expect(saved).toEqual([["email", "dana@example.net"]]);
  });
});
