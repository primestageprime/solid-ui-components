/**
 * One style over another, for a curried Text variant.
 *
 * A top-level object spread is a side effect to a bundler, so it keeps the
 * variant in every app's bundle. Mark each call to this helper `@__PURE__`,
 * and an app that does not use the variant does not ship it.
 */
export const withStyle = <A extends object, B extends object>(base: A, extra: B): A & B => ({
  ...base,
  ...extra,
});
