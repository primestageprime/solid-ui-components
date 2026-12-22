/** The new name that `typed` gives, or null when the name stays: nothing
 *  typed, or the same name again. */
export const renameOf = (before: string, typed: string): string | null => {
  const name = typed.trim();
  return name === "" || name === before ? null : name;
};
