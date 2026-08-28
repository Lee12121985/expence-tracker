import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CategoryGrid } from '@/components/CategoryGrid';
import { CategoryIcon } from '@/components/CategoryIcon';
import { Screen } from '@/components/Screen';
import { getCategory, PAYMENT_METHODS } from '@/data/categories';
import { useTheme } from '@/hooks/useTheme';
import { useTransactions } from '@/hooks/useTransactions';
import { radius } from '@/theme/radius';
import { formatINR, formatINRSigned } from '@/utils/currency';
import { vaultDateTime } from '@/utils/dates';

function bankSms(item: {
  merchant: string;
  amount: number;
  type: string;
  date: string;
  id: string;
  paymentMethod?: string;
  balanceAfter?: number;
}): string {
  const kind = item.type === 'income' ? 'credit' : 'debit';
  const method = PAYMENT_METHODS.find((m) => m.id === item.paymentMethod);
  const bank = method?.short ?? 'HDFC';
  const bal = item.balanceAfter != null ? item.balanceAfter.toFixed(2) : '0.00';
  const stamp = vaultDateTime(item.date, item.id).replace(' · ', ' ');
  return `UPI ${kind}: Rs.${item.amount.toFixed(2)}, A/c X4567, ${stamp} RRN:${item.id.replace(/\D/g, '').slice(-12) || '624050834046'}. Bal: Rs.${bal} — ${bank} Bank.`;
}

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, typography, shadows } = useTheme();
  const { transactions, updateTransaction, removeTransaction } = useTransactions();
  const item = transactions.find((t) => t.id === id);
  const [note, setNote] = useState(item?.note ?? '');
  const [category, setCategory] = useState(item?.category ?? 'other');

  useEffect(() => {
    if (item) {
      setCategory(item.category);
      setNote(item.note ?? '');
    }
  }, [item?.id]);

  const cat = item ? getCategory(category) : null;
  const isIncome = item?.type === 'income';
  const amountColor = isIncome ? colors.success : item?.type === 'transfer' ? colors.cyan : colors.danger;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        hero: {
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 18,
          ...shadows.card,
        },
        heroRow: { flexDirection: 'row', alignItems: 'center' },
        mid: { flex: 1, marginLeft: 12 },
        merchant: { ...typography.h2, color: colors.text },
        when: { ...typography.caption, color: colors.textSecondary, marginTop: 4 },
        amount: { ...typography.h2, color: amountColor, fontWeight: '800' },
        balRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
        bal: { ...typography.bodyMedium, color: colors.success, fontWeight: '600' },
        kicker: {
          ...typography.caption,
          color: colors.textTertiary,
          letterSpacing: 1.1,
          fontWeight: '700',
          textTransform: 'uppercase',
          marginBottom: 8,
          marginTop: 18,
        },
        sms: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: 12,
          minHeight: 96,
          color: colors.text,
          ...typography.body,
          lineHeight: 20,
        },
        field: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 14,
          minHeight: 52,
          color: colors.text,
          ...typography.body,
        },
        delete: { color: colors.danger, textAlign: 'center', marginTop: 28, fontWeight: '600' },
      }),
    [amountColor, colors, shadows.card, typography]
  );

  if (!item || !cat) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <AppHeader title="Transaction" onBack={() => router.back()} />
        <Text style={{ color: colors.textSecondary, padding: 20 }}>Transaction not found.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Transaction" onBack={() => router.back()} />
      <Screen withTabBar={false}>
        <View style={styles.hero}>
          <View style={styles.heroRow}>
            <CategoryIcon category={category} size={56} />
            <View style={styles.mid}>
              <Text style={styles.merchant}>{item.merchant}</Text>
              <Text style={styles.when}>{vaultDateTime(item.date, item.id)}</Text>
            </View>
            <Text style={styles.amount}>{formatINRSigned(item.amount, item.type, 2)}</Text>
          </View>
          {item.balanceAfter != null ? (
            <View style={styles.balRow}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.bal}>Remaining Bal: {formatINR(item.balanceAfter, true, 2)}</Text>
            </View>
          ) : null}
        </View>

        <CategoryGrid
          selected={category}
          onSelect={(next) => {
            setCategory(next);
            void updateTransaction(item.id, { category: next });
          }}
        />

        <Text style={styles.kicker}>Full SMS (editable)</Text>
        <TextInput
          multiline
          value={note || bankSms(item)}
          onChangeText={setNote}
          onEndEditing={() => void updateTransaction(item.id, { note: note.trim() || undefined })}
          style={styles.sms}
          textAlignVertical="top"
          accessibilityLabel="SMS excerpt"
        />

        <Text style={styles.kicker}>Merchant name</Text>
        <TextInput
          value={item.merchant}
          onChangeText={(merchant) => void updateTransaction(item.id, { merchant })}
          style={styles.field}
          accessibilityLabel="Merchant name"
        />

        <Pressable
          onPress={() =>
            Alert.alert('Delete', 'Remove this transaction?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                  await removeTransaction(item.id);
                  router.back();
                },
              },
            ])
          }
        >
          <Text style={styles.delete}>Delete transaction</Text>
        </Pressable>
      </Screen>
    </View>
  );
}
