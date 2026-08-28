import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import type { Reminder } from '@/api/generated';
import { AppButton } from '@/components/AppButton';
import { CategoryChip } from '@/components/CategoryChip';
import { useApp } from '@/context/AppContext';
import { DEFAULT_API_BASE_URL } from '@/constants/config';
import { CURRENCIES } from '@/constants/currencies';
import { DEFAULT_BANK_SENDERS } from '@/constants/categories';
import {
  getApiBaseUrl,
  getBankSenders,
  setApiBaseUrl,
  setBankSenders,
  setCurrency,
} from '@/storage/settings';
import { colors, radius, spacing } from '@/theme/theme';
import { formatDate, formatMoney } from '@/utils/format';

export default function SettingsScreen() {
  const { api, apiBaseUrl, currency, refreshSettings, formatMoney: money } =
    useApp();
  const [url, setUrl] = useState(apiBaseUrl);
  const [senders, setSenders] = useState(DEFAULT_BANK_SENDERS.join(', '));
  const [health, setHealth] = useState<string | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [remTitle, setRemTitle] = useState('');
  const [remAmount, setRemAmount] = useState('');
  const [remDue, setRemDue] = useState(new Date());
  const [showDue, setShowDue] = useState(false);
  const [currencyCode, setCurrencyCode] = useState(currency);

  const loadReminders = async () => {
    if (!api) return;
    try {
      const res = await api.listReminders();
      setReminders(res.items);
    } catch {
      setReminders([]);
    }
  };

  useEffect(() => {
    (async () => {
      setUrl(await getApiBaseUrl(DEFAULT_API_BASE_URL));
      const list = await getBankSenders(DEFAULT_BANK_SENDERS);
      setSenders(list.join(', '));
    })();
  }, []);

  useEffect(() => {
    setCurrencyCode(currency);
  }, [currency]);

  useEffect(() => {
    loadReminders();
  }, [api]);

  const save = async () => {
    await setApiBaseUrl(url.trim());
    const list = senders
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await setBankSenders(list);
    await setCurrency(currencyCode);
    await refreshSettings();
    Alert.alert('Saved', 'Settings updated.');
  };

  const testApi = async () => {
    if (!api) return;
    try {
      const h = await api.healthCheck();
      setHealth(h.status);
    } catch (e) {
      setHealth(e instanceof Error ? e.message : 'Failed');
    }
  };

  const addReminder = async () => {
    if (!api || !remTitle.trim()) return;
    try {
      await api.createReminder({
        title: remTitle.trim(),
        amount: remAmount ? parseFloat(remAmount) : undefined,
        due_at: remDue.toISOString(),
        enabled: true,
      });
      setRemTitle('');
      setRemAmount('');
      loadReminders();
      Alert.alert('ReminderBot', 'Reminder added.');
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  const removeReminder = async (id: string) => {
    if (!api) return;
    await api.deleteReminder(id);
    loadReminders();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.section}>Currency</Text>
        <Text style={styles.hint}>
          Amounts display in this currency. New entries use it by default.
        </Text>
        <View style={styles.chips}>
          {CURRENCIES.map((c) => (
            <CategoryChip
              key={c.code}
              label={c.code}
              selected={currencyCode === c.code}
              onPress={async () => {
                setCurrencyCode(c.code);
                await setCurrency(c.code);
                await refreshSettings();
              }}
            />
          ))}
        </View>
        <Text style={styles.preview}>
          Preview: {formatMoney(1234.5, currencyCode)}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>Connection</Text>
        <Text style={styles.label}>API base URL</Text>
        <Text style={styles.hint}>
          Emulator: http://10.0.2.2:8000 · Device: http://YOUR_PC_IP:8000
        </Text>
        <TextInput
          style={styles.input}
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          placeholderTextColor={colors.textSubtle}
        />
        <AppButton title="Test connection" variant="secondary" onPress={testApi} />
        {health && <Text style={styles.health}>Health: {health}</Text>}
      </View>

      <View style={styles.card}>
        <Text style={styles.section}>SMS sender IDs</Text>
        <Text style={styles.hint}>
          Comma-separated IDs from your bank messages (for example CHASE, HSBC,
          HDFCBK). Used only for Android SMS import.
        </Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={senders}
          onChangeText={setSenders}
          multiline
          placeholderTextColor={colors.textSubtle}
        />
      </View>

      <AppButton title="Save settings" onPress={save} style={{ marginBottom: 8 }} />

      <View style={styles.card}>
        <Text style={styles.section}>Reminders</Text>
        <TextInput
          style={styles.input}
          placeholder="Bill title"
          placeholderTextColor={colors.textSubtle}
          value={remTitle}
          onChangeText={setRemTitle}
        />
        <TextInput
          style={styles.input}
          placeholder="Amount (optional)"
          placeholderTextColor={colors.textSubtle}
          value={remAmount}
          onChangeText={setRemAmount}
          keyboardType="decimal-pad"
        />
        <AppButton
          title={`Due ${formatDate(remDue)}`}
          variant="secondary"
          onPress={() => setShowDue(true)}
          style={{ marginBottom: 8 }}
        />
        {showDue && (
          <DateTimePicker
            value={remDue}
            mode="date"
            onChange={(_, d) => {
              setShowDue(false);
              if (d) setRemDue(d);
            }}
          />
        )}
        <AppButton title="Add reminder" onPress={addReminder} />

        <FlatList
          data={reminders}
          keyExtractor={(r) => r.id}
          scrollEnabled={false}
          style={{ marginTop: 12 }}
          renderItem={({ item }) => (
            <View style={styles.reminderRow}>
              <View>
                <Text style={styles.remTitle}>{item.title}</Text>
                <Text style={styles.remMeta}>
                  {formatDate(item.due_at)}
                  {item.amount != null ? ` · ${money(item.amount)}` : ''}
                </Text>
              </View>
              <Text style={styles.delete} onPress={() => removeReminder(item.id)}>
                Delete
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.hint}>No reminders yet.</Text>
          }
        />
      </View>

      <Text style={styles.privacy}>
        Agents: ExpenseBrain, SpeakTrack, MoneyMind, SpendGuard, BudgetPredictor,
        ReminderBot, ReceiptVision, SyncMaster. Messages stay on-device until
        you sync.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  section: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: { color: colors.text, fontWeight: '600', marginBottom: 4 },
  hint: { color: colors.textMuted, fontSize: 13, marginBottom: 10, lineHeight: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  preview: { color: colors.primary, marginTop: 4, fontWeight: '600' },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: 12,
    color: colors.text,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  health: { color: colors.income, marginTop: 8 },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  remTitle: { color: colors.text, fontWeight: '600' },
  remMeta: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  delete: { color: colors.danger, fontWeight: '600' },
  privacy: {
    color: colors.textSubtle,
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
    fontSize: 13,
  },
});
