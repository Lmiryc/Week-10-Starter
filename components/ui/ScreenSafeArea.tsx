import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { SafeAreaViewProps } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

/** Keep the scroll viewport safe. The tab bar owns the bottom inset on tab screens. */
export function ScreenSafeArea({ edges = ['top', 'left', 'right'], style, ...props }: SafeAreaViewProps) {
  return <SafeAreaView {...props} edges={edges} style={[styles.screen, style]} />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
});
