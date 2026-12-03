/**
 * Converts a Firestore Timestamp, Date, or ISO string into an ISO 8601 string.
 */
export function toIsoTimestamp(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (typeof value === 'string') return value;
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

/**
 * Normalizes Timestamp objects inside a Firestore document into ISO strings for React state.
 */
export function normalizeFirestoreData<T extends Record<string, any>>(data: T): T {
  const out: Record<string, any> = { ...data };
  for (const key of ['createdAt', 'updatedAt', 'dateCreated', 'dateJoined', 'date']) {
    if (out[key] && typeof out[key] === 'object' && typeof out[key].toDate === 'function') {
      out[key] = out[key].toDate().toISOString();
    }
  }
  return out as T;
}

/**
 * Formats ISO 8601 real-time timestamps into clean local date & time (e.g. "03 Dec 2026, 09:45 AM"),
 * while leaving simple date-only strings ("2026-10-31") clean.
 */
export function formatRealTimeDateTime(value?: string): string {
  if (!value) return '';
  // Date-only strings like "2026-10-31"
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
