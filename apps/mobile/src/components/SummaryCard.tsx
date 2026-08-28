import { StyleSheet, Text, View } from 'react-native';

import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { colors } from '@/theme/theme';

interface Props {
  label: string;
  value: string;
  sub?: string;
  emoji?: string;
}

export function SummaryCard({ label, value, sub, emoji }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        {emoji ? <AnimatedEmoji emoji={emoji} size={18} idle /> : null}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flex: 1,
    minWidth: '45%',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { color: colors.textMuted, fontSize: 13 },
  value: { color: colors.text, fontSize: 22, fontWeight: '700', marginTop: 6 },
  sub: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
});
