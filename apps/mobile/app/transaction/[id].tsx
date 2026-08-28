import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import type { Transaction } from '@/api/generated';
import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { CategoryChip } from '@/components/CategoryChip';
import { CATEGORIES } from '@/constants/categories';
import { CLASSIFICATIONS } from '@/constants/classifications';
import { emojiForCategory, emojiForClassification } from '@/constants/emojis';
import { useApp } from '@/context/AppContext';

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { api, ready } = useApp();
  const [txn, setTxn] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [heroPlay, setHeroPlay] = useState(0);

  useEffect(() => {
    if (!ready || !api || !id) return;
    (async () => {
      try {
        const t = await api.getTransaction(id);
        setTxn(t);
      } finally {
        setLoading(false);
      }
    })();
  }, [ready, api, id]);

  const overrideCategory = async (category: string) => {
    if (!api || !txn) return;
    try {
      const updated = await api.patchTransaction(txn.id, {
        user_category_override: category,
        category,
      });
      setTxn(updated);
      Alert.alert('Saved', `Category set to ${category}`);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  const deleteTxn = () => {
    if (!api || !txn) return;
    Alert.alert('Delete', 'Remove this transaction?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteTransaction(txn.id);
            router.back();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
          }
        },
      },
    ]);
  };

  const setClassification = async (classification: string) => {
    if (!api || !txn) return;
    try {
      const updated = await api.patchTransaction(txn.id, {
        classification: classification as Transaction['classification'],
      });
      setTxn(updated);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#38bdf8" />
      </View>
    );
  }

  if (!txn) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Transaction not found</Text>
      </View>
    );
  }

  const label = txn.normalized_merchant || txn.merchant_hint || 'Unknown';

  return (
    <ScrollView style={styles.container}>
      <Pressable
        style={styles.hero}
        onPress={() => setHeroPlay((n) => n + 1)}
        accessibilityRole="button"
      >
        <AnimatedEmoji
          emoji={emojiForCategory(txn.category)}
          size={56}
          idle
          playId={heroPlay}
          bounceOnMount
        />
      </Pressable>
      <Text style={styles.amount}>₹{txn.amount.toFixed(2)}</Text>
      <Text style={styles.merchant}>{label}</Text>
      <Text style={styles.meta}>
        {new Date(txn.occurred_at).toLocaleString()} · {txn.classification || '—'} ·{' '}
        {txn.category || 'Uncategorized'}
      </Text>
      {txn.confidence != null && (
        <Text style={styles.meta}>AI confidence: {(txn.confidence * 100).toFixed(0)}%</Text>
      )}

      <Text style={styles.section}>Classification</Text>
      <View style={styles.chips}>
        {CLASSIFICATIONS.map((c) => (
          <CategoryChip
            key={c.id}
            label={c.label}
            emoji={emojiForClassification(c.id)}
            selected={txn.classification === c.id}
            onPress={() => setClassification(c.id)}
          />
        ))}
      </View>

      <Text style={styles.section}>Category override</Text>
      <View style={styles.chips}>
        {CATEGORIES.map((cat) => (
          <CategoryChip
            key={cat}
            label={cat}
            selected={txn.category === cat}
            onPress={() => overrideCategory(cat)}
          />
        ))}
      </View>

      {txn.sms_excerpt && (
        <>
          <Text style={styles.section}>SMS excerpt</Text>
          <Text style={styles.sms}>{txn.sms_excerpt}</Text>
        </>
      )}

      <Text style={styles.deleteBtn} onPress={deleteTxn}>
        Delete transaction
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
  amount: { color: '#f8fafc', fontSize: 32, fontWeight: '700', textAlign: 'center' },
  hero: { alignSelf: 'center', paddingVertical: 8 },
  merchant: { color: '#e2e8f0', fontSize: 20, marginTop: 8, textAlign: 'center' },
  meta: { color: '#94a3b8', marginTop: 8 },
  muted: { color: '#64748b' },
  section: { color: '#f8fafc', fontSize: 16, fontWeight: '600', marginTop: 24, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sms: { color: '#64748b', lineHeight: 20, fontSize: 13 },
  deleteBtn: { color: '#ff5252', marginTop: 32, fontSize: 16, textAlign: 'center' },
});
