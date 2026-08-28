import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';
import { formatINR } from '@/utils/currency';

export type ChartPoint = { label: string; value: number };

type Props = {
  points: ChartPoint[];
  yMax?: number;
  highlight?: number;
};

function catmullToBezier(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function SpendingChart({ points, yMax = 100000, highlight }: Props) {
  const { colors, typography } = useTheme();
  const [width, setWidth] = useState(0);
  const height = 148;
  const padL = 28;
  const padR = 10;
  const padT = 22;
  const padB = 22;

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const geo = useMemo(() => {
    if (!width || points.length === 0) return null;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;
    const mapped = points.map((p, i) => ({
      x: padL + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW),
      y: padT + innerH - (p.value / yMax) * innerH,
      ...p,
    }));
    const line = catmullToBezier(mapped);
    const last = mapped[mapped.length - 1];
    const area = `${line} L ${last.x} ${padT + innerH} L ${mapped[0].x} ${padT + innerH} Z`;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
      y: padT + innerH - t * innerH,
      label: t === 0 ? '0' : `${Math.round((t * yMax) / 1000)}k`,
    }));
    return { mapped, line, area, yTicks, last };
  }, [points, width, yMax]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: { height, width: '100%' },
        pill: {
          position: 'absolute',
          backgroundColor: colors.chartStroke,
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: radius.pill,
        },
        pillText: { ...typography.caption, color: '#FFFFFF', fontWeight: '700' },
      }),
    [colors.chartStroke, typography.caption]
  );

  const highlightValue = highlight ?? points[points.length - 1]?.value ?? 0;

  return (
    <View
      style={styles.wrap}
      onLayout={onLayout}
      accessibilityLabel={`Spending overview, total ${formatINR(highlightValue)}`}
    >
      {geo && width > 0 ? (
        <>
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.chartStroke} stopOpacity={0.35} />
                <Stop offset="1" stopColor={colors.chartStroke} stopOpacity={0.02} />
              </LinearGradient>
            </Defs>
            {geo.yTicks.map((t) => (
              <Path
                key={t.label}
                d={`M ${padL} ${t.y} L ${width - padR} ${t.y}`}
                stroke={colors.border}
                strokeWidth={0.8}
              />
            ))}
            {geo.yTicks.map((t) => (
              <SvgText
                key={`l-${t.label}`}
                x={0}
                y={t.y + 4}
                fill={colors.textTertiary}
                fontSize={10}
              >
                {t.label}
              </SvgText>
            ))}
            <Path d={geo.area} fill="url(#spendFill)" />
            <Path
              d={geo.line}
              stroke={colors.chartStroke}
              strokeWidth={2.4}
              fill="none"
              strokeLinecap="round"
            />
            <Circle cx={geo.last.x} cy={geo.last.y} r={4.5} fill={colors.chartStroke} />
            <Circle cx={geo.last.x} cy={geo.last.y} r={2} fill="#FFFFFF" />
            {geo.mapped.map((p) => (
              <SvgText
                key={p.label}
                x={p.x}
                y={height - 8}
                fill={colors.textTertiary}
                fontSize={10}
                textAnchor="middle"
              >
                {p.label}
              </SvgText>
            ))}
          </Svg>
          <View
            style={[
              styles.pill,
              {
                left: Math.min(geo.last.x - 36, width - 88),
                top: Math.max(geo.last.y - 36, 0),
              },
            ]}
          >
            <Text style={styles.pillText}>{formatINR(highlightValue)}</Text>
          </View>
        </>
      ) : null}
    </View>
  );
}
