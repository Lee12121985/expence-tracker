import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { MonthlyReportResponse, SummaryResponse, TimeseriesResponse } from '@/api/generated';
import {
  BarChartCard,
  categoryToPieData,
  PieChartCard,
} from '@/components/ChartCard';
import { MoodMascot } from '@/components/MoodMascot';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors } from '@/theme/theme';

export default function AnalyticsScreen() {
  const { api, ready } = useApp();
  const { fromStr, toStr } = useDateRange();
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [timeseries, setTimeseries] = useState<TimeseriesResponse | null>(null);
  const [report, setReport] = useState<MonthlyReportResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!api) return;
    setLoading(true);
    try {
      const now = new Date();
      const [s, t, r] = await Promise.all([
        api.getSummary(fromStr, toStr),
        api.getTimeseries(fromStr, toStr, 'day'),
        api.getMonthlyReport(now.getFullYear(), now.getMonth() + 1),
      ]);
      setSummary(s);
      setTimeseries(t);
      setReport(r);
    } catch {
      setSummary(null);
      setTimeseries(null);
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [api, fromStr, toStr]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const pieData = summary ? categoryToPieData(summary.by_category) : [];
  const labels = timeseries?.points.map((p) => p.period) ?? [];
  const values = timeseries?.points.map((p) => p.total) ?? [];

  return (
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
      ) : (
        <>
          {summary && (
            <MoodMascot
              transactionCount={summary.transaction_count}
              netBalance={summary.net_balance ?? 0}
              totalExpenses={summary.total_expenses}
            />
          )}
          <PieChartCard title="Spending by category" data={pieData} />
          <BarChartCard title="Daily spending" labels={labels} values={values} />

          {report && (
            <View style={styles.report}>
              <Text style={styles.reportTitle}>
                Monthly report — {report.month}/{report.year}
              </Text>
              <Text style={styles.reportLine}>
                💸 Expenses: ₹{report.total_expenses.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.reportLine}>
                💵 Income: ₹{report.total_income.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.reportLine}>
                🏦 Net: ₹{report.net_balance.toLocaleString('en-IN')}
              </Text>
              <Text style={[styles.reportTitle, { marginTop: 12 }]}>Top merchants</Text>
              {report.top_merchants.slice(0, 5).map((m) => (
                <Text key={m.merchant} style={styles.reportLine}>
                  🏪 {m.merchant}: ₹{m.total.toFixed(0)}
                </Text>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  period: { color: colors.textMuted, marginBottom: 12 },
  report: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  reportTitle: { color: colors.text, fontWeight: '600', marginBottom: 8 },
  reportLine: { color: colors.textMuted, marginBottom: 4 },
});
