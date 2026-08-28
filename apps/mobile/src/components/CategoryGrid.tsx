import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CategoryIcon } from '@/components/CategoryIcon';
import { CATEGORIES, type Category } from '@/data/categories';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';

type Props = {
  selected: string;
  onSelect: (id: string) => void;
  kinds?: Category['kind'][];
};

export function CategoryGrid({ selected, onSelect, kinds }: Props) {
  const { colors, typography } = useTheme();
  const items = kinds ? CATEGORIES.filter((c) => kinds.includes(c.kind)) : CATEGORIES;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        kicker: {
          ...typography.caption,
          color: colors.textTertiary,
          letterSpacing: 1.1,
          fontWeight: '700',
          textTransform: 'uppercase',
          marginBottom: 10,
        },
        grid: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 8,
        },
        cell: {
          flexBasis: '17%',
          flexGrow: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: 10,
          paddingHorizontal: 4,
          borderRadius: radius.md,
          backgroundColor: colors.surfaceMuted,
          borderWidth: 1.5,
          borderColor: 'transparent',
        },
        label: {
          ...typography.caption,
          color: colors.text,
          fontSize: 10,
          fontWeight: '600',
          marginTop: 6,
          textAlign: 'center',
        },
      }),
    [colors, typography]
  );

  return (
    <View>
      <Text style={styles.kicker}>Modify category designation</Text>
      <View style={styles.grid}>
        {items.map((cat) => {
          const active = selected === cat.id;
          return (
            <Pressable
              key={cat.id}
              onPress={() => onSelect(cat.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={cat.name}
              style={[
                styles.cell,
                active && {
                  borderColor: cat.color,
                  backgroundColor: colors.surface,
                },
              ]}
            >
              <CategoryIcon category={cat.id} size={28} />
              <Text style={styles.label} numberOfLines={1}>
                {cat.short}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
