import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark, IconButton } from '@/components/CategoryIcon';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  variant?: 'dashboard' | 'inner';
  title?: string;
  onBack?: () => void;
  right?: ReactNode;
  onBell?: () => void;
};

export function AppHeader({ variant = 'inner', title, onBack, right, onBell }: Props) {
  const { colors, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          paddingTop: Math.max(insets.top, 12),
          paddingHorizontal: spacing.screen,
          paddingBottom: 12,
          backgroundColor: colors.background,
        },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 44,
        },
        brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
        wordmark: {
          ...typography.label,
          color: colors.text,
          fontSize: 13,
          letterSpacing: 1.4,
          fontWeight: '700',
          textTransform: 'uppercase',
        },
        title: {
          ...typography.h2,
          color: colors.text,
          flex: 1,
          textAlign: 'center',
        },
        side: { width: 80, flexDirection: 'row', alignItems: 'center' },
        sideRight: { width: 80, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
        avatar: {
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: colors.primaryMuted,
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 4,
        },
        avatarText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
      }),
    [colors, insets.top, spacing.screen, typography]
  );

  if (variant === 'dashboard') {
    return (
      <View style={styles.wrap}>
        <View style={styles.row}>
          <View style={styles.brand}>
            <BrandMark />
            <Text style={styles.wordmark}>Astravyn</Text>
          </View>
          <IconButton name="notifications-outline" label="Notifications" onPress={onBell} />
          <Pressable
            style={styles.avatar}
            accessibilityRole="button"
            accessibilityLabel="Profile, Arjun Mehta"
          >
            <Text style={styles.avatarText}>AM</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.side}>
          {onBack ? (
            <IconButton name="chevron-back" label="Back" onPress={onBack} />
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.sideRight}>{right}</View>
      </View>
    </View>
  );
}
