import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Transaction } from '@/api/generated';
import { titleCase } from '@/utils/format';
import { colors, radius } from '@/theme/theme';

interface Props {
  item: Transaction;
  amountLabel: string;
  dateLabel: string;
  onPress?: () => void;
  onLongPress?: () => void;
  anomaly?: boolean;
}

const AVATAR = [
  '#2DD4BF',
  '#7DD3FC',
  '#A78BFA',
  '#FBBF24',
  '#FB7185',
  '#34D399',
  '#F472B6',
  '#38BDF8',
];

function initial(label: string): string {
  const ch = label.trim().charAt(0);
  return ch ? ch.toUpperCase() : '?';
}

function avatarColor(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR[Math.abs(hash) % AVATAR.length];
}

export function TransactionRow({
  item,
  amountLabel,
  dateLabel,
  onPress,
  onLongPress,
  anomaly,
}: Props) {
  const label =
    item.normalized_merchant || item.merchant_hint || item.sender || 'Unknown';
  const isCredit = item.transaction_type === 'credit';
  const tint = avatarColor(label);

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={[styles.avatar, { backgroundColor: `${tint}22` }]}>
        <Text style={[styles.avatarText, { color: tint }]}>{initial(label)}</Text>
      </View>
      <View style={styles.left}>
        <Text style={styles.merchant} numberOfLines={1}>
          {label}
          {anomaly ? '  ⚠' : ''}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {dateLabel}
          {'  ·  '}
          {titleCase(item.classification || '—')}
          {'  ·  '}
          {item.category || 'Uncategorized'}
          {item.needs_review ? '  ·  Review' : ''}
          {anomaly ? '  ·  SpendGuard' : ''}
        </Text>
      </View>
      <Text style={[styles.amount, isCredit && styles.credit]}>
        {isCredit ? '+' : '−'}
        {amountLabel.replace(/^[+-]/, '')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  pressed: { opacity: 0.72 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { fontSize: 15, fontWeight: '700' },
  left: { flex: 1, marginRight: 12 },
  merchant: { color: colors.text, fontSize: 15, fontWeight: '600' },
  meta: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
  amount: { color: colors.expense, fontSize: 15, fontWeight: '700' },
  credit: { color: colors.income },
});
