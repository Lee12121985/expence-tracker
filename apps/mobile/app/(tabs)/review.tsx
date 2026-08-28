import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import type { Transaction } from '@/api/generated';
import { fetchAnomalies, isAnomaly, type AnomalyInfo } from '@/agents/spendGuard';
import { EmptyState } from '@/components/EmptyState';
import { TransactionRow } from '@/components/TransactionRow';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors, radius, spacing } from '@/theme/theme';
import { formatDate } from '@/utils/format';

export default function ReviewScreen() {
  const { api, ready, formatMoney } = useApp();
  const { fromStr, toStr } = useDateRange();
  const router = useRouter();
  const [items, setItems] = useState<Transaction[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!api) return;
    setLoading(true);
    try {
      const [res, anom] = await Promise.all([
        api.listTransactions({
          from: fromStr,
          to: toStr,
          needs_review: true,
          limit: 100,
        }),
        fetchAnomalies(api),
      ]);
      setItems(res.items);
      setAnomalies(anom);
    } finally {
      setLoading(false);
    }
  }, [api, fromStr, toStr]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const recategorizeAll = async () => {
    if (!api || items.length === 0) return;
    try {
      await api.recategorizeTransactions({
        transaction_ids: items.map((t) => t.id),
      });
      load();
      Alert.alert('Done', 'Recategorized low-confidence items.');
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>
        Low-confidence categories and unusual spending alerts
      </Text>
      {anomalies.length > 0 && (
        <View style={styles.alert}>
          <Text style={styles.alertText}>
            SpendGuard found {anomalies.length} unusual transaction
            {anomalies.length === 1 ? '' : 's'}
          </Text>
        </View>
      )}
      {items.length > 0 && (
        <Text style={styles.link} onPress={recategorizeAll}>
          Recategorize all ({items.length})
        </Text>
      )}
      {loading && items.length === 0 ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
          }
          ListEmptyComponent={
            <EmptyState
              icon="checkmark-circle-outline"
              title="You're all caught up"
              subtitle="Nothing needs review right now."
            />
          }
          renderItem={({ item }) => (
            <TransactionRow
              item={item}
              amountLabel={formatMoney(item.amount, item.currency)}
              dateLabel={formatDate(item.occurred_at)}
              anomaly={isAnomaly(anomalies, item.id)}
              onPress={() => router.push(`/transaction/${item.id}`)}
            />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  subtitle: { color: colors.textMuted, marginBottom: 12, lineHeight: 20 },
  alert: {
    backgroundColor: 'rgba(251, 113, 133, 0.12)',
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(251, 113, 133, 0.28)',
  },
  alertText: { color: colors.danger, fontWeight: '600' },
  link: { color: colors.accent, marginBottom: 12, fontWeight: '600' },
});
