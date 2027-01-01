// What a finished identity field is worth saving. Pure.
export type IdentityField = "displayName" | "email";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The field's value is well formed. A blank one is: it asks for the default back. */
export const validIdentity = (field: IdentityField, raw: string): boolean =>
  field === "displayName" || raw.trim() === "" || EMAIL.test(raw.trim());

/** The value to save, or `null` when there is nothing to save: unchanged or malformed. */
export const identityCommit = (field: IdentityField, raw: string, saved: string): string | null => {
  const next = raw.trim();
  return next !== saved && validIdentity(field, next) ? next : null;
};
