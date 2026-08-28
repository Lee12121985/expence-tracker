import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCategory } from '@/data/categories';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  category: string;
  size?: number;
  merchant?: string;
};

const MERCHANT_ICONS: Record<string, { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }> = {
  Netflix: { icon: 'play', color: '#FFFFFF', bg: '#E50914' },
  Amazon: { icon: 'bag-handle', color: '#0F172A', bg: '#FF9900' },
  Zomato: { icon: 'restaurant', color: '#FFFFFF', bg: '#E23744' },
  Swiggy: { icon: 'fast-food', color: '#0F172A', bg: '#FC8019' },
  'Uber Ride': { icon: 'car', color: '#FFFFFF', bg: '#1F2937' },
  Uber: { icon: 'car', color: '#FFFFFF', bg: '#1F2937' },
  'Electricity Bill': { icon: 'bulb', color: '#0F172A', bg: '#FFAC5A' },
  Salary: { icon: 'briefcase', color: '#FFFFFF', bg: '#10B981' },
};

export function CategoryIcon({ category, size = 44, merchant }: Props) {
  const cat = getCategory(category);
  const brand = merchant ? MERCHANT_ICONS[merchant] : undefined;
  const bg = brand?.bg ?? cat.color;
  const icon = brand?.icon ?? cat.icon;
  const iconColor = brand?.color ?? '#FFFFFF';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
        },
        fallback: {
          backgroundColor: cat.color + '33',
        },
      }),
    [bg, cat.color, size]
  );

  return (
    <View
      style={[styles.wrap, !brand && { backgroundColor: cat.color }]}
      accessibilityLabel={`${merchant || cat.name} icon`}
    >
      <Ionicons name={icon} size={size * 0.46} color={iconColor} />
    </View>
  );
}

export function IconButton({
  name,
  onPress,
  label,
  color,
  size = 22,
}: {
  name: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  label: string;
  color?: string;
  size?: number;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: 40,
          height: 40,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 20,
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <Ionicons name={name} size={size} color={color ?? colors.text} />
    </Pressable>
  );
}

export function BrandMark({ size = 28 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityLabel="Astravyn"
    >
      <Text
        style={{
          color: colors.onPrimary,
          fontWeight: '700',
          fontSize: size * 0.52,
          letterSpacing: -0.4,
        }}
      >
        A
      </Text>
    </View>
  );
}
