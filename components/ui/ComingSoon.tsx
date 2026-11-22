import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DecorativeBackdrop } from '@/components/skia/DecorativeBackdrop';
import { colors, radius, shadow, spacing, type } from '@/constants/theme';

import { Icon, IconName } from './Icon';

interface ComingSoonProps {
  icon: IconName;
  title: string;
  subtitle: string;
  features: string[];
  /** Hide the large title when a native stack header already shows it. */
  hasHeader?: boolean;
  children?: ReactNode;
}

/** Branded placeholder for screens scheduled after the Discover review. */
export function ComingSoon({ icon, title, subtitle, features, hasHeader, children }: ComingSoonProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.cream }}
      contentContainerStyle={{
        paddingTop: hasHeader ? spacing.xl : insets.top + spacing.xl,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.xxxl,
      }}>
      <DecorativeBackdrop height={240} />
      <View style={styles.iconWrap}>
        <Icon name={icon} size={30} color={colors.white} />
      </View>
      {!hasHeader && <Text style={type.display}>{title}</Text>}
      <Text style={[type.body, { color: colors.inkSoft, marginTop: spacing.sm }]}>{subtitle}</Text>

      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Coming next</Text>
        </View>
        {features.map((f) => (
          <View key={f} style={styles.featureRow}>
            <Icon name="leaf" size={14} color={colors.sage500} />
            <Text style={styles.feature}>{f}</Text>
          </View>
        ))}
      </View>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: colors.sage600,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  card: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.honeySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 12, fontWeight: '800', color: '#8A5A12' },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  feature: { fontSize: 16, color: colors.ink, flex: 1 },
});
