// ============================================
// Kobalte 2 writes the FORMATTED amount into a number input after every key:
// "8" becomes "$8.00" under the next digit, and "1." loses its point. This
// keeps the text as typed until blur, when the formatted amount shows.
//
// Only the write that answers a key is replaced. A step, a new caller value or
// any other write goes through.
// ============================================

/** Attach to one input. Returns the detach. */
export const keepTypedText = (input: HTMLInputElement): (() => void) => {
  const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;
  const read = (): string => native.get!.call(input) as string;
  const write = (text: string): void => native.set!.call(input, text);
  /** The text of the key being answered. */
  let typed: string | undefined;
  /** What the field wanted to show in its place. */
  let formatted: string | undefined;
  let done: ReturnType<typeof setTimeout> | undefined;

  Object.defineProperty(input, "value", {
    configurable: true,
    get: read,
    set: (next: string) => {
      if (typed !== undefined) formatted = next;
      write(typed ?? next);
    },
  });
  // On the element, so it runs before the field's own delegated handler. The
  // field answers in a microtask; the timeout ends the hold after that.
  const onInput = (): void => {
    typed = read();
    formatted = undefined;
    clearTimeout(done);
    done = setTimeout(() => (typed = undefined));
  };
  const onBlur = (): void => {
    typed = undefined;
    if (formatted !== undefined) write(formatted);
    formatted = undefined;
  };
  input.addEventListener("input", onInput);
  input.addEventListener("blur", onBlur);
  return () => {
    clearTimeout(done);
    input.removeEventListener("input", onInput);
    input.removeEventListener("blur", onBlur);
    delete (input as { value?: string }).value;
  };
};
