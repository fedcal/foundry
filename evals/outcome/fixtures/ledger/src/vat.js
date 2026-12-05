/** VAT rate in basis points (1 bp = 0.01%) and the date it applies from. */
export const VAT_RATE_BPS = 2200;
export const VAT_EFFECTIVE_FROM = '2025-01-01';

/** VAT on a net amount of integer cents, rounded half away from zero to the cent. */
export function vatFor(netCents) {
  if (!Number.isInteger(netCents)) throw new TypeError('netCents must be an integer');
  const raw = (netCents * VAT_RATE_BPS) / 10000;
  return Math.sign(raw) * Math.round(Math.abs(raw));
}
