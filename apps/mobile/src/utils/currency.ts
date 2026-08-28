export function formatINR(
  amount: number,
  withSymbol = true,
  fractionDigits?: number
): string {
  const abs = Math.abs(amount);
  const digits = fractionDigits ?? (Number.isInteger(amount) ? 0 : 2);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(abs);
  return withSymbol ? `₹${formatted}` : formatted;
}

export function formatINRSigned(
  amount: number,
  type: 'income' | 'expense' | 'transfer',
  fractionDigits?: number
): string {
  const body = formatINR(Math.abs(amount), true, fractionDigits);
  if (type === 'income') return `+${body}`;
  if (type === 'transfer') return body;
  return `−${body}`;
}

export function formatCompactINR(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 100000) return `₹${(abs / 100000).toFixed(abs >= 1000000 ? 1 : 2)}L`;
  if (abs >= 1000) {
    const k = abs / 1000;
    return `₹${k >= 100 ? Math.round(k) : k.toFixed(k >= 10 ? 0 : 1)}k`;
  }
  return formatINR(amount);
}

export function axisLabel(value: number): string {
  if (value === 0) return '0';
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

export function parseAmountInput(raw: string): number {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}
