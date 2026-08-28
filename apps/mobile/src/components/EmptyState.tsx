import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

type Props = {
  title: string;
  body: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

export function EmptyState({ title, body, icon = 'receipt-outline' }: Props) {
  const { colors, typography } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
        title: { ...typography.h3, color: colors.text, marginTop: 12 },
        body: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
      }),
    [colors, typography]
  );
  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={36} color={colors.textTertiary} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}
