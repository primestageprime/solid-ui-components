import { fireEvent, render } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  FilePickerButton,
  FilesPickerButton,
  FilesPickerCard,
} from "./FilePickerButton";

const file = (name: string) => new File(["x"], name);
const words = { label: "Choose file", busyLabel: "Reading…" };
const inputOf = (root: HTMLElement) =>
  root.querySelector<HTMLInputElement>("input[type=file]")!;
/** What a browser does when the dialog closes on `files`. */
const choose = (input: HTMLInputElement, files: readonly File[]) => {
  Object.defineProperty(input, "files", { configurable: true, value: files });
  fireEvent.change(input);
};

describe("FilePickerButton", () => {
  const draw = (over = {}) => {
    const onFile = vi.fn();
    const onRefused = vi.fn();
    const view = render(() => (
      <FilePickerButton
        {...words}
        accept={[".csv", "text/csv"]}
        onFile={onFile}
        onRefused={onRefused}
        {...over}
      />
    ));
    const input = inputOf(view.container);
    const opened = vi.spyOn(input, "click").mockImplementation(() => {});
    return { ...view, onFile, onRefused, input, opened };
  };
  it("opens a dialog for one accepted file and hands it over", () => {
    const v = draw();
    fireEvent.click(v.getByRole("button"));
    expect(v.opened).toHaveBeenCalledOnce();
    expect(v.input.accept).toBe(".csv,text/csv");
    expect(v.input.multiple).toBe(false);
    const deals = file("deals.csv");
    choose(v.input, [deals]);
    expect(v.onFile).toHaveBeenCalledWith(deals);
  });
  it("clears the input after a pick, so the same file can be picked again", () => {
    const v = draw();
    const cleared = vi.spyOn(v.input, "value", "set");
    choose(v.input, [file("deals.csv")]);
    choose(v.input, [file("deals.csv")]);
    expect(cleared).toHaveBeenCalledWith("");
    expect(v.onFile).toHaveBeenCalledTimes(2);
  });
  it("refuses another type and says which it takes", () => {
    const v = draw();
    choose(v.input, [file("deals.pdf")]);
    expect(v.onFile).not.toHaveBeenCalled();
    expect(v.onRefused).toHaveBeenCalledWith(
      "Choose a .csv file. Not read: deals.pdf.",
    );
  });
  it("does nothing when the dialog is cancelled", () => {
    const v = draw();
    choose(v.input, []);
    expect(v.onFile).not.toHaveBeenCalled();
    expect(v.onRefused).not.toHaveBeenCalled();
  });
  it("says its busy words, is disabled, and holds the width of both", () => {
    const v = draw({ busy: true });
    const button = v.getByRole<HTMLButtonElement>("button");
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.querySelector(".sui-reserved-width__live")?.textContent).toBe(
      "Reading…",
    );
    expect(
      button.querySelector(".sui-reserved-width__widest")?.textContent,
    ).toContain("Choose file");
  });
  it("is disabled when told, without the busy words", () => {
    const v = draw({ disabled: true });
    expect(v.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
    expect(
      v.container.querySelector(".sui-reserved-width__live")?.textContent,
    ).toBe("Choose file");
  });
});

describe("FilesPickerButton", () => {
  it("hands over every file, and none when one is wrong", () => {
    const onFiles = vi.fn();
    const onRefused = vi.fn();
    const { container } = render(() => (
      <FilesPickerButton
        {...words}
        accept={[".zip", ".xlsx"]}
        onFiles={onFiles}
        onRefused={onRefused}
      />
    ));
    const input = inputOf(container);
    expect(input.multiple).toBe(true);
    const good = [file("a.zip"), file("b.XLSX")];
    choose(input, good);
    expect(onFiles).toHaveBeenCalledWith(good);
    choose(input, [file("a.zip"), file("notes.txt")]);
    expect(onFiles).toHaveBeenCalledOnce();
    expect(onRefused).toHaveBeenCalledWith(
      "Choose a .zip or .xlsx file. Not read: notes.txt.",
    );
  });
});

describe("FilesPickerCard", () => {
  it("opens from a click, Enter and Space, and not while busy", () => {
    const card = (busy: boolean) => {
      const v = render(() => (
        <FilesPickerCard
          {...words}
          note="A .zip"
          busy={busy}
          accept={[".zip"]}
          onFiles={vi.fn()}
          onRefused={vi.fn()}
        />
      ));
      const opened = vi
        .spyOn(inputOf(v.container), "click")
        .mockImplementation(() => {});
      const el = v.container.querySelector<HTMLElement>('[role="button"]')!;
      fireEvent.click(el);
      fireEvent.keyDown(el, { key: "Enter" });
      fireEvent.keyDown(el, { key: " " });
      return opened;
    };
    expect(card(false)).toHaveBeenCalledTimes(3);
    expect(card(true)).not.toHaveBeenCalled();
  });
});
