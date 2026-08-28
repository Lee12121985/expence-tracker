import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { BudgetProgress } from '@/components/BudgetProgress';
import { Screen } from '@/components/Screen';
import { CATEGORY_BUDGETS, OVERALL_BUDGET } from '@/data/budgets';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';
import { formatINR } from '@/utils/currency';

export default function BudgetScreen() {
  const { colors, typography, shadows } = useTheme();
  const router = useRouter();
  const remaining = OVERALL_BUDGET.limit - OVERALL_BUDGET.spent;
  const pct = (OVERALL_BUDGET.spent / OVERALL_BUDGET.limit) * 100;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 16,
          ...shadows.card,
        },
        kicker: { ...typography.caption, color: colors.textSecondary },
        value: { ...typography.numericLarge, color: colors.text, fontSize: 28, marginTop: 4 },
        row: { flexDirection: 'row', gap: 12, marginTop: 16 },
        mini: { flex: 1 },
        miniVal: { ...typography.h3, color: colors.text, marginTop: 4 },
        track: {
          height: 10,
          backgroundColor: colors.surfaceMuted,
          borderRadius: radius.pill,
          overflow: 'hidden',
          marginTop: 16,
        },
        fill: {
          height: 10,
          width: `${Math.min(100, pct)}%`,
          backgroundColor: colors.primary,
          borderRadius: radius.pill,
        },
        title: { ...typography.h3, color: colors.text, marginBottom: 4 },
      }),
    [colors, pct, shadows.card, typography]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Budget" onBack={() => router.back()} />
      <Screen withTabBar={false}>
        <View style={styles.card}>
          <Text style={styles.kicker}>Overall budget · April 2025</Text>
          <Text style={styles.value}>{formatINR(OVERALL_BUDGET.limit)}</Text>
          <View style={styles.track}>
            <View style={styles.fill} />
          </View>
          <View style={styles.row}>
            <View style={styles.mini}>
              <Text style={styles.kicker}>Spent</Text>
              <Text style={[styles.miniVal, { color: colors.warning }]}>{formatINR(OVERALL_BUDGET.spent)}</Text>
            </View>
            <View style={styles.mini}>
              <Text style={styles.kicker}>Remaining</Text>
              <Text style={[styles.miniVal, { color: colors.success }]}>{formatINR(remaining)}</Text>
            </View>
            <View style={styles.mini}>
              <Text style={styles.kicker}>Used</Text>
              <Text style={styles.miniVal}>{pct.toFixed(1)}%</Text>
            </View>
          </View>
        </View>
        <Text style={styles.title}>Categories</Text>
        <View style={styles.card}>
          {CATEGORY_BUDGETS.map((b) => (
            <BudgetProgress key={b.id} category={b.category} spent={b.spent} limit={b.limit} />
          ))}
        </View>
      </Screen>
    </View>
  );
}
