import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { CategoryIcon } from '@/components/CategoryIcon';
import { PickerSheet } from '@/components/PickerSheet';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SecondaryButton } from '@/components/SecondaryButton';
import { SegmentedControl } from '@/components/SegmentedControl';
import { CATEGORIES, getCategory, PAYMENT_METHODS } from '@/data/categories';
import { useTheme } from '@/hooks/useTheme';
import { useTransactions } from '@/hooks/useTransactions';
import { radius } from '@/theme/radius';
import { formatINR, parseAmountInput } from '@/utils/currency';
import { DEMO_NOW, isoDate, longDate } from '@/utils/dates';

export default function AddTransactionScreen() {
  const { colors, typography } = useTheme();
  const { addTransaction } = useTransactions();
  const router = useRouter();
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('2450');
  const [category, setCategory] = useState(type === 'income' ? 'income' : 'shopping');
  const [note, setNote] = useState('Nike shoes');
  const [date, setDate] = useState(DEMO_NOW);
  const [method, setMethod] = useState('hdfc');
  const [catOpen, setCatOpen] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const cat = getCategory(category);
  const methodLabel = PAYMENT_METHODS.find((m) => m.id === method)?.label ?? method;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        amountBox: {
          marginTop: 20,
          marginBottom: 20,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          minHeight: 88,
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 16,
        },
        amountRow: { flexDirection: 'row', alignItems: 'center' },
        rupee: { ...typography.numericLarge, color: colors.text, marginRight: 8, fontSize: 28 },
        amount: {
          ...typography.numericLarge,
          color: colors.text,
          minWidth: 120,
          textAlign: 'center',
        },
        field: {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.surfaceMuted,
          borderRadius: radius.md,
          minHeight: 52,
          paddingHorizontal: 14,
          marginBottom: 12,
        },
        fieldText: { ...typography.body, color: colors.text, flex: 1, marginLeft: 10, fontSize: 15 },
        label: { ...typography.caption, color: colors.textSecondary, marginBottom: 6, marginTop: 4 },
      }),
    [colors, typography]
  );

  const submit = async () => {
    const n = parseAmountInput(amount);
    if (!n) {
      Alert.alert('Amount required', 'Enter a valid amount.');
      return;
    }
    await addTransaction({
      merchant: note.trim() || cat.name,
      category: type === 'income' ? 'income' : category,
      amount: n,
      type,
      date: isoDate(date),
      paymentMethod: method,
      note: note.trim() || undefined,
    });
    Alert.alert('Added', 'Transaction saved.', [{ text: 'OK', onPress: () => router.replace('/transactions') }]);
  };

  const cats = CATEGORIES.filter((c) =>
    type === 'income' ? c.kind === 'income' : c.kind === 'expense'
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title="Add Transaction" onBack={() => router.replace('/')} />
      <Screen>
        <SegmentedControl
          options={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
          value={type}
          onChange={(v) => {
            setType(v);
            setCategory(v === 'income' ? 'income' : 'shopping');
          }}
        />

        <Pressable style={styles.amountBox} onPress={() => {}}>
          <View style={styles.amountRow}>
            <Text style={styles.rupee}>₹</Text>
            <TextInput
              value={formatINR(parseAmountInput(amount) || 0, false)}
              onChangeText={(t) => setAmount(t.replace(/,/g, ''))}
              keyboardType="decimal-pad"
              style={styles.amount}
              accessibilityLabel="Amount"
            />
          </View>
        </Pressable>

        <Pressable style={styles.field} onPress={() => setCatOpen(true)} accessibilityRole="button" accessibilityLabel={`Category ${cat.name}`}>
          <CategoryIcon category={category} size={32} />
          <Text style={styles.fieldText}>{cat.name}</Text>
          <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
        </Pressable>

        <View style={styles.field}>
          <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Add a note"
            placeholderTextColor={colors.textTertiary}
            style={styles.fieldText}
            accessibilityLabel="Note"
          />
        </View>

        <Pressable
          style={styles.field}
          onPress={() => setShowPicker(true)}
          accessibilityRole="button"
          accessibilityLabel={`Date ${longDate(isoDate(date))}`}
        >
          <Text style={styles.fieldText}>{longDate(isoDate(date))}</Text>
          <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        </Pressable>

        {showPicker && Platform.OS !== 'web' ? (
          <DateTimePicker
            value={date}
            mode="date"
            onChange={(_, d) => {
              setShowPicker(false);
              if (d) setDate(d);
            }}
          />
        ) : null}
        {showPicker && Platform.OS === 'web' ? (
          <TextInput
            value={isoDate(date)}
            onChangeText={(v) => {
              const d = new Date(v);
              if (!Number.isNaN(d.getTime())) setDate(d);
              setShowPicker(false);
            }}
            style={[styles.field, { color: colors.text }]}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textTertiary}
          />
        ) : null}

        <Text style={styles.label}>Payment Method</Text>
        <Pressable style={styles.field} onPress={() => setMethodOpen(true)} accessibilityRole="button" accessibilityLabel={methodLabel}>
          <Ionicons name="card-outline" size={18} color={colors.textSecondary} />
          <Text style={styles.fieldText}>{methodLabel}</Text>
          <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
        </Pressable>

        <View style={{ height: 16 }} />
        <PrimaryButton label="Add Transaction" onPress={submit} />
        <SecondaryButton
          label="Save as Template"
          onPress={() => Alert.alert('Saved', 'Template stored on this device.')}
        />
      </Screen>

      <PickerSheet
        visible={catOpen}
        title="Category"
        options={cats.map((c) => ({ id: c.id, label: c.name }))}
        onSelect={setCategory}
        onClose={() => setCatOpen(false)}
      />
      <PickerSheet
        visible={methodOpen}
        title="Payment Method"
        options={PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.label }))}
        onSelect={setMethod}
        onClose={() => setMethodOpen(false)}
      />
    </View>
  );
}
