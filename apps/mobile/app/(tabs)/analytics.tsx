import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  MonthlyReportResponse,
  SummaryResponse,
  TimeseriesResponse,
} from '@/api/generated';
import {
  BarChartCard,
  categoryToPieData,
  PieChartCard,
} from '@/components/ChartCard';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors, radius, spacing } from '@/theme/theme';
import { currencySymbol, formatPeriod } from '@/utils/format';

export default function AnalyticsScreen() {
  const { api, ready, currency, formatMoney } = useApp();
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
  const symbol = currencySymbol(currency);

  const monthTitle = report
    ? new Date(report.year, report.month - 1, 1).toLocaleDateString(undefined, {
        month: 'long',
        year: 'numeric',
      })
    : '';

  return (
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
      ) : (
        <>
          <PieChartCard title="Spending by category" data={pieData} />
          <BarChartCard
            title="Daily spending"
            labels={labels}
            values={values}
            symbol={symbol}
          />

          {report && (
            <View style={styles.report}>
              <Text style={styles.reportTitle}>Monthly report</Text>
              <Text style={styles.reportSub}>{monthTitle}</Text>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Spent</Text>
                <Text style={styles.reportValue}>
                  {formatMoney(report.total_expenses)}
                </Text>
              </View>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Income</Text>
                <Text style={[styles.reportValue, { color: colors.income }]}>
                  {formatMoney(report.total_income)}
                </Text>
              </View>
              <View style={styles.reportRow}>
                <Text style={styles.reportLabel}>Net</Text>
                <Text style={styles.reportValue}>
                  {formatMoney(report.net_balance)}
                </Text>
              </View>
              <Text style={[styles.reportTitle, { marginTop: 16 }]}>
                Top merchants
              </Text>
              {report.top_merchants.slice(0, 5).map((m) => (
                <View key={m.merchant} style={styles.reportRow}>
                  <Text style={styles.reportLabel}>{m.merchant}</Text>
                  <Text style={styles.reportMuted}>
                    {formatMoney(m.total)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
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
  report: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reportTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  reportSub: { color: colors.textMuted, marginBottom: 12, marginTop: 4 },
  reportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  reportLabel: { color: colors.textMuted },
  reportValue: { color: colors.text, fontWeight: '600' },
  reportMuted: { color: colors.textMuted },
});
