import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

import { colors, radius, spacing } from '@/theme/theme';

const chartWidth = Dimensions.get('window').width - 32;

function chartConfig(symbol: string) {
  return {
    backgroundColor: colors.card,
    backgroundGradientFrom: colors.card,
    backgroundGradientTo: colors.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(45, 212, 191, ${opacity})`,
    labelColor: () => colors.textMuted,
    propsForBackgroundLines: { stroke: colors.border },
    formatYLabel: (y: string) => y,
    barPercentage: 0.55,
    propsForLabels: { fontSize: 10 },
    yAxisLabel: symbol,
  };
}

const PIE_COLORS = [
  '#2DD4BF',
  '#FB7185',
  '#38BDF8',
  '#FBBF24',
  '#A78BFA',
  '#F97316',
  '#34D399',
  '#94A3B8',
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
        <Text style={styles.empty}>No spending in this period</Text>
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
        chartConfig={chartConfig('')}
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
  symbol?: string;
}

export function BarChartCard({ title, labels, values, symbol = '' }: BarProps) {
  if (values.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.empty}>No spending in this period</Text>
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
        chartConfig={chartConfig(symbol)}
        style={styles.chart}
        yAxisLabel={symbol}
        yAxisSuffix=""
        fromZero
      />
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
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  empty: { color: colors.textMuted, paddingVertical: 24 },
  chart: { borderRadius: 8, marginLeft: -8 },
});
