/**
 * Nigerian phone numbers. People type them many ways: 0803..., 803..., +234803..., 234 803 ...
 * We store one form: +234XXXXXXXXXX (10 digits after 234).
 */
const MOBILE_PREFIXES = /^(70|80|81|90|91)\d{8}$/;

export function normalizeNigerianPhone(input: string): string | null {
  let digits = String(input || "").replace(/\D/g, "");
  if (digits.startsWith("234")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (!MOBILE_PREFIXES.test(digits)) return null;
  return `+234${digits}`;
}

/** +2348031234567 → 0803 123 4567 (how people read numbers aloud). */
export function formatNigerianPhone(e164: string): string {
  const d = e164.replace(/^\+234/, "0");
  return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
}
