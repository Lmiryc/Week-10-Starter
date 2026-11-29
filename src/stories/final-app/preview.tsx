import type { ReactNode } from 'react';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { colors } from '../../final-app/palette';

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function Action({ label, run, selected, disabled }: {
  label: string; run: () => void; selected?: boolean; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled} onPress={run}
      style={[styles.action, selected && styles.selected, disabled && styles.disabled]}>
      <Text style={[styles.actionText, selected && styles.selectedText]}>{label}</Text>
    </Pressable>
  );
}

export function Measured({ children }: { children: (width: number) => ReactNode }) {
  const [width, setWidth] = useState(0);
  return <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>{width > 0 && children(width)}</View>;
}

export const styles = StyleSheet.create({
  panel: {
    width: '100%', maxWidth: 560, backgroundColor: colors.white, borderWidth: 1,
    borderColor: colors.border, borderRadius: 20, padding: 16, gap: 12,
  },
  title: { fontSize: 19, fontWeight: '800', color: colors.ink },
  body: { fontSize: 14, lineHeight: 21, color: colors.inkSoft },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  split: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  action: { paddingHorizontal: 12, minHeight: 40, justifyContent: 'center', borderRadius: 20, backgroundColor: colors.sage50, borderWidth: 1, borderColor: colors.border },
  selected: { backgroundColor: colors.sage700, borderColor: colors.sage700 },
  disabled: { opacity: 0.5 },
  actionText: { color: colors.sage700, fontWeight: '700', fontSize: 13 },
  selectedText: { color: colors.white },
});
