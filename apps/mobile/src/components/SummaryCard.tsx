import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/theme';

interface Props {
  label: string;
  value: string;
  sub?: string;
}

export function SummaryCard({ label, value, sub }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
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
  label: { color: colors.textMuted, fontSize: 13 },
  value: { color: colors.text, fontSize: 22, fontWeight: '700', marginTop: 6 },
  sub: { color: colors.textMuted, fontSize: 12, marginTop: 4 },
});
