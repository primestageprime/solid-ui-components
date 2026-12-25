// Which files an `accept` list takes. Shared by FileDropZone and the file
// picker buttons: a browser's dialog only SUGGESTS its filter, and a drop has
// none, so each checks the file it is given. Pure.
import { filter, join, some } from "../fn";

const isExtension = (token: string): boolean => token.startsWith(".");

/** Whether `accept` takes `file`: by a dotted extension (".csv"), a type
 *  ("text/csv") or a family of types ("image/*"). Case does not matter. */
export const isAccepted = (accept: readonly string[], file: File): boolean => {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return some((raw: string) => {
    const token = raw.toLowerCase();
    if (isExtension(token)) return name.endsWith(token);
    return token.endsWith("/*")
      ? type.startsWith(token.slice(0, -1))
      : type === token;
  }, accept);
};

/** The accepted extensions in words: ".zip or .xlsx". */
export const acceptedNames = (accept: readonly string[]): string =>
  join(" or ", filter(isExtension, accept));
