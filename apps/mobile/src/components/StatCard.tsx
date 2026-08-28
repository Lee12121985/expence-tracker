import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';
import { formatINR } from '@/utils/currency';

type Props = {
  label: string;
  amount: number;
  changePct: number;
  variant: 'income' | 'expense';
  onPress?: () => void;
};

function MiniSpark({ color, up }: { color: string; up: boolean }) {
  const d = up
    ? 'M2 14 L8 10 L13 12 L22 4 L26 6'
    : 'M2 6 L8 8 L13 7 L18 12 L26 10';
  return (
    <Svg width={28} height={18} viewBox="0 0 28 18">
      <Path d={d} stroke={color} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function StatCard({ label, amount, changePct, variant, onPress }: Props) {
  const { colors, typography } = useTheme();
  const isIncome = variant === 'income';
  const accent = isIncome ? colors.cyan : colors.warning;
  const surface = isIncome ? colors.incomeSurface : colors.expenseSurface;
  const changeColor = isIncome ? colors.success : colors.warning;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          flex: 1,
          backgroundColor: surface,
          borderRadius: radius.lg,
          padding: 14,
          minHeight: 96,
        },
        top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
        label: { ...typography.caption, color: accent, fontWeight: '600' },
        amount: { ...typography.numericMedium, color: colors.text, marginTop: 8, fontSize: 17 },
        bottom: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
        change: { ...typography.caption, color: changeColor, fontWeight: '600' },
      }),
    [accent, changeColor, colors.text, surface, typography]
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${formatINR(amount)}`}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={styles.top}>
        <Text style={styles.label}>{label}</Text>
        <Ionicons name="chevron-forward" size={16} color={accent} />
      </View>
      <Text style={styles.amount}>{formatINR(amount)}</Text>
      <View style={styles.bottom}>
        <Ionicons
          name={isIncome ? 'arrow-up' : 'arrow-down'}
          size={12}
          color={changeColor}
        />
        <Text style={styles.change}>
          {Math.abs(changePct).toFixed(1)}%
        </Text>
        <View style={{ marginLeft: 'auto' }}>
          <MiniSpark color={changeColor} up={isIncome} />
        </View>
      </View>
    </Pressable>
  );
}
