export type Insight = {
  id: string;
  title: string;
  eyebrow: string;
  body: string;
  accent: 'primary' | 'success' | 'warning' | 'cyan';
  metric: string;
  metricLabel: string;
};

export const DEMO_INSIGHTS: Insight[] = [
  {
    id: 'trend',
    title: 'Spending Trend',
    eyebrow: 'This month',
    body: 'Your expenses rose 12.4% versus March, driven mainly by Food & Dining and Shopping. Transport is tracking just under budget.',
    accent: 'warning',
    metric: '+12.4%',
    metricLabel: 'vs last month',
  },
  {
    id: 'savings',
    title: 'Savings Opportunity',
    eyebrow: 'Food & Dining',
    body: 'Dining is 32% of spend. Cutting two restaurant orders a week could free about ₹4,800 this month without touching essentials.',
    accent: 'cyan',
    metric: '₹4,800',
    metricLabel: 'potential save',
  },
  {
    id: 'budget',
    title: 'Budget Achievement',
    eyebrow: 'On track',
    body: 'You have used 89.8% of the April budget with one day remaining. Utilities and Entertainment are comfortably inside their caps.',
    accent: 'success',
    metric: '89.8%',
    metricLabel: 'of ₹1,00,000',
  },
  {
    id: 'income',
    title: 'Income momentum',
    eyebrow: 'Cash in',
    body: 'Income is up 18.6% versus March after freelance and invoice credits. Balance sits 12.4% above last month.',
    accent: 'primary',
    metric: '+18.6%',
    metricLabel: 'income growth',
  },
];
