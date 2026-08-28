import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { MOOD_COPY, spendMood, type SpendMood } from '@/constants/emojis';
import { colors } from '@/theme/theme';

const TAP_LINES: Record<SpendMood, string[]> = {
  welcome: ['Nice to meet you ✨', 'Let’s track something!', 'You got this 💪'],
  great: ['Keep it up 🌟', 'Savings vibes!', 'Chef’s kiss 💋'],
  ok: ['Small tweaks help', 'You’re doing fine', 'Stay curious 👀'],
  caution: ['Breathe — you can course-correct', 'A tiny cut goes far', 'Tomorrow is a reset'],
};

interface Props {
  transactionCount: number;
  netBalance: number;
  totalExpenses: number;
}

export function MoodMascot({ transactionCount, netBalance, totalExpenses }: Props) {
  const mood = spendMood({ transactionCount, netBalance, totalExpenses });
  const copy = MOOD_COPY[mood];
  const [playId, setPlayId] = useState(0);
  const [tapLine, setTapLine] = useState<string | null>(null);

  const lines = useMemo(() => TAP_LINES[mood], [mood]);

  const onPress = () => {
    setPlayId((n) => n + 1);
    setTapLine(lines[Math.floor(Math.random() * lines.length)]);
  };

  return (
    <Pressable onPress={onPress} style={styles.card} accessibilityRole="button">
      <AnimatedEmoji emoji={copy.emoji} size={52} idle playId={playId} bounceOnMount />
      <View style={styles.textCol}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.sub}>{tapLine ?? copy.subtitle}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textCol: { flex: 1 },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  sub: { color: colors.textMuted, marginTop: 4, lineHeight: 18, fontSize: 13 },
});
