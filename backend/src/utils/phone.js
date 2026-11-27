export function normalizePhone(input) {
  const digits = String(input || '').replace(/\D/g, '');
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^[17]\d{8}$/.test(digits)) return `254${digits}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  return null;
}

export function prettyPhone(phone) {
  const n = normalizePhone(phone);
  if (!n) return phone || '';
  return `0${n.slice(3, 6)} ${n.slice(6, 9)} ${n.slice(9)}`;
}
