export const CLASSIFICATIONS = [
  { id: 'expense', label: 'Expense' },
  { id: 'salary', label: 'Salary' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'refund', label: 'Refund' },
  { id: 'emi', label: 'EMI' },
  { id: 'investment', label: 'Investment' },
] as const;

export type ClassificationId = (typeof CLASSIFICATIONS)[number]['id'];
