import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import type { Classification, Transaction } from '@/api/generated';
import { EmptyState } from '@/components/EmptyState';
import { Fab } from '@/components/Fab';
import { CategoryChip } from '@/components/CategoryChip';
import { SearchBar } from '@/components/SearchBar';
import { TransactionRow } from '@/components/TransactionRow';
import { CATEGORIES } from '@/constants/categories';
import { CLASSIFICATIONS } from '@/constants/classifications';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import { colors, spacing } from '@/theme/theme';
import { formatDate } from '@/utils/format';

export default function TransactionsScreen() {
  const { api, ready, formatMoney } = useApp();
  const { fromStr, toStr } = useDateRange();
  const router = useRouter();
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<Classification | null>(null);

  const load = useCallback(async () => {
    if (!api) return;
    setLoading(true);
    try {
      const res = await api.listTransactions({
        from: fromStr,
        to: toStr,
        limit: 200,
        category: categoryFilter ?? undefined,
        classification: classFilter ?? undefined,
      });
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  }, [api, fromStr, toStr, categoryFilter, classFilter]);

  useEffect(() => {
    if (ready) load();
  }, [ready, load]);

  const filtered = items.filter((t) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const label = (t.normalized_merchant || t.merchant_hint || '').toLowerCase();
    return label.includes(q) || (t.category || '').toLowerCase().includes(q);
  });

  const onDelete = (item: Transaction) => {
    Alert.alert('Delete', 'Remove this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!api) return;
          try {
            await api.deleteTransaction(item.id);
            load();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Delete failed');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.container}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search merchant or category"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          <CategoryChip
            label="All"
            selected={!categoryFilter}
            onPress={() => setCategoryFilter(null)}
          />
          {CATEGORIES.slice(0, 8).map((c) => (
            <CategoryChip
              key={c}
              label={c}
              selected={categoryFilter === c}
              onPress={() => setCategoryFilter(categoryFilter === c ? null : c)}
            />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          <CategoryChip
            label="All types"
            selected={!classFilter}
            onPress={() => setClassFilter(null)}
          />
          {CLASSIFICATIONS.map((c) => (
            <CategoryChip
              key={c.id}
              label={c.label}
              selected={classFilter === c.id}
              onPress={() => setClassFilter(classFilter === c.id ? null : c.id)}
            />
          ))}
        </ScrollView>
        {loading && items.length === 0 ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={load} tintColor={colors.primary} />
            }
            ListEmptyComponent={
              <EmptyState
                icon="receipt-outline"
                title="No transactions"
                subtitle="Import bank messages or tap + to add one."
              />
            }
            renderItem={({ item }) => (
              <TransactionRow
                item={item}
                amountLabel={formatMoney(item.amount, item.currency)}
                dateLabel={formatDate(item.occurred_at)}
                onPress={() => router.push(`/transaction/${item.id}`)}
                onLongPress={() => onDelete(item)}
              />
            )}
          />
        )}
      </View>
      <Fab onPress={() => router.push('/expense/add')} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.lg, paddingBottom: 88 },
  filters: { maxHeight: 44, marginBottom: 8 },
});
