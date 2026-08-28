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
        wrap: { marginBottom: 16 },
        label: { ...typography.caption, color: colors.textSecondary, marginBottom: 6 },
        row: { flexDirection: 'row', alignItems: 'center' },
        amount: { ...typography.numericLarge, color: colors.text, flexShrink: 1 },
        change: {
          ...typography.caption,
          color: colors.success,
          marginTop: 6,
          fontWeight: '600',
        },
      }),
    [colors, typography]
  );

  const display = hidden ? '₹ ••••••' : formatINR(amount);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Total Balance</Text>
      <View style={styles.row}>
        <Text style={styles.amount} accessibilityLabel={`Total balance ${display}`}>
          {display}
        </Text>
        <Pressable
          onPress={onToggle}
          accessibilityRole="button"
          accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}
          hitSlop={8}
          style={{ marginLeft: 10, padding: 4 }}
        >
          <Ionicons
            name={hidden ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>
      <Text style={styles.change}>
        {changePct >= 0 ? '+' : ''}
        {changePct.toFixed(1)}% vs last month
      </Text>
    </View>
  );
}
