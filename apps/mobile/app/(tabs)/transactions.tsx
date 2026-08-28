import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { IconButton } from '@/components/CategoryIcon';
import { EmptyState } from '@/components/EmptyState';
import { FilterChip } from '@/components/FilterChip';
import { Screen } from '@/components/Screen';
import { TransactionItem } from '@/components/TransactionItem';
import type { TransactionType } from '@/data/transactions';
import { useTheme } from '@/hooks/useTheme';
import { useTransactions } from '@/hooks/useTransactions';
import { formatINR } from '@/utils/currency';
import { monthKey, monthLabel } from '@/utils/dates';

const FILTERS: { id: 'all' | TransactionType; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'income', label: 'Income' },
  { id: 'expense', label: 'Expense' },
  { id: 'transfer', label: 'Transfer' },
];

export default function TransactionsScreen() {
  const { colors, typography } = useTheme();
  const { transactions } = useTransactions();
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filter !== 'all' && t.type !== filter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${t.merchant} ${t.category} ${t.amount} ${t.note ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filter, query, transactions]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const t of [...filtered].sort((a, b) => b.date.localeCompare(a.date))) {
      const key = monthKey(t.date);
      const list = map.get(key) ?? [];
      list.push(t);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [filtered]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        chips: { flexDirection: 'row', alignItems: 'center', paddingBottom: 4 },
        monthRow: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 8,
          marginBottom: 10,
        },
        month: { ...typography.h3, color: colors.text },
        monthTotal: { ...typography.bodyMedium, color: colors.warning, fontWeight: '700' },
        search: {
          backgroundColor: colors.surface,
          borderRadius: 14,
          paddingHorizontal: 14,
          height: 44,
          color: colors.text,
          marginBottom: 12,
          borderWidth: 1,
          borderColor: colors.border,
        },
      }),
    [colors, typography]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader
        title="Transactions"
        onBack={() => router.replace('/')}
        right={
          <IconButton
            name="funnel-outline"
            label="Filter"
            onPress={() =>
              Alert.alert('Filter', 'Use the type chips below to filter All, Income, Expense, or Transfer.')
            }
          />
        }
      />
      <Screen>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search SMS / merchant / amount"
          placeholderTextColor={colors.textTertiary}
          style={styles.search}
          accessibilityLabel="Search transactions"
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 44, marginBottom: 16 }}
          contentContainerStyle={styles.chips}
        >
          {FILTERS.map((f) => (
            <FilterChip
              key={f.id}
              label={f.label}
              active={filter === f.id}
              onPress={() => setFilter(f.id)}
            />
          ))}
        </ScrollView>
        {groups.length === 0 ? (
          <EmptyState title="No transactions" body="Try another filter or add a transaction." />
        ) : (
          groups.map(([key, items]) => {
            const monthExpense = items.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            return (
              <View key={key}>
                <View style={styles.monthRow}>
                  <Text style={styles.month}>{monthLabel(key)}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={`April total ${formatINR(monthExpense)}`}>
                    <Text style={styles.monthTotal}>{formatINR(monthExpense)} ▾</Text>
                  </Pressable>
                </View>
                {items.map((item) => (
                  <TransactionItem key={item.id} item={item} />
                ))}
              </View>
            );
          })
        )}
      </Screen>
    </View>
  );
}
