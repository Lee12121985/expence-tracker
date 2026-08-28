import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { AnimatedEmoji } from '@/components/AnimatedEmoji';
import { emojiForLabel } from '@/constants/emojis';
import { colors } from '@/theme/theme';

interface Props {
  label: string;
  emoji?: string;
  selected?: boolean;
  onPress?: () => void;
}

export function CategoryChip({ label, emoji, selected, onPress }: Props) {
  const glyph = emoji ?? emojiForLabel(label);
  const [playId, setPlayId] = useState(0);

  useEffect(() => {
    if (selected) setPlayId((n) => n + 1);
  }, [selected]);

  return (
    <Pressable
      style={[styles.chip, selected && styles.selected]}
      onPress={onPress}
    >
      {glyph ? <AnimatedEmoji emoji={glyph} size={15} playId={playId} /> : null}
      <Text style={[styles.text, selected && styles.textSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    marginBottom: 8,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  text: { color: colors.textMuted, fontSize: 13 },
  textSelected: { color: '#000', fontWeight: '600' },
});
