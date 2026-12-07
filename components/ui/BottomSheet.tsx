import { Fragment, ReactNode } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing, type } from '@/constants/theme';

import { Icon } from './Icon';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

// Native modals use their own window. Expo Router's web provider must remain unchanged.
const ModalSafeAreaProvider = Platform.OS === 'web' ? Fragment : SafeAreaProvider;

/** Simple modal bottom sheet built on RN <Modal> — no extra dependencies. */
export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <ModalSafeAreaProvider>
        <View style={styles.root}>
          <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
          <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea} pointerEvents="box-none">
            <SafeAreaView edges={['bottom']} style={styles.sheet}>
              <View style={styles.handle} />
              {title && (
                <View style={styles.header}>
                  <Text style={type.title}>{title}</Text>
                  <Pressable onPress={onClose} hitSlop={12} style={styles.close} accessibilityLabel="Close">
                    <Icon name="close" size={16} color={colors.inkSoft} />
                  </Pressable>
                </View>
              )}
              <ScrollView style={styles.body} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
                {children}
              </ScrollView>
            </SafeAreaView>
          </SafeAreaView>
        </View>
      </ModalSafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  safeArea: { flex: 1, justifyContent: 'flex-end' },
  body: { flexGrow: 0, flexShrink: 1 },
  backdrop: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.cream,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg + spacing.sm,
    maxHeight: '90%',
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.creamDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
