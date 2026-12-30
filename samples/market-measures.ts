/**
 * Nigerian markets sell by the derica, congo, mudu and paint bucket, not only by the kilo.
 * The seller prices one measure; the other sizes are worked out from it, and a size the seller priced wins.
 */

/** Fractions as market people say them: ½ derica, 1½ derica. */
export const AMOUNTS = [0.25, 0.5, 1, 1.5, 2, 3] as const;
export function amountLabel(n: number) {
  const whole = Math.floor(n);
  const frac = n - whole;
  const f = frac === 0.25 ? "¼" : frac === 0.5 ? "½" : frac === 0.75 ? "¾" : frac ? String(frac).slice(1) : "";
  return `${whole || !f ? whole : ""}${f}`;
}
/**
 * The seller sets ONE price per measure; other amounts are worked out from it
 * (1½ derica at ₦3,000 = ₦4,500). A size the seller priced themselves always wins.
 */
export const AUTO_AMOUNTS: Partial<Record<string, number[]>> = {
  cup: [0.5, 1.5], derica: [0.5, 1.5], congo: [0.5, 1.5], mudu: [0.5, 1.5], paint: [0.5, 1.5], kg: [0.5, 1.5], bag: [0.5],
};
export type SizeOption<U extends string = string> = { id: string; amount: number; unit: U; price: number; own: boolean };
export const sizeId = (amount: number, unit: string) => `${amount}|${unit}`;
/** Every size a buyer can pick: the main one, the worked-out ones, and the seller's own (own price wins). */
export function sizeOptions<U extends string>(p: { unit: U; sizes?: { amount: number; unit: U; price: number }[] | null }, mainPrice: number): SizeOption<U>[] {
  const own = p.sizes ?? [];
  const map = new Map<string, SizeOption<U>>();
  map.set(sizeId(1, p.unit), { id: sizeId(1, p.unit), amount: 1, unit: p.unit, price: mainPrice, own: true });
  for (const a of AUTO_AMOUNTS[p.unit] ?? []) map.set(sizeId(a, p.unit), { id: sizeId(a, p.unit), amount: a, unit: p.unit, price: Math.round((mainPrice * a) / 10) * 10, own: false });
  for (const z of own) map.set(sizeId(z.amount, z.unit), { id: sizeId(z.amount, z.unit), amount: z.amount, unit: z.unit, price: z.price, own: true });
  return [...map.values()].sort((a, b) => (a.unit === b.unit ? a.amount - b.amount : a.unit === p.unit ? -1 : b.unit === p.unit ? 1 : a.unit.localeCompare(b.unit)));
}
/** After a price: "₦3,800 / derica", "₦2,000 / ½ derica". */
export const perLabel = (amount: number, unitLabel: string) => (amount === 1 ? unitLabel.toLowerCase() : sizeLabel(amount, unitLabel));
/** "½ derica", "2 paints", "1 cup". */
export function sizeLabel(amount: number, unitLabel: string) {
  const u = unitLabel.toLowerCase();
  // Short units never take an "s": "1½ kg", not "1½ kgs".
  const plural = amount > 1 && !/^(kg|g|mg|l|ml|cl|cm|m|pcs?)$/.test(u) && !u.endsWith("s");
  return `${amountLabel(amount)} ${u}${plural ? "s" : ""}`;
}

