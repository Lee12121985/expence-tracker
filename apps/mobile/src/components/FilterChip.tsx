import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';

type Props = {
  label: string;
  active?: boolean;
  onPress?: () => void;
};

export function FilterChip({ label, active, onPress }: Props) {
  const { colors, typography } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        chip: {
          height: 34,
          paddingHorizontal: 14,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 8,
          minWidth: 64,
          borderWidth: 1,
        },
        label: { ...typography.bodyMedium, fontWeight: '600', fontSize: 13 },
      }),
    [typography.bodyMedium]
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      accessibilityLabel={label}
      style={[
        styles.chip,
        active
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.label, { color: active ? colors.onPrimary : colors.text }]}>{label}</Text>
    </Pressable>
  );
}
