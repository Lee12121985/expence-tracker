import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { formatINR } from '@/utils/currency';

type Props = {
  amount: number;
  hidden: boolean;
  onToggle: () => void;
  changePct: number;
};

export function BalanceCard({ amount, hidden, onToggle, changePct }: Props) {
  const { colors, typography } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: { marginBottom: 12 },
        label: { ...typography.caption, color: colors.textSecondary, marginBottom: 4 },
        row: { flexDirection: 'row', alignItems: 'flex-start' },
        amount: {
          ...typography.numericLarge,
          color: colors.text,
          fontSize: 32,
          lineHeight: 38,
        },
        paise: {
          ...typography.numericLarge,
          color: colors.text,
          fontSize: 20,
          lineHeight: 28,
          fontWeight: '700',
        },
        changeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
        change: {
          ...typography.caption,
          color: colors.success,
          fontWeight: '600',
          fontSize: 12,
        },
      }),
    [colors, typography]
  );

  const formatted = formatINR(amount, false, 2);
  const [whole, frac] = formatted.split('.');
  const displayLabel = hidden ? 'hidden' : `₹${formatted}`;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Total Balance</Text>
      <View style={styles.row}>
        {hidden ? (
          <Text style={styles.amount} accessibilityLabel="Total balance hidden">
            ₹ ••••••
          </Text>
        ) : (
          <Text style={styles.amount} accessibilityLabel={`Total balance ${displayLabel}`}>
            ₹{whole}
            <Text style={styles.paise}>.{frac}</Text>
          </Text>
        )}
        <Pressable
          onPress={onToggle}
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}
          hitSlop={8}
          style={{ marginLeft: 8, paddingTop: 8, paddingHorizontal: 4 }}
        >
          <Ionicons
            name={hidden ? 'eye-off-outline' : 'eye-outline'}
            size={18}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>
      <View style={styles.changeRow}>
        <Ionicons name="caret-up" size={10} color={colors.success} />
        <Text style={styles.change}>
          {changePct >= 0 ? '+' : ''}
          {changePct.toFixed(1)}% vs last month
        </Text>
      </View>
    </View>
  );
}
