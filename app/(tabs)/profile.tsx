import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ComingSoon } from '@/components/ui/ComingSoon';
import { Icon, IconName } from '@/components/ui/Icon';
import { colors, radius, shadow, spacing, type } from '@/constants/theme';
import { usePantry } from '@/context/PantryContext';

export default function ProfileScreen() {
  const { resetDemo } = usePantry();

  return (
    <ComingSoon
      icon="person"
      title="Profile"
      subtitle="Your PantryPoints, donation history, and community impact."
      features={[
        'PantryPoints balance & reward rings',
        'Achievement badges',
        'Seven-day reward cooldown',
        'Personal ⇄ Business account switcher',
      ]}>
      <View style={styles.links}>
        <LinkRow icon="calendar" label="My Pickups" onPress={() => router.push('/pickups')} />
        <LinkRow icon="lab" label="Developer Lab" onPress={() => router.push('/dev-lab')} />
        <LinkRow
          icon="refresh"
          label="Reset Demo"
          danger
          onPress={() =>
            Alert.alert('Reset demo?', 'Restores all listings, favorites, and reservations.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: resetDemo },
            ])
          }
        />
      </View>
    </ComingSoon>
  );
}

function LinkRow({
  icon,
  label,
  danger,
  onPress,
}: {
  icon: IconName;
  label: string;
  danger?: boolean;
  onPress: () => void;
}) {
  const color = danger ? colors.terracotta : colors.sage700;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      <View style={[styles.rowIcon, { backgroundColor: danger ? colors.terracottaSoft : colors.sage50 }]}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <Text style={[type.bodyStrong, { flex: 1, color: danger ? colors.terracotta : colors.ink }]}>{label}</Text>
      <Icon name="chevronRight" size={14} color={colors.inkMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  links: {
    marginTop: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: spacing.xs,
    ...shadow.card,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  rowIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
