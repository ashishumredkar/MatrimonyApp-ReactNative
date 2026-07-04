/**
 * Shared formatting utilities.
 * All functions are pure — no side effects, easy to unit test.
 */

/** Formats height in cm to a readable string: 175 → "5'9\"" or "175 cm" */
export function formatHeight(cm: number, locale: string): string {
  if (locale === 'en') {
    const totalInches = Math.round(cm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    return `${feet}'${inches}"`;
  }
  return `${cm} cm`;
}

/** Formats annual income string for display */
export function formatIncome(value: string, locale: string): string {
  const n = parseFloat(value);
  if (isNaN(n)) return value;
  // Indian number formatting for hi/mr
  if (locale === 'hi' || locale === 'mr') {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  }
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

/** Returns initials from a full name: "Ashish Kumar" → "AK" */
export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => (w[0] ?? '').toUpperCase())
    .join('');
}

/** Formats a date string (ISO) to relative time label */
export function getRelativeTime(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHr = Math.floor(diffMs / 3_600_000);
  const diffDay = Math.floor(diffMs / 86_400_000);
  if (diffMin < 1) return 'justNow';
  if (diffMin < 60) return `${diffMin}minutesAgo`;
  if (diffHr < 24) return `${diffHr}hoursAgo`;
  if (diffDay < 7) return `${diffDay}daysAgo`;
  return new Date(isoDate).toLocaleDateString();
}

/** Computes age from DOB string "YYYY-MM-DD" */
export function computeAge(dob: string): number {
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}
