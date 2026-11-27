export const AREAS = [
  'ADC',
  'Bulla Adaan',
  'Bulla Iftin',
  'Bulla Medina',
  'Bulla Mzuri',
  'Bulla Rig',
  'County Referral Hospital',
  'Galbet',
  'Garissa Township',
  'Garissa University',
  'Iftin',
  'Industrial Area',
  'Mashalani',
  'Modika',
  'Mororo',
  'Nomad',
  'Police Line',
  'Sankuri',
  'Soko Mugdi',
  'Waberi',
];

export const REQUEST_STATUSES = ['pending', 'assigned', 'on_the_way', 'collected', 'completed'];

export const REQUEST_LABEL = {
  pending: 'Pending',
  assigned: 'Assigned',
  on_the_way: 'Worker on the way',
  collected: 'Waste collected',
  completed: 'Completed',
};

export const PAYMENT_LABEL = {
  unpaid: 'Unpaid',
  pending: 'Payment pending',
  paid: 'Paid',
  failed: 'Failed',
};

export const ROLE_LABEL = {
  resident: 'Resident',
  worker: 'Collector',
  admin: 'Administrator',
};

export function kes(value) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function when(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-KE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Nairobi',
  }).format(new Date(value));
}

export function prettyPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  let normalized = digits;
  if (/^0[17]\d{8}$/.test(digits)) normalized = `254${digits.slice(1)}`;
  else if (/^[17]\d{8}$/.test(digits)) normalized = `254${digits}`;
  if (!/^254[17]\d{8}$/.test(normalized)) return phone || '';
  return `0${normalized.slice(3, 6)} ${normalized.slice(6, 9)} ${normalized.slice(9)}`;
}

export function mapsUrl(request) {
  if (request.lat != null && request.lng != null) {
    return `https://www.google.com/maps?q=${request.lat},${request.lng}`;
  }
  const query = [request.landmark, request.area, 'Garissa', 'Kenya'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function plural(unit, count) {
  const name = unit || 'unit';
  return count === 1 ? name : `${name}s`;
}
