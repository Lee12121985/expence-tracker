import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { InsightCard } from '@/components/InsightCard';
import { Screen } from '@/components/Screen';
import { DEMO_INSIGHTS } from '@/data/insights';
import { useTheme } from '@/hooks/useTheme';

export default function InsightsScreen() {
  const { colors, typography } = useTheme();
  const router = useRouter();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        lead: { ...typography.body, color: colors.textSecondary, marginBottom: 16, lineHeight: 22 },
      }),
    [colors.textSecondary, typography.body]
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Insights" onBack={() => router.back()} />
      <Screen withTabBar={false}>
        <Text style={styles.lead}>
          Signals from this month’s activity. Purple marks brand insights; mint, cyan, and amber call out money movement.
        </Text>
        {DEMO_INSIGHTS.map((insight) => (
          <InsightCard
            key={insight.id}
            insight={insight}
            onPress={() => {
              if (insight.id === 'budget') router.push('/budget');
              else router.push('/analytics');
            }}
          />
        ))}
      </Screen>
    </View>
  );
}
