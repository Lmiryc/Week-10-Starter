import { Image, StyleSheet, Text, View } from 'react-native';

import { ComingSoon } from '@/components/ui/ComingSoon';
import { colors, radius, spacing, type } from '@/constants/theme';
import { usePantry } from '@/context/PantryContext';

export default function PickupsScreen() {
  const { reservations, getListing } = usePantry();

  return (
    <ComingSoon
      hasHeader
      icon="calendar"
      title="My Pickups"
      subtitle="Track reservations from request to pickup."
      features={['Pending, confirmed, completed & canceled', 'QR-code verification', 'Countdown + scheduling', 'Cancellation & waitlist']}>
      <Text style={[type.heading, { marginTop: spacing.xxl, marginBottom: spacing.md }]}>
        Your reservations ({reservations.length})
      </Text>
      {reservations.length === 0 ? (
        <Text style={[type.body, { color: colors.inkSoft }]}>Reserve something on Discover and it shows up here.</Text>
      ) : (
        reservations.map((r) => {
          const l = getListing(r.listingId);
          if (!l) return null;
          return (
            <View key={r.id} style={styles.row}>
              <Image source={{ uri: l.image }} style={styles.thumb} />
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{l.title}</Text>
                <Text style={type.caption}>
                  {r.pickupSlot} · {l.pickupArea}
                </Text>
              </View>
              <Text style={styles.status}>{r.status}</Text>
            </View>
          );
        })
      )}
    </ComingSoon>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
  },
  thumb: { width: 52, height: 52, borderRadius: radius.sm },
  status: {
    fontSize: 12,
    fontWeight: '800',
    color: '#8A5A12',
    backgroundColor: colors.honeySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
    textTransform: 'capitalize',
  },
});
