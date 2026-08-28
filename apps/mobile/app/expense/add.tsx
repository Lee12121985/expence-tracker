import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SegmentedButtons } from 'react-native-paper';

import type { Classification } from '@/api/generated';
import { parseExpenseText } from '@/agents/speakTrack';
import { AppButton } from '@/components/AppButton';
import { CategoryChip } from '@/components/CategoryChip';
import { CATEGORIES } from '@/constants/categories';
import { useApp } from '@/context/AppContext';
import { colors, radius, spacing } from '@/theme/theme';
import { currencySymbol, formatDate } from '@/utils/format';

export default function AddExpenseScreen() {
  const { api, currency } = useApp();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Other');
  const [note, setNote] = useState('');
  const [mode, setMode] = useState<'expense' | 'income'>('expense');
  const [date, setDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [saving, setSaving] = useState(false);
  const symbol = currencySymbol(currency);

  const applySpeakTrack = async () => {
    if (!api || !voiceText.trim()) return;
    const parsed = await parseExpenseText(api, voiceText.trim());
    if (!parsed) {
      Alert.alert(
        'SpeakTrack',
        'Could not parse that. Try: "Spent 25 on coffee" or "Paid 40 for groceries"'
      );
      return;
    }
    setTitle(parsed.title);
    setAmount(String(parsed.amount || ''));
    setCategory(parsed.category || 'Other');
    setMode(parsed.transaction_type === 'credit' ? 'income' : 'expense');
    if (parsed.occurred_at) setDate(new Date(parsed.occurred_at));
    Alert.alert('SpeakTrack', 'Fields filled from your text.');
  };

  const save = async () => {
    if (!api) {
      Alert.alert('Offline', 'Connect to the backend in Settings first.');
      return;
    }
    const amt = parseFloat(amount);
    if (!title.trim() || Number.isNaN(amt) || amt <= 0) {
      Alert.alert('Check details', 'Enter a title and a valid amount.');
      return;
    }
    setSaving(true);
    try {
      const classification: Classification =
        mode === 'income' ? 'salary' : 'expense';
      await api.createManualTransaction({
        title: title.trim(),
        amount: amt,
        category,
        classification,
        note: note.trim() || undefined,
        occurred_at: date.toISOString(),
        currency,
      });
      Alert.alert('Saved', 'Transaction added.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>NEW ENTRY</Text>
      <Text style={styles.heading}>Add transaction</Text>

      <View style={styles.card}>
        <Text style={styles.label}>SpeakTrack</Text>
        <TextInput
          style={styles.input}
          placeholder='e.g. "Spent 25 on coffee"'
          placeholderTextColor={colors.textSubtle}
          value={voiceText}
          onChangeText={setVoiceText}
        />
        <AppButton
          title="Parse with SpeakTrack"
          variant="secondary"
          onPress={applySpeakTrack}
        />
      </View>

      <Text style={styles.label}>Type</Text>
      <SegmentedButtons
        value={mode}
        onValueChange={(v) => setMode(v as 'expense' | 'income')}
        buttons={[
          { value: 'expense', label: 'Expense' },
          { value: 'income', label: 'Income' },
        ]}
        style={{ marginBottom: 12 }}
      />

      <Text style={styles.label}>Title</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Coffee, rent, salary…"
        placeholderTextColor={colors.textSubtle}
      />

      <Text style={styles.label}>Amount ({symbol} {currency})</Text>
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0.00"
        placeholderTextColor={colors.textSubtle}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => (
          <CategoryChip
            key={c}
            label={c}
            selected={category === c}
            onPress={() => setCategory(c)}
          />
        ))}
      </View>

      <Text style={styles.label}>Note</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={note}
        onChangeText={setNote}
        multiline
        placeholder="Optional"
        placeholderTextColor={colors.textSubtle}
      />

      <Text style={styles.label}>Date</Text>
      <AppButton
        title={formatDate(date)}
        variant="ghost"
        onPress={() => setShowDate(true)}
      />
      {showDate && (
        <DateTimePicker
          value={date}
          mode="date"
          onChange={(_, d) => {
            setShowDate(false);
            if (d) setDate(d);
          }}
        />
      )}

      <AppButton
        title="Save"
        onPress={save}
        loading={saving}
        disabled={saving}
        style={{ marginTop: 16 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 40 },
  kicker: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heading: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { color: colors.textMuted, marginBottom: 6, marginTop: 8, fontWeight: '600' },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: 12,
    color: colors.text,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
});
