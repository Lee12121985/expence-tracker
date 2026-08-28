import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import type { Transaction } from '@/api/generated';
import { AppButton } from '@/components/AppButton';
import { CATEGORIES } from '@/constants/categories';
import { CLASSIFICATIONS } from '@/constants/classifications';
import { useApp } from '@/context/AppContext';
import { colors, radius, spacing } from '@/theme/theme';
import { formatDateTime, titleCase } from '@/utils/format';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { api, ready, formatMoney } = useApp();
  const [txn, setTxn] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready || !api || !id) return;
    (async () => {
      try {
        const t = await api.getTransaction(id);
        setTxn(t);
      } finally {
        setLoading(false);
      }
    })();
  }, [ready, api, id]);

  const overrideCategory = async (category: string) => {
    if (!api || !txn) return;
    try {
      const updated = await api.patchTransaction(txn.id, {
        user_category_override: category,
        category,
      });
      setTxn(updated);
      Alert.alert('Saved', `Category set to ${category}`);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  const deleteTxn = () => {
    if (!api || !txn) return;
    Alert.alert('Delete', 'Remove this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteTransaction(txn.id);
            router.back();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
          }
        },
      },
    ]);
  };

  const setClassification = async (classification: string) => {
    if (!api || !txn) return;
    try {
      const updated = await api.patchTransaction(txn.id, {
        classification: classification as Transaction['classification'],
      });
      setTxn(updated);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!txn) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Transaction not found</Text>
      </View>
    );
  }

  const label = txn.normalized_merchant || txn.merchant_hint || 'Unknown';
  const isCredit = txn.transaction_type === 'credit';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[styles.amount, isCredit && styles.credit]}>
        {isCredit ? '+' : '−'}
        {formatMoney(txn.amount, txn.currency)}
      </Text>
      <Text style={styles.merchant}>{label}</Text>
      <Text style={styles.meta}>
        {formatDateTime(txn.occurred_at)} · {titleCase(txn.classification || '—')} ·{' '}
        {txn.category || 'Uncategorized'}
      </Text>
      {txn.confidence != null && (
        <Text style={styles.meta}>
          AI confidence: {(txn.confidence * 100).toFixed(0)}%
        </Text>
      )}

      <Text style={styles.section}>Classification</Text>
      <View style={styles.chips}>
        {CLASSIFICATIONS.map((c) => (
          <Text
            key={c.id}
            style={[styles.chip, txn.classification === c.id && styles.chipActive]}
            onPress={() => setClassification(c.id)}
          >
            {c.label}
          </Text>
        ))}
      </View>

      <Text style={styles.section}>Category</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((cat) => (
          <Text
            key={cat}
            style={[styles.chip, txn.category === cat && styles.chipActive]}
            onPress={() => overrideCategory(cat)}
          >
            {cat}
          </Text>
        ))}
      </View>

      {txn.sms_excerpt && (
        <>
          <Text style={styles.section}>Message excerpt</Text>
          <View style={styles.smsCard}>
            <Text style={styles.sms}>{txn.sms_excerpt}</Text>
          </View>
        </>
      )}

      <AppButton
        title="Delete transaction"
        variant="danger"
        onPress={deleteTxn}
        style={{ marginTop: 32 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  amount: {
    color: colors.expense,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  credit: { color: colors.income },
  merchant: { color: colors.text, fontSize: 20, marginTop: 8, fontWeight: '600' },
  meta: { color: colors.textMuted, marginTop: 8, lineHeight: 20 },
  muted: { color: colors.textSubtle },
  section: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: colors.chip,
    color: colors.textMuted,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    color: '#042F2E',
    borderColor: colors.primary,
    fontWeight: '700',
  },
  smsCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sms: { color: colors.textMuted, lineHeight: 20, fontSize: 13 },
});
