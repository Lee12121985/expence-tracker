import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/useTheme';
import { layout } from '@/theme/spacing';

const TABS: {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
}[] = [
  { name: 'index', label: 'Dashboard', icon: 'home-outline', iconActive: 'home' },
  { name: 'transactions', label: 'Transactions', icon: 'list-outline', iconActive: 'list' },
  { name: 'analytics', label: 'Analytics', icon: 'bar-chart-outline', iconActive: 'bar-chart' },
  { name: 'settings', label: 'Settings', icon: 'settings-outline', iconActive: 'settings' },
];

type TabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigation: { navigate: (name: string) => void };
};

export function BottomNavigation({ state, navigation }: TabBarProps) {
  const { colors, typography, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);
  const activeRoute = state.routes[state.index]?.name;
  const left = TABS.slice(0, 2);
  const right = TABS.slice(2);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        wrap: {
          backgroundColor: colors.tabBar,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          paddingBottom: bottom,
        },
        row: {
          height: layout.tabBarHeight,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          paddingHorizontal: 8,
        },
        side: { flex: 1, flexDirection: 'row' },
        item: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          height: layout.tabBarHeight,
          gap: 4,
        },
        label: {
          ...typography.label,
          fontSize: 10,
        },
        fabSlot: {
          width: layout.fabSize + 16,
          alignItems: 'center',
          justifyContent: 'flex-start',
        },
        fab: {
          width: layout.fabSize,
          height: layout.fabSize,
          borderRadius: layout.fabSize / 2,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: -18,
          ...shadows.fab,
        },
      }),
    [bottom, colors, shadows.fab, typography.label]
  );

  const renderItem = (tab: (typeof TABS)[number]) => {
    const focused = activeRoute === tab.name;
    const color = focused ? colors.primary : colors.textSecondary;
    return (
      <Pressable
        key={tab.name}
        onPress={() => navigation.navigate(tab.name)}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={tab.label}
        style={({ pressed }) => [styles.item, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Ionicons name={focused ? tab.iconActive : tab.icon} size={22} color={color} />
        <Text style={[styles.label, { color }]}>{tab.label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.side}>{left.map(renderItem)}</View>
        <View style={styles.fabSlot}>
          <Pressable
            onPress={() => navigation.navigate('add-transaction')}
            accessibilityRole="button"
            accessibilityLabel="Add transaction"
            style={({ pressed }) => [
              styles.fab,
              {
                backgroundColor: pressed ? colors.primaryPressed : colors.primary,
                transform: [{ scale: pressed ? 0.96 : 1 }],
              },
            ]}
          >
            <Ionicons name="add" size={30} color={colors.fabIcon} />
          </Pressable>
        </View>
        <View style={styles.side}>{right.map(renderItem)}</View>
      </View>
    </View>
  );
}
