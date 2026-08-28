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
    ? 'M1 16 L7 11 L12 13 L20 4 L27 7'
    : 'M1 6 L8 8 L13 7 L19 14 L27 11';
  return (
    <Svg width={32} height={20} viewBox="0 0 28 18">
      <Path d={d} stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function StatCard({ label, amount, changePct, variant, onPress }: Props) {
  const { colors, typography } = useTheme();
  const isIncome = variant === 'income';
  const accent = isIncome ? colors.success : colors.warning;
  const surface = isIncome ? colors.incomeSurface : colors.expenseSurface;
  const changeColor = isIncome ? colors.success : colors.warning;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          flex: 1,
          backgroundColor: surface,
          borderRadius: radius.lg,
          paddingVertical: 12,
          paddingHorizontal: 12,
        },
        top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
        label: { ...typography.caption, color: accent, fontWeight: '600', fontSize: 12 },
        mid: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
        amount: {
          ...typography.numericMedium,
          color: colors.text,
          fontSize: 16,
          lineHeight: 22,
          flex: 1,
        },
        bottom: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
        change: { ...typography.caption, color: changeColor, fontWeight: '600', fontSize: 11 },
      }),
    [accent, changeColor, colors.text, surface, typography]
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${formatINR(Math.round(amount))}`}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={styles.top}>
        <Text style={styles.label}>{label}</Text>
        <Ionicons name="chevron-forward" size={14} color={accent} />
      </View>
      <Text style={styles.amount}>{formatINR(Math.round(amount))}</Text>
      <View style={styles.bottom}>
        <Ionicons
          name={isIncome ? 'arrow-up' : 'arrow-down'}
          size={11}
          color={changeColor}
        />
        <Text style={styles.change}>
          {isIncome ? `+ ${Math.abs(changePct).toFixed(1)}%` : `${Math.abs(changePct).toFixed(1)}%`}
        </Text>
        <View style={{ marginLeft: 'auto' }}>
          <MiniSpark color={changeColor} up={isIncome} />
        </View>
      </View>
    </Pressable>
  );
}
