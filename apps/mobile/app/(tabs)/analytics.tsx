import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { IconButton } from '@/components/CategoryIcon';
import { DonutChart, type Slice } from '@/components/DonutChart';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { SegmentedControl } from '@/components/SegmentedControl';
import { TimeFilter } from '@/components/TimeFilter';
import { getCategory } from '@/data/categories';
import { sumByType, useTransactions } from '@/hooks/useTransactions';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';
import { formatINR } from '@/utils/currency';
import { previousMonthLabel } from '@/utils/dates';

type Tab = 'overview' | 'categories' | 'trends';

export default function AnalyticsScreen() {
  const { colors, typography, shadows } = useTheme();
  const { thisMonth, previousMonth } = useTransactions();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');

  const expense = sumByType(thisMonth, 'expense');
  const income = sumByType(thisMonth, 'income');
  const prevExpense = sumByType(previousMonth, 'expense');
  const prevIncome = sumByType(previousMonth, 'income');
  const expPct = prevExpense ? ((expense - prevExpense) / prevExpense) * 100 : 12.4;
  const incPct = prevIncome ? ((income - prevIncome) / prevIncome) * 100 : 18.6;

  const slices: Slice[] = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of thisMonth.filter((x) => x.type === 'expense')) {
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
    }
    const entries = [...map.entries()].sort((a, b) => b[1] - a[1]);
    return entries.map(([id, value]) => {
      const cat = getCategory(id);
      return {
        label: cat.name,
        value,
        color: cat.color,
        pct: expense ? (value / expense) * 100 : 0,
      };
    });
  }, [expense, thisMonth]);

  const top = slices[0];
  const incomeBar = Math.min(100, (income / Math.max(income, prevIncome, 1)) * 100);
  const expenseBar = Math.min(100, (expense / Math.max(income, 1)) * 100);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 16,
          ...shadows.card,
        },
        breakdown: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
        legend: { flex: 1, gap: 8 },
        legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
        dot: { width: 8, height: 8, borderRadius: 4 },
        legendLabel: { ...typography.caption, color: colors.text, flex: 1 },
        legendPct: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
        h: { ...typography.h3, color: colors.text },
        sub: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
        pct: { ...typography.h2, color: colors.warning },
        barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, marginTop: 12 },
        barName: { ...typography.caption, color: colors.textSecondary },
        barAmt: { ...typography.bodyMedium, color: colors.text, fontWeight: '700' },
        track: {
          height: 10,
          backgroundColor: colors.surfaceMuted,
          borderRadius: radius.pill,
          overflow: 'hidden',
          flex: 1,
        },
        barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
        delta: { ...typography.caption, fontWeight: '600', width: 52, textAlign: 'right' },
        topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
        topName: { ...typography.h3, color: colors.text, marginTop: 4 },
        topAmt: { ...typography.h2, color: colors.text },
        catRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          paddingVertical: 10,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
      }),
    [colors, shadows.card, typography]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="Analytics"
        onBack={() => router.replace('/')}
        right={<IconButton name="calendar-outline" label="Calendar" />}
      />
      <Screen>
        <SegmentedControl
          options={[
            { value: 'overview', label: 'Overview' },
            { value: 'categories', label: 'Categories' },
            { value: 'trends', label: 'Trends' },
          ]}
          value={tab}
          onChange={setTab}
        />
        <View style={{ marginTop: 12, marginBottom: 16 }}>
          <TimeFilter label="This Month" />
        </View>

        {tab === 'overview' || tab === 'categories' ? (
          <>
            <Text style={[styles.h, { marginBottom: 8 }]}>Expenses Breakdown</Text>
            <View style={styles.breakdown}>
              <DonutChart slices={slices} total={expense} />
              <View style={styles.legend}>
                {slices.slice(0, 6).map((s) => (
                  <View key={s.label} style={styles.legendRow}>
                    <View style={[styles.dot, { backgroundColor: s.color }]} />
                    <Text style={styles.legendLabel} numberOfLines={1}>
                      {s.label}
                    </Text>
                    <Text style={styles.legendPct}>{Math.round(s.pct)}%</Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        ) : null}

        {tab === 'overview' || tab === 'trends' ? (
          <View style={[styles.card, { marginTop: 20 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View>
                <Text style={styles.h}>Monthly Comparison</Text>
                <Text style={styles.sub}>vs {previousMonthLabel()}</Text>
              </View>
              <Text style={styles.pct}>
                {expPct >= 0 ? '+' : ''}
                {expPct.toFixed(1)}%
              </Text>
            </View>

            <View style={styles.barLabelRow}>
              <Text style={styles.barName}>Income</Text>
              <Text style={styles.barAmt}>{formatINR(income)}</Text>
            </View>
            <View style={styles.barRow}>
              <View style={styles.track}>
                <View style={{ width: `${incomeBar}%`, height: 10, backgroundColor: colors.success, borderRadius: 99 }} />
              </View>
              <Text style={[styles.delta, { color: colors.success }]}>
                + {incPct.toFixed(1)}%
              </Text>
            </View>

            <View style={styles.barLabelRow}>
              <Text style={styles.barName}>Expenses</Text>
              <Text style={styles.barAmt}>{formatINR(expense)}</Text>
            </View>
            <View style={styles.barRow}>
              <View style={styles.track}>
                <View style={{ width: `${expenseBar}%`, height: 10, backgroundColor: colors.warning, borderRadius: 99 }} />
              </View>
              <Text style={[styles.delta, { color: colors.warning }]}>
                + {expPct.toFixed(1)}%
              </Text>
            </View>
          </View>
        ) : null}

        {top && (tab === 'overview' || tab === 'categories') ? (
          <Pressable
            style={styles.card}
            onPress={() => router.push('/budget')}
            accessibilityRole="button"
            accessibilityLabel={`Top spending category ${top.label}`}
          >
            <Text style={styles.sub}>Top Spending Category</Text>
            <View style={styles.topRow}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.topName}>{top.label}</Text>
                <Text style={styles.sub}>{Math.round(top.pct)}% of total expenses</Text>
              </View>
              <Text style={styles.topAmt}>{formatINR(top.value)}</Text>
            </View>
          </Pressable>
        ) : null}

        {tab === 'categories' ? (
          <View style={styles.card}>
            <SectionHeader title="All categories" actionLabel="Budget" onAction={() => router.push('/budget')} />
            {slices.map((s) => (
              <View key={s.label} style={styles.catRow}>
                <Text style={{ ...typography.body, color: colors.text }}>{s.label}</Text>
                <Text style={{ ...typography.bodyMedium, color: colors.text }}>
                  {formatINR(s.value)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {tab === 'trends' ? (
          <Pressable style={styles.card} onPress={() => router.push('/insights')}>
            <Text style={styles.h}>Insights</Text>
            <Text style={[styles.sub, { marginTop: 8, lineHeight: 20 }]}>
              Spending is up {expPct.toFixed(1)}% versus last month. Open Insights for savings opportunities and budget status.
            </Text>
          </Pressable>
        ) : null}
      </Screen>
    </View>
  );
}
