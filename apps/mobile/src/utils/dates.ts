/** Demo clock matching the reference mock (30 Apr 2025). */
export const DEMO_NOW = new Date('2025-04-30T12:00:00+05:30');

export function parseISODate(iso: string): Date {
  return new Date(iso);
}

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function monthKey(iso: string): string {
  const d = parseISODate(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(isoOrKey: string): string {
  const d = isoOrKey.length <= 7 ? new Date(`${isoOrKey}-01T00:00:00`) : parseISODate(isoOrKey);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function shortDate(iso: string): string {
  const d = parseISODate(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

/** Vault-style stamp: `Apr 30, 2025 · 8:57 pm` */
export function vaultDateTime(iso: string, seed = ''): string {
  const d = parseISODate(iso);
  const hash = [...(seed || iso)].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  if (Number.isNaN(d.getHours()) || (d.getHours() === 0 && d.getMinutes() === 0 && !iso.includes('T'))) {
    d.setHours(10 + (hash % 10), (hash * 7) % 60, 0, 0);
  }
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const time = d
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase();
  return `${date} · ${time}`;
}

export function longDate(iso: string): string {
  const d = parseISODate(iso);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function relativeDate(iso: string, now: Date = DEMO_NOW): string {
  const d = startOfDay(parseISODate(iso));
  const today = startOfDay(now);
  const diff = Math.round((today.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff === -1) return 'Tomorrow';
  return shortDate(iso);
}

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function previousMonthLabel(now: Date = DEMO_NOW): string {
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function inMonth(iso: string, now: Date = DEMO_NOW): boolean {
  const d = parseISODate(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export function inPreviousMonth(iso: string, now: Date = DEMO_NOW): boolean {
  const d = parseISODate(iso);
  const p = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return d.getFullYear() === p.getFullYear() && d.getMonth() === p.getMonth();
}
