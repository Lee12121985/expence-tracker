import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import type { Reminder } from '@/api/generated';
import { useApp } from '@/context/AppContext';
import { DEFAULT_API_BASE_URL } from '@/constants/config';
import { DEFAULT_BANK_SENDERS } from '@/constants/categories';
import {
  getApiBaseUrl,
  getBankSenders,
  setApiBaseUrl,
  setBankSenders,
} from '@/storage/settings';
import { colors } from '@/theme/theme';

export default function SettingsScreen() {
  const { api, apiBaseUrl, refreshSettings } = useApp();
  const [url, setUrl] = useState(apiBaseUrl);
  const [senders, setSenders] = useState(DEFAULT_BANK_SENDERS.join(', '));
  const [health, setHealth] = useState<string | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [remTitle, setRemTitle] = useState('');
  const [remAmount, setRemAmount] = useState('');
  const [remDue, setRemDue] = useState(new Date());
  const [showDue, setShowDue] = useState(false);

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
    loadReminders();
  }, [api]);

  const save = async () => {
    await setApiBaseUrl(url.trim());
    const list = senders
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await setBankSenders(list);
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
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <Text style={styles.label}>API base URL</Text>
      <Text style={styles.hint}>
        Emulator: http://10.0.2.2:8000 · Device: http://YOUR_PC_IP:8000
      </Text>
      <TextInput
        style={styles.input}
        value={url}
        onChangeText={setUrl}
        autoCapitalize="none"
        placeholderTextColor={colors.textMuted}
      />
      <Button title="Test connection" onPress={testApi} />
      {health && <Text style={styles.health}>Health: {health}</Text>}

      <Text style={[styles.label, { marginTop: 24 }]}>Bank SMS senders</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={senders}
        onChangeText={setSenders}
        multiline
        placeholderTextColor={colors.textMuted}
      />
      <View style={styles.saveBtn}>
        <Button title="Save" onPress={save} color={colors.primary} />
      </View>

      <Text style={[styles.title, { marginTop: 32 }]}>ReminderBot</Text>
      <TextInput
        style={styles.input}
        placeholder="Bill title"
        placeholderTextColor={colors.textMuted}
        value={remTitle}
        onChangeText={setRemTitle}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount (optional)"
        placeholderTextColor={colors.textMuted}
        value={remAmount}
        onChangeText={setRemAmount}
        keyboardType="decimal-pad"
      />
      <Button title={`Due: ${remDue.toLocaleDateString()}`} onPress={() => setShowDue(true)} />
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
      <Button title="Add reminder" onPress={addReminder} color={colors.primary} />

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
                {new Date(item.due_at).toLocaleDateString()}
                {item.amount != null ? ` · ₹${item.amount}` : ''}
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

      <Text style={styles.privacy}>
        Intelligent agents: ExpenseBrain, SpeakTrack, MoneyMind, SpendGuard, BudgetPredictor,
        ReminderBot, ReceiptVision (stub), SyncMaster. SMS stays on-device until you sync.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  title: { color: colors.text, fontSize: 22, fontWeight: '700', marginBottom: 16 },
  label: { color: '#e2e8f0', fontWeight: '600', marginBottom: 4 },
  hint: { color: colors.textMuted, fontSize: 12, marginBottom: 8 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 12,
    color: colors.text,
    marginBottom: 8,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  health: { color: colors.income, marginTop: 8 },
  saveBtn: { marginTop: 16 },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  remTitle: { color: colors.text, fontWeight: '600' },
  remMeta: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  delete: { color: colors.danger },
  privacy: { color: colors.textMuted, marginTop: 32, marginBottom: 40, lineHeight: 20, fontSize: 13 },
});
