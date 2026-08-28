import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { AppButton } from '@/components/AppButton';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import {
  importSmsRange,
  type ImportProgress,
} from '@/services/importService';
import { colors, radius, spacing } from '@/theme/theme';
import { formatDate } from '@/utils/format';

export default function ImportScreen() {
  const { api, bankSenders, ready, currency } = useApp();
  const { from, to, setFrom, setTo } = useDateRange();
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [running, setRunning] = useState(false);

  const runImport = async () => {
    if (!ready) return;
    setRunning(true);
    const result = await importSmsRange(
      from,
      to,
      bankSenders,
      api,
      setProgress,
      currency
    );
    setProgress(result);
    setRunning(false);
  };

  if (Platform.OS !== 'android') {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>SMS import</Text>
          <Text style={styles.warn}>
            Bank message import is available on Android. Use a physical device
            or emulator that can receive SMS from your bank.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>BANK MESSAGES</Text>
      <Text style={styles.title}>Import SMS</Text>
      <Text style={styles.desc}>
        Reads bank messages in the date range, extracts amounts and merchants,
        then syncs them for categorization. Works with senders listed in
        Settings.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>From</Text>
        <AppButton
          title={formatDate(from)}
          variant="secondary"
          onPress={() => setShowFrom(true)}
        />
        {showFrom && (
          <DateTimePicker
            value={from}
            mode="date"
            onChange={(_, d) => {
              setShowFrom(false);
              if (d) setFrom(d);
            }}
          />
        )}

        <Text style={[styles.label, { marginTop: 16 }]}>To</Text>
        <AppButton
          title={formatDate(to)}
          variant="secondary"
          onPress={() => setShowTo(true)}
        />
        {showTo && (
          <DateTimePicker
            value={to}
            mode="date"
            onChange={(_, d) => {
              setShowTo(false);
              if (d) setTo(d);
            }}
          />
        )}

        <AppButton
          title="Import & sync"
          onPress={runImport}
          loading={running}
          style={{ marginTop: 20 }}
        />
      </View>

      {progress && (
        <View style={styles.progress}>
          <Text style={styles.progressTitle}>Last import</Text>
          <Text style={styles.progressText}>Phase: {progress.phase}</Text>
          <Text style={styles.progressText}>Messages found: {progress.totalSms}</Text>
          <Text style={styles.progressText}>Parsed: {progress.parsed}</Text>
          <Text style={styles.progressText}>Synced: {progress.synced}</Text>
          {progress.errors.map((e, i) => (
            <Text key={i} style={styles.error}>
              {e}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  kicker: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 4,
  },
  desc: {
    color: colors.textMuted,
    marginTop: 8,
    lineHeight: 21,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.textSubtle,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  progress: {
    marginTop: 20,
    padding: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  progressTitle: {
    color: colors.text,
    fontWeight: '700',
    marginBottom: 8,
  },
  progressText: { color: colors.textMuted, marginBottom: 4 },
  error: { color: colors.danger, marginTop: 4 },
  warn: { color: '#FBBF24', lineHeight: 22, marginTop: 8 },
});
