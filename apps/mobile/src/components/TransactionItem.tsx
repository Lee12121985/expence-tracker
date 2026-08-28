import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/CategoryIcon';
import { getCategory } from '@/data/categories';
import type { Transaction } from '@/data/transactions';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';
import { formatINR, formatINRSigned } from '@/utils/currency';
import { vaultDateTime } from '@/utils/dates';

type Props = {
  item: Transaction;
  onPress?: () => void;
};

export function TransactionItem({ item, onPress }: Props) {
  const { colors, typography, shadows } = useTheme();
  const router = useRouter();
  const cat = getCategory(item.category);
  const isIncome = item.type === 'income';
  const isTransfer = item.type === 'transfer';
  const amountColor = isIncome ? colors.success : isTransfer ? colors.cyan : colors.danger;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          paddingVertical: 14,
          paddingHorizontal: 14,
          marginBottom: 10,
          borderWidth: 1,
          borderColor: colors.border,
          ...shadows.card,
        },
        mid: { flex: 1, marginLeft: 12, marginRight: 8 },
        merchant: { ...typography.bodyMedium, color: colors.text, fontSize: 15, fontWeight: '700' },
        when: { ...typography.caption, color: colors.textSecondary, marginTop: 3 },
        balRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
        bal: { ...typography.caption, color: colors.success, fontWeight: '600', fontSize: 12 },
        right: { alignItems: 'flex-end' },
        amount: {
          ...typography.h3,
          fontWeight: '800',
          color: amountColor,
          fontSize: 16,
        },
      }),
    [amountColor, colors, shadows.card, typography]
  );

  const when = vaultDateTime(item.date, item.id);

  return (
    <Pressable
      onPress={onPress ?? (() => router.push(`/transaction/${item.id}`))}
      accessibilityRole="button"
      accessibilityLabel={`${item.merchant}, ${cat.name}, ${formatINRSigned(item.amount, item.type)}`}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.86 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] }]}
    >
      <CategoryIcon category={item.category} merchant={item.merchant} size={52} />
      <View style={styles.mid}>
        <Text style={styles.merchant} numberOfLines={1}>
          {item.merchant}
        </Text>
        <Text style={styles.when}>{when}</Text>
        {item.balanceAfter != null ? (
          <View style={styles.balRow}>
            <Ionicons name="checkmark-circle" size={14} color={colors.success} />
            <Text style={styles.bal}>Remaining Bal: {formatINR(item.balanceAfter, true, 2)}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatINRSigned(item.amount, item.type, 2)}</Text>
      </View>
    </Pressable>
  );
}
