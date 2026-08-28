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
          height: 36,
          paddingHorizontal: 16,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 8,
          minWidth: 64,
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
        { backgroundColor: active ? colors.primary : colors.surfaceMuted },
      ]}
    >
      <Text style={[styles.label, { color: active ? colors.onPrimary : colors.text }]}>{label}</Text>
    </Pressable>
  );
}
