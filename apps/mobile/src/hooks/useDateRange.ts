import { useMemo, useState } from 'react';

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}

export function useDateRange() {
  const now = useMemo(() => new Date(), []);
  const [from, setFrom] = useState(startOfMonth(now));
  const [to, setTo] = useState(endOfMonth(now));

  const fromStr = from.toISOString().slice(0, 10);
  const toStr = to.toISOString().slice(0, 10);

  return { from, to, setFrom, setTo, fromStr, toStr };
}
