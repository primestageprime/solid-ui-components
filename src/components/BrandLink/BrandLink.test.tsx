import { render, screen } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { BrandLink } from "./index";

it("is a real link with the app's name", () => {
  render(() => <BrandLink name="thorcasting" href="/c/acme/" />);
  const link = screen.getByRole("link", { name: "thorcasting" });
  expect(link.getAttribute("href")).toBe("/c/acme/");
});
