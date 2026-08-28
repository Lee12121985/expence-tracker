import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import type { SummaryResponse, Transaction } from '@/api/generated';
import { fetchInsights, type MoneyMindInsight } from '@/agents/moneyMind';
import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { Fab } from '@/components/Fab';
import { MoodMascot } from '@/components/MoodMascot';
import { SummaryCard } from '@/components/SummaryCard';
import { TransactionRow } from '@/components/TransactionRow';
import { emojiForCategory } from '@/constants/emojis';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors } from '@/theme/theme';

export default function DashboardScreen() {
  const { api, ready } = useApp();
  const { fromStr, toStr } = useDateRange();
  const router = useRouter();
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [insight, setInsight] = useState<MoneyMindInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [catPlay, setCatPlay] = useState<Record<string, number>>({});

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

  const fmt = (n: number) =>
    `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

  return (
    <View style={styles.wrap}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
        }
      >
        <Text style={styles.period}>
          {fromStr} → {toStr}
        </Text>

        {loading && !summary ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : summary ? (
          <>
            <MoodMascot
              transactionCount={summary.transaction_count}
              netBalance={summary.net_balance ?? 0}
              totalExpenses={summary.total_expenses}
            />
            <View style={styles.row}>
              <SummaryCard
                emoji="💸"
                label="Expenses"
                value={fmt(summary.total_expenses)}
              />
              <SummaryCard
                emoji="💵"
                label="Income"
                value={fmt(summary.total_income ?? 0)}
              />
            </View>
            <SummaryCard
              emoji="🏦"
              label="Net balance"
              value={fmt(summary.net_balance ?? 0)}
              sub={
                summary.expense_change_pct != null
                  ? `Expenses ${summary.expense_change_pct >= 0 ? '+' : ''}${summary.expense_change_pct.toFixed(0)}% vs prior period`
                  : `${summary.transaction_count} transactions`
              }
            />

            {insight?.summary_text && (
              <View style={styles.insight}>
                <Text style={styles.insightLabel}>MoneyMind</Text>
                <Text style={styles.insightText}>{insight.summary_text}</Text>
              </View>
            )}

            <Text style={styles.section}>By category</Text>
            {summary.by_category.length === 0 ? (
              <Text style={styles.empty}>
                No expenses yet. Import SMS or add a transaction.
              </Text>
            ) : (
              summary.by_category.map((cat) => (
                <View key={cat.category} style={styles.barRow}>
                  <View style={styles.barHeader}>
                    <Pressable
                      style={styles.catLabel}
                      onPress={() =>
                        setCatPlay((prev) => ({
                          ...prev,
                          [cat.category]: (prev[cat.category] ?? 0) + 1,
                        }))
                      }
                    >
                      <AnimatedEmoji
                        emoji={emojiForCategory(cat.category)}
                        size={18}
                        playId={catPlay[cat.category] ?? 0}
                      />
                      <Text style={styles.catName}>{cat.category}</Text>
                    </Pressable>
                    <Text style={styles.catAmt}>₹{cat.total.toFixed(0)}</Text>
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
                onPress={() => router.push(`/transaction/${item.id}`)}
              />
            ))}
          </>
        ) : (
          <>
            <MoodMascot transactionCount={0} netBalance={0} totalExpenses={0} />
            <Text style={styles.empty}>
              Connect to the backend in Settings, then import or add transactions.
            </Text>
          </>
        )}
      </ScrollView>
      <Fab onPress={() => router.push('/expense/add')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 16, paddingBottom: 88 },
  period: { color: colors.textMuted, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 12 },
  section: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 12,
  },
  barRow: { marginBottom: 14 },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catName: { color: '#e2e8f0' },
  catAmt: { color: colors.textMuted },
  barTrack: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  insight: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  insightLabel: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  insightText: { color: colors.text, marginTop: 6, lineHeight: 20 },
  empty: { color: colors.textMuted, marginTop: 24, lineHeight: 22 },
});
