import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { emojiForCategory } from '@/constants/emojis';
import { colors } from '@/theme/theme';

const chartWidth = Dimensions.get('window').width - 32;

const chartConfig = {
  backgroundColor: colors.card,
  backgroundGradientFrom: colors.card,
  backgroundGradientTo: colors.card,
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 184, 148, ${opacity})`,
  labelColor: () => colors.textMuted,
  propsForBackgroundLines: { stroke: colors.border },
};

const PIE_COLORS = [
  '#00b894',
  '#ff6384',
  '#36a2eb',
  '#ffce56',
  '#9966ff',
  '#ff9f40',
  '#4bc0c0',
  '#c9cbcf',
];

interface PieProps {
  title: string;
  data: { name: string; population: number; color: string }[];
}

export function PieChartCard({ title, data }: PieProps) {
  if (data.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <AnimatedEmoji emoji="🫥" size={36} idle bounceOnMount style={{ marginTop: 8 }} />
        <Text style={styles.empty}>No data for this period</Text>
      </View>
    );
  }
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <PieChart
        data={data}
        width={chartWidth}
        height={200}
        chartConfig={chartConfig}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="8"
        absolute
      />
    </View>
  );
}

interface BarProps {
  title: string;
  labels: string[];
  values: number[];
}

export function BarChartCard({ title, labels, values }: BarProps) {
  if (values.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <AnimatedEmoji emoji="📊" size={36} idle bounceOnMount style={{ marginTop: 8 }} />
        <Text style={styles.empty}>No data for this period</Text>
      </View>
    );
  }
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <BarChart
        data={{
          labels: labels.map((l) => (l.length > 6 ? l.slice(5) : l)),
          datasets: [{ data: values.length ? values : [0] }],
        }}
        width={chartWidth}
        height={220}
        chartConfig={chartConfig}
        style={styles.chart}
        yAxisLabel="₹"
        fromZero
      />
    </View>
  );
}

export function categoryToPieData(
  items: { category: string; total: number }[]
): { name: string; population: number; color: string }[] {
  return items.map((item, i) => ({
    name: `${emojiForCategory(item.category)} ${item.category}`,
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
  chart: { borderRadius: 8, marginLeft: -8 },
});
