import { render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { CenteredPage } from "./index";

describe("CenteredPage", () => {
  it("shows its title as the page's heading, the sentence, then the content", () => {
    const { container } = render(() => (
      <CenteredPage title="Join" sentence="Sign in first.">
        <button type="button">Sign in</button>
      </CenteredPage>
    ));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Join");
    expect(container.textContent).toBe("JoinSign in first.Sign in");
  });

  it("leaves no empty line when there is no sentence", () => {
    render(() => <CenteredPage title="Join">content</CenteredPage>);
    expect(screen.getByRole("heading").nextElementSibling).toBeNull();
  });
});
