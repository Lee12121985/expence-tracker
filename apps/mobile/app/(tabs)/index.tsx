import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import type { SummaryResponse, Transaction } from '@/api/generated';
import { fetchInsights, type MoneyMindInsight } from '@/agents/moneyMind';
import { EmptyState } from '@/components/EmptyState';
import { Fab } from '@/components/Fab';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionRow } from '@/components/TransactionRow';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors, radius, spacing } from '@/theme/theme';
import { formatDate, formatPeriod } from '@/utils/format';

export default function DashboardScreen() {
  const { api, ready, formatMoney } = useApp();
  const { fromStr, toStr } = useDateRange();
  const router = useRouter();
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [insight, setInsight] = useState<MoneyMindInsight | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!api) return;
    setLoading(true);
    try {
      const [data, txRes, mind] = await Promise.all([
        api.getSummary(fromStr, toStr),
        api.listTransactions({ from: fromStr, to: toStr, limit: 5 }),
        fetchInsights(api),
      ]);
      setSummary(data);
      setRecent(txRes.items);
      setInsight(mind);
    } catch {
      setSummary(null);
      setRecent([]);
      setInsight(null);
    } finally {
      setLoading(false);
    }
  }, [api, fromStr, toStr]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const maxTotal =
    summary?.by_category.reduce((m, c) => Math.max(m, c.total), 0) ?? 1;

  const change =
    summary?.expense_change_pct != null
      ? `Spending ${summary.expense_change_pct >= 0 ? '+' : ''}${summary.expense_change_pct.toFixed(0)}% vs last period`
      : summary
        ? `${summary.transaction_count} transactions`
        : undefined;

  return (
    <View style={styles.wrap}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
        }
      >
        <Text style={styles.kicker}>This period</Text>
        <Text style={styles.period}>{formatPeriod(fromStr, toStr)}</Text>

        {loading && !summary ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : summary ? (
          <>
            <View style={styles.row}>
              <SummaryCard
                label="Spent"
                value={formatMoney(summary.total_expenses, undefined)}
                tone="expense"
              />
              <SummaryCard
                label="Income"
                value={formatMoney(summary.total_income ?? 0)}
                tone="income"
              />
            </View>
            <SummaryCard
              label="Net balance"
              value={formatMoney(summary.net_balance ?? 0)}
              sub={change}
            />

            {insight?.summary_text && (
              <View style={styles.insight}>
                <Text style={styles.insightLabel}>MONEYMIND</Text>
                <Text style={styles.insightText}>{insight.summary_text}</Text>
              </View>
            )}

            <Text style={styles.section}>By category</Text>
            {summary.by_category.length === 0 ? (
              <EmptyState
                icon="wallet-outline"
                title="No spending yet"
                subtitle="Add a transaction or import bank messages to see a breakdown."
              />
            ) : (
              summary.by_category.map((cat) => (
                <View key={cat.category} style={styles.barRow}>
                  <View style={styles.barHeader}>
                    <Text style={styles.catName}>{cat.category}</Text>
                    <Text style={styles.catAmt}>
                      {formatMoney(cat.total, undefined)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${Math.max(8, (cat.total / maxTotal) * 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}

            <Text style={styles.section}>Recent</Text>
            {recent.map((item) => (
              <TransactionRow
                key={item.id}
                item={item}
                amountLabel={formatMoney(item.amount, item.currency)}
                dateLabel={formatDate(item.occurred_at)}
                onPress={() => router.push(`/transaction/${item.id}`)}
              />
            ))}
          </>
        ) : (
          <EmptyState
            icon="cloud-offline-outline"
            title="Connect your workspace"
            subtitle="Set the API address in Settings, then add or import transactions."
          />
        )}
      </ScrollView>
      <Fab onPress={() => router.push('/expense/add')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 96 },
  kicker: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  period: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.lg,
    marginTop: 4,
  },
  row: { flexDirection: 'row', gap: 12 },
  section: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 12,
  },
  barRow: { marginBottom: 14 },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  catName: { color: colors.text, fontWeight: '500' },
  catAmt: { color: colors.textMuted },
  barTrack: {
    height: 8,
    backgroundColor: colors.chip,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  insight: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  insightLabel: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  insightText: { color: colors.text, marginTop: 6, lineHeight: 20 },
});
