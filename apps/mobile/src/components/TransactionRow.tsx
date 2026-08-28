import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Transaction } from '@/api/generated';
import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { emojiForCategory } from '@/constants/emojis';
import { colors } from '@/theme/theme';

interface Props {
  item: Transaction;
  onPress?: () => void;
  onLongPress?: () => void;
  anomaly?: boolean;
}

export function TransactionRow({ item, onPress, onLongPress, anomaly }: Props) {
  const label =
    item.normalized_merchant || item.merchant_hint || item.sender || 'Unknown';
  const date = new Date(item.occurred_at).toLocaleDateString();
  const sign = item.transaction_type === 'credit' ? '+' : '-';
  const emoji = emojiForCategory(item.category);
  const [playId, setPlayId] = useState(0);

  return (
    <Pressable
      style={styles.row}
      onPress={() => {
        setPlayId((n) => n + 1);
        onPress?.();
      }}
      onLongPress={onLongPress}
    >
      <View style={styles.avatar}>
        <AnimatedEmoji emoji={emoji} size={22} playId={playId} />
      </View>
      <View style={styles.left}>
        <Text style={styles.merchant} numberOfLines={1}>
          {label}
          {anomaly ? ' ⚠' : ''}
        </Text>
        <Text style={styles.meta}>
          {date} · {item.classification || '—'} · {item.category || 'Uncategorized'}
          {item.needs_review ? ' · Review' : ''}
          {anomaly ? ' · SpendGuard' : ''}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          item.transaction_type === 'credit' && styles.credit,
        ]}
      >
        {sign}₹{item.amount.toFixed(2)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#334155',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  left: { flex: 1, marginRight: 12 },
  merchant: { color: '#f8fafc', fontSize: 16, fontWeight: '600' },
  meta: { color: '#94a3b8', fontSize: 12, marginTop: 4 },
  amount: { color: '#f87171', fontSize: 16, fontWeight: '700' },
  credit: { color: '#4ade80' },
});
