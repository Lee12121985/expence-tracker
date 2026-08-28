import { ReactNode, useMemo } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useTheme';
import { layout } from '@/theme/spacing';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  style?: ViewStyle;
  withTabBar?: boolean;
};

export function Screen({ children, scroll = true, padded = true, style, withTabBar = true }: Props) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPad =
    (withTabBar ? layout.tabBarHeight + Math.max(insets.bottom, 8) + 28 : Math.max(insets.bottom, 8)) +
    16;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        fill: { flex: 1, backgroundColor: colors.background },
        content: {
          paddingHorizontal: padded ? spacing.screen : 0,
          paddingBottom: bottomPad,
        },
      }),
    [bottomPad, colors.background, padded, spacing.screen]
  );

  if (scroll) {
    return (
      <View style={[styles.fill, style]}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    );
  }

  return <View style={[styles.fill, styles.content, style]}>{children}</View>;
}
