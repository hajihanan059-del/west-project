export function nairobiParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value || '';
  let hour = get('hour');
  if (hour === '24') hour = '00';
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour,
    minute: get('minute'),
    second: get('second'),
  };
}

export function nairobiTimestamp(date = new Date()) {
  const p = nairobiParts(date);
  return `${p.year}${p.month}${p.day}${p.hour}${p.minute}${p.second}`;
}

export function nairobiDateKey(date = new Date()) {
  const { year, month, day } = nairobiParts(date);
  return `${year}-${month}-${day}`;
}

export function startOfNairobiDay(date = new Date()) {
  const { year, month, day } = nairobiParts(date);
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), -3, 0, 0));
}

export function startOfNairobiMonth(date = new Date()) {
  const { year, month } = nairobiParts(date);
  return new Date(Date.UTC(Number(year), Number(month) - 1, 1, -3, 0, 0));
}

export function parseNairobiStart(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(`${value}T00:00:00+03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseNairobiEnd(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const date = new Date(`${value}T23:59:59+03:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}
