import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button, SegmentedButtons } from 'react-native-paper';

import type { Classification } from '@/api/generated';
import { parseExpenseText } from '@/agents/speakTrack';
import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { CategoryChip } from '@/components/CategoryChip';
import { EmojiBurst } from '@/components/EmojiBurst';
import { CATEGORIES } from '@/constants/categories';
import { emojiForCategory } from '@/constants/emojis';
import { useApp } from '@/context/AppContext';
import { colors } from '@/theme/theme';

export default function AddExpenseScreen() {
  const { api } = useApp();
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
  const [heroPlay, setHeroPlay] = useState(0);
  const [burst, setBurst] = useState(false);

  const applySpeakTrack = async () => {
    if (!api || !voiceText.trim()) return;
    const parsed = await parseExpenseText(api, voiceText.trim());
    if (!parsed) {
      Alert.alert('SpeakTrack', 'Could not parse that text. Try: "Spent 250 for petrol"');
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
      Alert.alert('Validation', 'Enter a title and valid amount.');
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
      });
      setBurst(true);
      setTimeout(() => {
        Alert.alert('Saved', 'Transaction added.', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      }, 450);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const heroEmoji = mode === 'income' ? '🥳' : emojiForCategory(category);

  return (
    <View style={styles.wrap}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable
        style={styles.hero}
        onPress={() => setHeroPlay((n) => n + 1)}
        accessibilityRole="button"
        accessibilityLabel="Play category emoji animation"
      >
        <AnimatedEmoji
          emoji={heroEmoji}
          size={64}
          idle
          playId={heroPlay}
          bounceOnMount
        />
      </Pressable>
      <Text style={styles.hint}>Tap the emoji · it wiggles</Text>
      <Text style={styles.heading}>Add transaction</Text>

      <Text style={styles.label}>SpeakTrack (type expense)</Text>
      <TextInput
        style={styles.input}
        placeholder='e.g. "Spent 250 for petrol"'
        placeholderTextColor={colors.textMuted}
        value={voiceText}
        onChangeText={setVoiceText}
      />
      <Button mode="outlined" onPress={applySpeakTrack} textColor={colors.primary}>
        Parse with SpeakTrack
      </Button>

      <Text style={[styles.label, { marginTop: 20 }]}>Type</Text>
      <SegmentedButtons
        value={mode}
        onValueChange={(v) => {
          setMode(v as 'expense' | 'income');
          setHeroPlay((n) => n + 1);
        }}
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
        placeholderTextColor={colors.textMuted}
      />

      <Text style={styles.label}>Amount (₹)</Text>
      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholderTextColor={colors.textMuted}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((c) => (
          <CategoryChip
            key={c}
            label={c}
            selected={category === c}
            onPress={() => {
              setCategory(c);
              setHeroPlay((n) => n + 1);
            }}
          />
        ))}
      </View>

      <Text style={styles.label}>Note</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={note}
        onChangeText={setNote}
        multiline
        placeholderTextColor={colors.textMuted}
      />

      <Text style={styles.label}>Date</Text>
      <Button mode="text" onPress={() => setShowDate(true)} textColor={colors.accent}>
        {date.toLocaleDateString()}
      </Button>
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

      <Button
        mode="contained"
        onPress={save}
        loading={saving}
        disabled={saving}
        buttonColor={colors.primary}
        textColor="#000"
        style={{ marginTop: 24 }}
      >
        Save
      </Button>
      </ScrollView>
      <EmojiBurst emoji={heroEmoji} active={burst} onComplete={() => setBurst(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  hero: { alignSelf: 'center', marginTop: 8, padding: 8 },
  hint: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 12,
    marginBottom: 8,
    marginTop: 4,
  },
  heading: { color: colors.text, fontSize: 22, fontWeight: '700', marginBottom: 16 },
  label: { color: colors.textMuted, marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 12,
    color: colors.text,
    marginBottom: 8,
  },
  multiline: { minHeight: 72, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
});
