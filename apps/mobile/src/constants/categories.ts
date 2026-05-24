export const CATEGORIES = [
  'Food',
  'Travel',
  'Fuel',
  'Shopping',
  'Salary',
  'Investment',
  'Medical',
  'Entertainment',
  'Transport',
  'Health',
  'Bills',
  'Housing',
  'Income',
  'Cash',
  'Transfer',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const DEFAULT_BANK_SENDERS = [
  'HDFCBK',
  'SBIINB',
  'ICICIB',
  'AXISBK',
  'KOTAKB',
  'PNBSMS',
  'YESBNK',
  'IDBIBK',
  'BOBTXN',
  'CANBNK',
];
