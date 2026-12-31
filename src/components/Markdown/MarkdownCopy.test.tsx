import { describe, it, expect, vi, afterEach } from "vitest";
import { render, fireEvent } from "@solidjs/testing-library";
import { Markdown, renderMarkdownHtml } from "./Markdown";
import { CodeBlock } from "../CodeBlock";
import { commandText } from "../../internal/copyCode";

const clipboard = (result: Promise<void> = Promise.resolve()) => {
  const writeText = vi.fn(() => result);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
};
const buttons = (root: Element) => [
  ...root.querySelectorAll<HTMLButtonElement>("button.sui-copy"),
];
const tick = () => new Promise((r) => setTimeout(r, 0));
afterEach(() => vi.useRealTimers());

describe("commandText", () => {
  it("strips leading prompts and the final newline, and nothing else", () => {
    expect(commandText("$ git status\n$ ls\n")).toBe("git status\nls");
    expect(commandText("❯ pwd\n")).toBe("pwd");
    expect(commandText("# note\n> out\necho $HOME\n")).toBe(
      "# note\n> out\necho $HOME",
    );
  });
});

describe("Markdown copyCode", () => {
  it("adds nothing unless asked", () => {
    const src = "```sh\nls\n```\n`git status`";
    expect(renderMarkdownHtml(src)).not.toContain("<button");
    const { container } = render(() => <Markdown source={src} />);
    expect(buttons(container)).toHaveLength(0);
  });

  it("gives fenced blocks and inline commands a button, single tokens none", () => {
    const { container } = render(() => (
      <Markdown copyCode source={"```\nls\n```\n\n`git status` `APP_NAME`"} />
    ));
    expect(buttons(container)).toHaveLength(2);
    expect(buttons(container)[0]!.getAttribute("aria-label")).toBe("Copy");
    expect(buttons(container)[0]!.textContent).toBe("");
  });

  it("copies the exact text and marks the button once written", async () => {
    const writeText = clipboard();
    const { container } = render(() => (
      <Markdown copyCode source={'```sh\n$ a && b <c> "d"\n```'} />
    ));
    const [button] = buttons(container);
    fireEvent.click(button!);
    expect(writeText).toHaveBeenCalledWith('a && b <c> "d"');
    await tick();
    expect(button!.hasAttribute("data-copied")).toBe(true);
  });

  it("copies an inline command inside a link without following it", () => {
    const writeText = clipboard();
    const onClick = vi.fn();
    const { container } = render(() => (
      <div ref={(el: HTMLDivElement) => el.addEventListener("click", onClick)}>
        <Markdown copyCode source={"[`npm run check`](https://x.test)"} />
      </div>
    ));
    const followed = fireEvent.click(buttons(container)[0]!);
    expect(writeText).toHaveBeenCalledWith("npm run check");
    expect(followed).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("shows no check when the write fails", async () => {
    clipboard(Promise.reject(new Error("denied")));
    const { container } = render(() => (
      <Markdown copyCode source={"`git status`"} />
    ));
    fireEvent.click(buttons(container)[0]!);
    await tick();
    expect(buttons(container)[0]!.hasAttribute("data-copied")).toBe(false);
  });
});

describe("CodeBlock copy", () => {
  it("copies its text and keeps attributes on the pre", () => {
    const writeText = clipboard();
    const { container } = render(() => (
      <CodeBlock copy data-notes>
        {"$ make\n"}
      </CodeBlock>
    ));
    expect(container.querySelector("pre[data-notes]")?.textContent).toBe(
      "$ make\n",
    );
    fireEvent.click(buttons(container)[0]!);
    expect(writeText).toHaveBeenCalledWith("make");
  });
});
