import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/CategoryIcon';
import { getCategory } from '@/data/categories';
import type { Transaction } from '@/data/transactions';
import { useTheme } from '@/hooks/useTheme';
import { formatINRSigned } from '@/utils/currency';
import { relativeDate, shortDate } from '@/utils/dates';

type Props = {
  item: Transaction;
  onPress?: () => void;
  dateMode?: 'relative' | 'short';
};

export function TransactionItem({ item, onPress, dateMode = 'short' }: Props) {
  const { colors, typography } = useTheme();
  const cat = getCategory(item.category);
  const isIncome = item.type === 'income';
  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 10,
          minHeight: 56,
        },
        mid: { flex: 1, marginLeft: 12, marginRight: 8 },
        merchant: { ...typography.bodyMedium, color: colors.text, fontSize: 15, fontWeight: '600' },
        category: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
        right: { alignItems: 'flex-end' },
        amount: {
          ...typography.bodyMedium,
          fontWeight: '700',
          color: isIncome ? colors.success : colors.text,
        },
        date: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
      }),
    [colors, isIncome, typography]
  );

  const dateLabel = dateMode === 'relative' ? relativeDate(item.date) : shortDate(item.date);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.merchant}, ${cat.name}, ${formatINRSigned(item.amount, item.type)}`}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <CategoryIcon category={item.category} merchant={item.merchant} size={40} />
      <View style={styles.mid}>
        <Text style={styles.merchant} numberOfLines={1}>
          {item.merchant}
        </Text>
        <Text style={styles.category}>{cat.name}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount}>{formatINRSigned(item.amount, item.type)}</Text>
        <Text style={styles.date}>{dateLabel}</Text>
      </View>
    </Pressable>
  );
}
