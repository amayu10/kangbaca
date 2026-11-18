/**
 * Utility helpers for deterministic formatting to prevent SSR/CSR hydration mismatches
 */

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

/**
 * Deterministically formats an integer with dot thousand separators (Indonesian format)
 * Example: 4820000 -> "4.820.000"
 */
export function formatNumber(val: number | string | undefined | null): string {
  if (val === undefined || val === null) return '0';
  const num = typeof val === 'string' ? parseFloat(val) : val;
  if (isNaN(num)) return '0';
  const parts = Math.round(num).toString().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return parts.join('.');
}

/**
 * Deterministically formats views into compact string
 * Example: 4820000 -> "4.8M", 15200 -> "15.2K"
 */
export function formatCompactNumber(val: number | undefined | null): string {
  if (val === undefined || val === null) return '0';
  if (val >= 1_000_000) {
    return (val / 1_000_000).toFixed(1).replace('.0', '') + 'M';
  }
  if (val >= 1_000) {
    return (val / 1_000).toFixed(1).replace('.0', '') + 'K';
  }
  return val.toString();
}

/**
 * Deterministically formats an ISO date string to Indonesian short date
 * Example: "2026-11-12T15:10:36.762Z" -> "12 Nov"
 */
export function formatShortDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = MONTH_NAMES[d.getMonth()] || '';
    return `${day} ${month}`;
  } catch {
    return '';
  }
}

/**
 * Deterministically formats an ISO date string to Indonesian full date
 * Example: "2026-11-12T15:10:36.762Z" -> "12 Nov 2026"
 */
export function formatDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = MONTH_NAMES[d.getMonth()] || '';
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return '';
  }
}

/**
 * Deterministically formats an ISO date string to Indonesian date and time
 * Example: "12 Nov, 15:10"
 */
export function formatDateTime(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const day = d.getDate();
    const month = MONTH_NAMES[d.getMonth()] || '';
    const hours = d.getHours().toString().padStart(2, '0');
    const minutes = d.getMinutes().toString().padStart(2, '0');
    return `${day} ${month}, ${hours}:${minutes}`;
  } catch {
    return '';
  }
}
