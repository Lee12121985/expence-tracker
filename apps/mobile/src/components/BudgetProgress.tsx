import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/CategoryIcon';
import { getCategory } from '@/data/categories';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';
import { formatINR } from '@/utils/currency';

type Props = {
  category: string;
  spent: number;
  limit: number;
};

export function BudgetProgress({ category, spent, limit }: Props) {
  const { colors, typography } = useTheme();
  const cat = getCategory(category);
  const pct = Math.min(100, (spent / Math.max(limit, 1)) * 100);
  const over = spent > limit;
  const fill = over ? colors.danger : pct > 85 ? colors.warning : colors.primary;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
        mid: { flex: 1, marginHorizontal: 12 },
        top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
        name: { ...typography.bodyMedium, color: colors.text, fontWeight: '600' },
        amt: { ...typography.caption, color: colors.textSecondary },
        track: {
          height: 8,
          backgroundColor: colors.surfaceMuted,
          borderRadius: radius.pill,
          overflow: 'hidden',
        },
        fill: { height: 8, borderRadius: radius.pill, backgroundColor: fill, width: `${pct}%` as `${number}%` },
      }),
    [colors, fill, pct, typography]
  );

  return (
    <View style={styles.row} accessibilityLabel={`${cat.name} ${formatINR(spent)} of ${formatINR(limit)}`}>
      <CategoryIcon category={category} size={40} />
      <View style={styles.mid}>
        <View style={styles.top}>
          <Text style={styles.name}>{cat.name}</Text>
          <Text style={styles.amt}>
            {formatINR(spent)} / {formatINR(limit)}
          </Text>
        </View>
        <View style={styles.track}>
          <View style={styles.fill} />
        </View>
      </View>
      <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
    </View>
  );
}
