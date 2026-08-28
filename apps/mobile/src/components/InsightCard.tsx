import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Insight } from '@/data/insights';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';

const ACCENT: Record<Insight['accent'], string> = {
  primary: '#6C5CE7',
  success: '#10B981',
  warning: '#FFAC5A',
  cyan: '#22D3EE',
};

type Props = {
  insight: Insight;
  onPress?: () => void;
};

export function InsightCard({ insight, onPress }: Props) {
  const { colors, typography, shadows } = useTheme();
  const accent = ACCENT[insight.accent];
  const styles = useMemo(
    () =>
      StyleSheet.create({
        card: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          borderLeftWidth: 4,
          borderLeftColor: accent,
          marginBottom: 12,
          ...shadows.card,
        },
        eyebrow: { ...typography.label, color: accent, textTransform: 'uppercase', letterSpacing: 0.8 },
        title: { ...typography.h3, color: colors.text, marginTop: 6 },
        body: { ...typography.body, color: colors.textSecondary, marginTop: 8 },
        metricRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 12, gap: 8 },
        metric: { ...typography.h2, color: accent },
        metricLabel: { ...typography.caption, color: colors.textSecondary },
      }),
    [accent, colors, shadows.card, typography]
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${insight.title}, ${insight.metric}`}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.92 : 1 }]}
    >
      <Text style={styles.eyebrow}>{insight.eyebrow}</Text>
      <Text style={styles.title}>{insight.title}</Text>
      <Text style={styles.body}>{insight.body}</Text>
      <View style={styles.metricRow}>
        <Text style={styles.metric}>{insight.metric}</Text>
        <Text style={styles.metricLabel}>{insight.metricLabel}</Text>
      </View>
    </Pressable>
  );
}
