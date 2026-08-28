import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { BalanceCard } from '@/components/BalanceCard';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { SpendingChart } from '@/components/SpendingChart';
import { StatCard } from '@/components/StatCard';
import { TimeFilter } from '@/components/TimeFilter';
import { TransactionItem } from '@/components/TransactionItem';
import { SPENDING_SERIES } from '@/data/transactions';
import { sumByType, useTransactions } from '@/hooks/useTransactions';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';

export default function DashboardScreen() {
  const { colors, spacing, shadows, typography } = useTheme();
  const { thisMonth, previousMonth, transactions } = useTransactions();
  const router = useRouter();
  const [hidden, setHidden] = useState(false);

  const income = sumByType(thisMonth, 'income');
  const expense = sumByType(thisMonth, 'expense');
  const prevIncome = sumByType(previousMonth, 'income');
  const balance = income - expense;
  const balPct = 12.4;
  const incomePct = prevIncome ? ((income - prevIncome) / prevIncome) * 100 : 18.6;
  const expensePct = 8.3;

  const recent = useMemo(() => {
    const preferred = ['tx-uber-30', 'tx-swiggy-30', 'tx-salary-28'];
    const pinned = preferred
      .map((id) => transactions.find((t) => t.id === id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
    if (pinned.length === 3) return pinned;
    return [...transactions]
      .filter((t) => t.type !== 'transfer')
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3);
  }, [transactions]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        stats: { flexDirection: 'row', gap: 12, marginBottom: 16 },
        card: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 16,
          ...shadows.card,
        },
        chartHead: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        },
        chartTitle: { ...typography.h3, color: colors.text },
        shortcuts: { flexDirection: 'row', gap: 10, marginBottom: 8 },
        shortcut: {
          flex: 1,
          height: 40,
          borderRadius: radius.md,
          backgroundColor: colors.surfaceMuted,
          alignItems: 'center',
          justifyContent: 'center',
        },
        shortcutText: { ...typography.caption, color: colors.primary, fontWeight: '600' },
      }),
    [colors, shadows.card, typography]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader variant="dashboard" onBell={() => router.push('/settings')} />
      <Screen>
        <BalanceCard
          amount={balance}
          hidden={hidden}
          onToggle={() => setHidden((v) => !v)}
          changePct={balPct}
        />
        <View style={[styles.stats, { paddingHorizontal: 0, marginHorizontal: -0 }]}>
          <StatCard
            label="Income"
            amount={income}
            changePct={incomePct}
            variant="income"
            onPress={() => router.push('/transactions')}
          />
          <StatCard
            label="Expenses"
            amount={expense}
            changePct={expensePct}
            variant="expense"
            onPress={() => router.push('/analytics')}
          />
        </View>

        <View style={styles.card}>
          <View style={styles.chartHead}>
            <Text style={styles.chartTitle}>Spending Overview</Text>
            <TimeFilter label="This Month" />
          </View>
          <SpendingChart points={SPENDING_SERIES} highlight={expense} />
        </View>

        <View style={styles.shortcuts}>
          <Pressable style={styles.shortcut} onPress={() => router.push('/budget')} accessibilityRole="button" accessibilityLabel="Budget">
            <Text style={styles.shortcutText}>Budget</Text>
          </Pressable>
          <Pressable style={styles.shortcut} onPress={() => router.push('/insights')} accessibilityRole="button" accessibilityLabel="Insights">
            <Text style={styles.shortcutText}>Insights</Text>
          </Pressable>
        </View>

        <SectionHeader title="Recent Transactions" actionLabel="View All" onAction={() => router.push('/transactions')} />
        {recent.map((item) => (
          <TransactionItem key={item.id} item={item} dateMode="relative" />
        ))}
        <View style={{ height: spacing.lg }} />
      </Screen>
    </View>
  );
}
