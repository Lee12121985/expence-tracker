import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { BrandMark } from '@/components/CategoryIcon';
import { Screen } from '@/components/Screen';
import { useTheme } from '@/hooks/useTheme';
import { useTransactions } from '@/hooks/useTransactions';
import { radius } from '@/theme/radius';
import type { ThemePreference } from '@/theme/theme';

type Row = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
  value?: string;
  toggle?: boolean;
};

export default function SettingsScreen() {
  const { colors, typography, shadows, preference, setPreference, mode } = useTheme();
  const { resetDemo } = useTransactions();
  const router = useRouter();
  const isDark = mode === 'dark';

  const styles = useMemo(
    () =>
      StyleSheet.create({
        profile: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 20,
          ...shadows.card,
        },
        name: { ...typography.h3, color: colors.text },
        email: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
        group: {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: 16,
          overflow: 'hidden',
          ...shadows.card,
        },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 52,
          paddingHorizontal: 14,
          gap: 12,
        },
        rowLabel: { ...typography.body, color: colors.text, flex: 1, fontSize: 15 },
        rowValue: { ...typography.caption, color: colors.textSecondary },
        divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 50 },
        themeRow: { flexDirection: 'row', gap: 8, padding: 12 },
        themeChip: {
          flex: 1,
          height: 36,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceMuted,
        },
        about: { ...typography.caption, color: colors.textTertiary, textAlign: 'center', marginTop: 8 },
      }),
    [colors, shadows.card, typography]
  );

  const groups: { title?: string; rows: Row[] }[] = [
    {
      rows: [
        { icon: 'shield-checkmark-outline', label: 'Account & Security', onPress: () => Alert.alert('Account & Security', 'Local demo profile. No cloud account.') },
        { icon: 'card-outline', label: 'Payment Methods', value: 'HDFC •••• 4567', onPress: () => Alert.alert('Payment Methods', 'HDFC Bank •••• 4567\nSBI •••• 8821\nUPI • PhonePe') },
        { icon: 'pricetag-outline', label: 'Categories', onPress: () => router.push('/analytics') },
      ],
    },
    {
      rows: [
        { icon: 'notifications-outline', label: 'Notifications', onPress: () => Alert.alert('Notifications', 'Push alerts are off in this demo.') },
        { icon: 'cash-outline', label: 'Currency', value: 'INR (₹)' },
        { icon: 'moon-outline', label: 'Theme' },
      ],
    },
    {
      rows: [
        { icon: 'pie-chart-outline', label: 'Budget', onPress: () => router.push('/budget') },
        { icon: 'sparkles-outline', label: 'Insights', onPress: () => router.push('/insights') },
        { icon: 'download-outline', label: 'SMS Import', onPress: () => router.push('/import') },
        { icon: 'alert-circle-outline', label: 'Review queue', onPress: () => router.push('/review') },
      ],
    },
    {
      rows: [
        { icon: 'lock-closed-outline', label: 'Data & Privacy', onPress: () => Alert.alert('Data & Privacy', 'Transactions stay on-device in AsyncStorage. SMS never leaves the phone until you sync.') },
        { icon: 'help-circle-outline', label: 'Help & Support', onPress: () => Alert.alert('Help', 'Astravyn demo UI. No live support channel.') },
        { icon: 'information-circle-outline', label: 'About App', value: 'v1.0.0', onPress: () => Alert.alert('Astravyn', 'Finance tracker UI. Expo SDK 57.') },
        { icon: 'refresh-outline', label: 'Reset demo data', onPress: () => resetDemo() },
      ],
    },
  ];

  const prefs: { id: ThemePreference; label: string }[] = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'system', label: 'System' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Settings" onBack={() => router.replace('/')} />
      <Screen>
        <Pressable style={styles.profile} accessibilityRole="button" accessibilityLabel="Profile Arjun Mehta">
          <BrandMark size={48} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.name}>Arjun Mehta</Text>
            <Text style={styles.email}>arjun@astravyn.app</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
        </Pressable>

        {groups.map((g, gi) => (
          <View key={gi} style={styles.group}>
            {g.rows.map((row, ri) => (
              <View key={row.label}>
                {ri > 0 ? <View style={styles.divider} /> : null}
                {row.label === 'Theme' ? (
                  <View>
                    <View style={styles.row}>
                      <Ionicons name={row.icon} size={20} color={colors.primary} />
                      <Text style={styles.rowLabel}>Theme</Text>
                      <Switch
                        value={isDark}
                        onValueChange={(v) => setPreference(v ? 'dark' : 'light')}
                        trackColor={{ true: colors.primary, false: colors.border }}
                        accessibilityLabel="Dark mode"
                      />
                    </View>
                    <View style={styles.themeRow}>
                      {prefs.map((p) => {
                        const active = preference === p.id;
                        return (
                          <Pressable
                            key={p.id}
                            onPress={() => setPreference(p.id)}
                            style={[
                              styles.themeChip,
                              active && { backgroundColor: colors.primary },
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            accessibilityLabel={`${p.label} theme`}
                          >
                            <Text
                              style={{
                                ...typography.caption,
                                fontWeight: '600',
                                color: active ? colors.onPrimary : colors.text,
                              }}
                            >
                              {p.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPress={row.onPress}
                    style={styles.row}
                    accessibilityRole="button"
                    accessibilityLabel={row.label}
                  >
                    <Ionicons name={row.icon} size={20} color={colors.primary} />
                    <Text style={styles.rowLabel}>{row.label}</Text>
                    {row.value ? <Text style={styles.rowValue}>{row.value}</Text> : null}
                    <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        ))}
        <Text style={styles.about}>Astravyn Finance · Made for India · INR</Text>
      </Screen>
    </View>
  );
}
