import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';
import { formatINR } from '@/utils/currency';

export type Slice = { label: string; value: number; color: string; pct: number };

type Props = {
  slices: Slice[];
  total: number;
  size?: number;
};

export function DonutChart({ slices, total, size = 156 }: Props) {
  const { colors, typography } = useTheme();
  const stroke = 18;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  const arcs = useMemo(() => {
    const safeTotal = Math.max(total, 1);
    const lengths = slices.map((s) => (s.value / safeTotal) * c);
    return slices.map((s, i) => ({
      ...s,
      dash: `${lengths[i]} ${c - lengths[i]}`,
      offset: -lengths.slice(0, i).reduce((sum, n) => sum + n, 0),
    }));
  }, [c, slices, total]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: { width: size, height: size, alignItems: 'center', justifyContent: 'center' },
        center: { position: 'absolute', alignItems: 'center' },
        total: { ...typography.h3, color: colors.text, fontSize: 15, fontWeight: '700' },
        caption: { ...typography.caption, color: colors.textSecondary },
      }),
    [colors, size, typography]
  );

  return (
    <View style={styles.wrap} accessibilityLabel={`Total expenses ${formatINR(total)}`}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.surfaceMuted}
            strokeWidth={stroke}
            fill="none"
          />
          {arcs.map((s) => (
            <Circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={s.color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={s.dash}
              strokeDashoffset={s.offset}
              strokeLinecap="butt"
            />
          ))}
        </G>
      </Svg>
      <View style={styles.center}>
        <Text style={styles.total}>{formatINR(total)}</Text>
        <Text style={styles.caption}>Total</Text>
      </View>
    </View>
  );
}
