import { useState } from 'react';
import {
  ActivityIndicator,
  Button,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { useApp } from '@/context/AppContext';
import { useDateRange } from '@/hooks/useDateRange';
import {
  importSmsRange,
  type ImportProgress,
} from '@/services/importService';

export default function ImportScreen() {
  const { api, bankSenders, ready } = useApp();
  const router = useRouter();
  const { from, to, setFrom, setTo } = useDateRange();
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const [running, setRunning] = useState(false);

  const runImport = async () => {
    if (!ready) return;
    setRunning(true);
    const result = await importSmsRange(from, to, bankSenders, api, setProgress);
    setProgress(result);
    setRunning(false);
  };

  if (Platform.OS !== 'android') {
    return (
      <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
        <AppHeader title="Import" onBack={() => router.back()} />
        <View style={styles.container}>
          <Text style={styles.warn}>
            SMS import is Android-only. Use a physical device or emulator with bank SMS.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      <AppHeader title="Import" onBack={() => router.back()} />
      <View style={styles.container}>
      <Text style={styles.title}>Import bank SMS</Text>
      <Text style={styles.desc}>
        Reads transaction SMS between selected dates, parses amounts and merchants,
        then syncs to the server for AI categorization.
      </Text>

      <Text style={styles.label}>From</Text>
      <Button title={from.toDateString()} onPress={() => setShowFrom(true)} />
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
      <Button title={to.toDateString()} onPress={() => setShowTo(true)} />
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

      <View style={styles.btnWrap}>
        {running ? (
          <ActivityIndicator color="#38bdf8" />
        ) : (
          <Button title="Import & Sync" onPress={runImport} color="#38bdf8" />
        )}
      </View>

      {progress && (
        <View style={styles.progress}>
          <Text style={styles.progressText}>Phase: {progress.phase}</Text>
          <Text style={styles.progressText}>SMS found: {progress.totalSms}</Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  title: { color: '#f8fafc', fontSize: 22, fontWeight: '700' },
  desc: { color: '#94a3b8', marginTop: 8, lineHeight: 20, marginBottom: 24 },
  label: { color: '#94a3b8', marginBottom: 8 },
  btnWrap: { marginTop: 24 },
  progress: { marginTop: 24, padding: 16, backgroundColor: '#1e293b', borderRadius: 8 },
  progressText: { color: '#e2e8f0', marginBottom: 4 },
  error: { color: '#f87171', marginTop: 4 },
  warn: { color: '#fbbf24', lineHeight: 22 },
});
