/**
 * Split an amount of integer cents into `parts` shares. The shares differ by at most one cent
 * and always sum exactly to the total; earlier shares receive the extra cents.
 */
export function splitAmount(totalCents, parts) {
  if (!Number.isInteger(totalCents)) throw new TypeError('totalCents must be an integer');
  if (!Number.isInteger(parts) || parts < 1) throw new RangeError('parts must be a positive integer');
  const share = Math.floor(totalCents / parts);
  const extra = totalCents - share * parts;
  return Array.from({ length: parts }, (_, i) => share + (i < extra ? 1 : 0));
}
