import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';

type Props = {
  label: string;
  onPress?: () => void;
};

export function TimeFilter({ label, onPress }: Props) {
  const { colors, typography } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        pill: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          backgroundColor: colors.surfaceMuted,
          paddingHorizontal: 12,
          height: 32,
          borderRadius: radius.pill,
          alignSelf: 'flex-start',
        },
        label: { ...typography.caption, color: colors.text, fontWeight: '600' },
      }),
    [colors, typography.caption]
  );

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.pill}>
      <Text style={styles.label}>{label}</Text>
      <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
    </Pressable>
  );
}
