// Integer cents and the dollars a field or a person reads. A part takes cents
// and gives cents back, so no fraction of a cent leaves it.

const DOLLARS = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** `-123400` reads "-$1,234.00". */
export const formatCents = (cents: number): string => DOLLARS.format(centsOf(cents / 100) / 100);

/** A dollar amount as whole cents. Never `-0`. */
export const centsOf = (dollars: number): number => Math.round(dollars * 100) || 0;
