import { render, screen, waitFor } from "@solidjs/testing-library";
import { ErrorBoundary, Suspense, createResource, createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import { FillLoadingSection } from ".";
import { LoadingSection } from "./LoadingSection";

const section = () => screen.getByRole("group", { name: "Orders" });
const skeleton = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(".sui-loading-section__skeleton");

describe("LoadingSection", () => {
  it("swaps the skeleton for the content when the data arrives", () => {
    const [data, setData] = createSignal<string>();
    const { container } = render(() => (
      <LoadingSection label="Orders" data={data()} skeleton={<i>bars</i>}>
        {(words) => <b>{words()}</b>}
      </LoadingSection>
    ));
    expect(section().getAttribute("aria-busy")).toBe("true");
    expect(container.querySelector("b")).toBeNull();
    expect(skeleton(container)?.hasAttribute("data-done")).toBe(false);

    setData("ten orders");
    expect(section().getAttribute("aria-busy")).toBe("false");
    expect(container.querySelector("b")?.textContent).toBe("ten orders");
    // It stays, unseen, to hold the height.
    expect(skeleton(container)?.hasAttribute("data-done")).toBe(true);
  });

  it.each([[null], [0], [""], [false], [[]]])("takes %j as data that arrived", (value) => {
    const { container } = render(() => (
      <LoadingSection label="Orders" data={value} skeleton="bars">
        {() => <b>content</b>}
      </LoadingSection>
    ));
    expect(container.querySelector("b")).not.toBeNull();
  });

  it("keeps the same content node while the data changes", () => {
    const [data, setData] = createSignal(1);
    const { container } = render(() => (
      <LoadingSection label="Orders" data={data()} skeleton="bars">
        {(n) => <b>{n()}</b>}
      </LoadingSection>
    ));
    const before = container.querySelector("b");
    setData(2);
    expect(container.querySelector("b")).toBe(before);
    expect(before?.textContent).toBe("2");
  });

  it("goes back to the skeleton when the data goes away", () => {
    const [data, setData] = createSignal<{ n: number } | undefined>({ n: 1 });
    const { container } = render(() => (
      <LoadingSection label="Orders" data={data()} skeleton="bars">
        {(d) => <b>{d().n}</b>}
      </LoadingSection>
    ));
    setData(undefined);
    expect(container.querySelector("b")).toBeNull();
    expect(section().getAttribute("aria-busy")).toBe("true");
  });

  it("holds a store of functions as it is, and does not call it", () => {
    const { container } = render(() => (
      <LoadingSection label="Orders" data={() => "called"} skeleton="bars">
        {(f) => <b>{typeof f()}</b>}
      </LoadingSection>
    ));
    expect(container.querySelector("b")?.textContent).toBe("function");
  });

  it("does not suspend the page for a resource, and a refetch keeps the content", async () => {
    const answers: ((words: string) => void)[] = [];
    const [orders, { refetch }] = createResource(
      () => new Promise<string>((resolve) => answers.push(resolve)),
    );
    const { container } = render(() => (
      <Suspense fallback={<u>whole page</u>}>
        <h1>Page</h1>
        <LoadingSection label="Orders" data={orders()} skeleton="bars">
          {(words) => <b>{words()}</b>}
        </LoadingSection>
      </Suspense>
    ));
    expect(container.querySelector("u")).toBeNull();
    expect(container.querySelector("h1")).not.toBeNull();
    expect(section().getAttribute("aria-busy")).toBe("true");

    answers[0]("first");
    await waitFor(() => expect(container.querySelector("b")?.textContent).toBe("first"));
    const node = container.querySelector("b");

    refetch();
    await Promise.resolve();
    expect(orders.loading).toBe(true);
    expect(container.querySelector("u")).toBeNull();
    expect(container.querySelector("b")).toBe(node);

    answers[1]("second");
    await waitFor(() => expect(node?.textContent).toBe("second"));
  });

  it("gives a failed resource to the error boundary", async () => {
    const [orders] = createResource(() => Promise.reject<string>(new Error("no network")));
    render(() => (
      <ErrorBoundary fallback={(e: Error) => <em>{e.message}</em>}>
        <LoadingSection label="Orders" data={orders()} skeleton="bars">
          {(words) => <b>{words()}</b>}
        </LoadingSection>
      </ErrorBoundary>
    ));
    await screen.findByText("no network");
  });

  it("drops the skeleton after the swap when it fills its parent", () => {
    const [data, setData] = createSignal<string>();
    const { container } = render(() => (
      <FillLoadingSection label="Orders" data={data()} skeleton="bars">
        {(words) => <b>{words()}</b>}
      </FillLoadingSection>
    ));
    expect(skeleton(container)).not.toBeNull();
    setData("ten");
    expect(skeleton(container)).toBeNull();
    expect(container.querySelector(".sui-loading-section--fill b")).not.toBeNull();
  });
});
