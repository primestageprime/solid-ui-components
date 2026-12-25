// Marks that share one x: a percent scale piles them on 0 and on 100. Pure.

/** A place from -0.3 to 0.3 for `id`, the same on every draw. */
export const spreadOf = (id: string): number => {
  const hash = [...id].reduce<number>(
    (h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0,
    7,
  );
  return (((hash >>> 0) % 1000) / 1000 - 0.5) * 0.6;
};

/** How far, in percent points, the widest-spread mark stands from its end. */
const REACH = 7;

/** A mark's x on a percent scale. The marks at 0 and at 100 fan out inward,
 *  each to its own stable place, so a pile reads as many marks. */
export const percentX = (id: string, percent: number): number => {
  const fan = Math.abs(spreadOf(id)) * REACH;
  return percent <= 0 ? fan : percent >= 100 ? 100 - fan : percent;
};
