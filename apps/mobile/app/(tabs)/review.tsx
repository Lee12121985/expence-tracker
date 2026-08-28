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
import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { TransactionRow } from '@/components/TransactionRow';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors } from '@/theme/theme';

export default function ReviewScreen() {
  const { api, ready } = useApp();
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
        Low-confidence categorizations and SpendGuard alerts
      </Text>
      {anomalies.length > 0 && (
        <Text style={styles.alert}>
          SpendGuard: {anomalies.length} unusual transaction(s) detected
        </Text>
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
            <View style={styles.emptyWrap}>
              <AnimatedEmoji emoji="🎉" size={48} idle bounceOnMount />
              <Text style={styles.empty}>Nothing needs review. Great job!</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TransactionRow
              item={item}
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
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  subtitle: { color: colors.textMuted, marginBottom: 12 },
  alert: { color: colors.danger, marginBottom: 8, fontWeight: '600' },
  link: { color: colors.accent, marginBottom: 12 },
  empty: { color: colors.textMuted, marginTop: 12, textAlign: 'center' },
  emptyWrap: { alignItems: 'center', marginTop: 40 },
});
