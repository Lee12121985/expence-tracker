import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';

import { CategoryIcon } from '@/components/CategoryIcon';
import { useTheme } from '@/hooks/useTheme';
import { radius } from '@/theme/radius';

type Option = { id: string; label: string; category?: string };

type Props = {
  visible: boolean;
  title: string;
  options: Option[];
  onSelect: (id: string) => void;
  onClose: () => void;
};

export function PickerSheet({ visible, title, options, onSelect, onClose }: Props) {
  const { colors, typography } = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'flex-end',
        },
        sheet: {
          backgroundColor: colors.surface,
          borderTopLeftRadius: radius.xl,
          borderTopRightRadius: radius.xl,
          padding: 20,
          paddingBottom: 32,
        },
        title: { ...typography.h2, color: colors.text, marginBottom: 12 },
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 12,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
          minHeight: 52,
          gap: 12,
        },
        label: { ...typography.body, color: colors.text, fontSize: 16, flex: 1 },
      }),
    [colors, typography]
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>
          {options.map((o) => (
            <Pressable
              key={o.id}
              onPress={() => {
                onSelect(o.id);
                onClose();
              }}
              style={styles.row}
              accessibilityRole="button"
              accessibilityLabel={o.label}
            >
              {o.category ? <CategoryIcon category={o.category} size={36} /> : null}
              <Text style={styles.label}>{o.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
