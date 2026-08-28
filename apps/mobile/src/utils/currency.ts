const INR = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const INR_DEC = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number, withSymbol = true): string {
  const abs = Math.abs(amount);
  const formatted = Number.isInteger(amount) ? INR.format(abs) : INR_DEC.format(abs);
  return withSymbol ? `₹${formatted}` : formatted;
}

export function formatINRSigned(amount: number, type: 'income' | 'expense' | 'transfer'): string {
  const body = formatINR(Math.abs(amount));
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
