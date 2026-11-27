// Small formatting helpers for Bargain Beacon. No dependencies.

export function money(n) {
  const cents = Number(n) % 1 !== 0;
  return '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: 2,
  });
}

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function priceLabel(deal) {
  return money(deal.price) + (deal.per === 'month' ? '/mo' : '');
}

export function wasLabel(deal) {
  return money(deal.was) + (deal.per === 'month' ? '/mo' : '');
}

// "27 Nov 2026, 08:30 UTC" from an ISO timestamp, without depending on the
// viewer's locale or timezone.
export function checkedLabel(iso) {
  const d = new Date(iso);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
