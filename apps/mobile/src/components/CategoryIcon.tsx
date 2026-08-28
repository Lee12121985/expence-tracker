import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { getCategory } from '@/data/categories';
import { getEmojiSource, hexAlpha } from '@/data/emojis';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  category: string;
  size?: number;
  merchant?: string;
};

export function CategoryIcon({ category, size = 44, merchant }: Props) {
  const { mode } = useTheme();
  const cat = getCategory(category);
  const source = getEmojiSource(cat.id, merchant);
  const well = hexAlpha(cat.color, mode === 'dark' ? '3D' : '2E');
  const glyph = Math.round(size * 0.72);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: well,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: hexAlpha(cat.color, mode === 'dark' ? '66' : '4D'),
        },
      }),
    [cat.color, mode, size, well]
  );

  return (
    <View style={styles.wrap} accessibilityLabel={`${merchant || cat.name} icon`}>
      <Image source={source} style={{ width: glyph, height: glyph }} resizeMode="contain" />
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
        borderRadius: size / 2,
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
