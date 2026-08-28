import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '@/theme/theme';

interface Props {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'income' | 'expense';
}

export function SummaryCard({ label, value, sub, tone = 'default' }: Props) {
  const valueColor =
    tone === 'income'
      ? colors.income
      : tone === 'expense'
        ? colors.expense
        : colors.text;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <Text style={[styles.value, { color: valueColor }]} numberOfLines={1}>
        {value}
      </Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flex: 1,
    minWidth: '45%',
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 8,
    letterSpacing: -0.4,
  },
  sub: { color: colors.textMuted, fontSize: 12, marginTop: 6, lineHeight: 16 },
});
