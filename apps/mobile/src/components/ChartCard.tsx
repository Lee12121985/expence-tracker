import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/theme';

const PIE_COLORS = [
  '#6C5CE7',
  '#FFAC5A',
  '#22D3EE',
  '#10B981',
  '#885CF6',
  '#64748B',
];

interface PieProps {
  title: string;
  data: { name: string; population: number; color: string }[];
}

export function PieChartCard({ title, data }: PieProps) {
  const max = Math.max(1, ...data.map((d) => d.population));
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {data.length === 0 ? (
        <Text style={styles.empty}>No data for this period</Text>
      ) : (
        data.map((d) => (
          <View key={d.name} style={styles.barRow}>
            <Text style={styles.cat}>{d.name}</Text>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${(d.population / max) * 100}%`, backgroundColor: d.color },
                ]}
              />
            </View>
          </View>
        ))
      )}
    </View>
  );
}

interface BarProps {
  title: string;
  labels: string[];
  values: number[];
}

export function BarChartCard({ title, labels, values }: BarProps) {
  const max = Math.max(1, ...values);
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {values.length === 0 ? (
        <Text style={styles.empty}>No data for this period</Text>
      ) : (
        values.map((v, i) => (
          <View key={`${labels[i]}-${i}`} style={styles.barRow}>
            <Text style={styles.cat}>{labels[i]?.slice(-6) ?? ''}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(v / max) * 100}%` }]} />
            </View>
          </View>
        ))
      )}
    </View>
  );
}

export function categoryToPieData(
  items: { category: string; total: number }[]
): { name: string; population: number; color: string }[] {
  return items.map((item, i) => ({
    name: item.category,
    population: item.total,
    color: PIE_COLORS[i % PIE_COLORS.length],
    legendFontColor: colors.textMuted,
    legendFontSize: 12,
  }));
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  empty: { color: colors.textMuted, paddingVertical: 24 },
  barRow: { marginBottom: 10 },
  cat: { color: colors.textMuted, fontSize: 12, marginBottom: 4 },
  track: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
});
