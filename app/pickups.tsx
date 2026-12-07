import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenSafeArea } from '@/components/ui/ScreenSafeArea';

import { EmptyState } from '@/components/discover/EmptyState';
import { PickupCountdown } from '@/components/skia/PickupCountdown';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { colors, radius, shadow, spacing, type } from '@/constants/theme';
import { usePantry } from '@/context/PantryContext';
import type { Reservation } from '@/types/food';

const STATUS_LABELS: Record<Reservation['status'], string> = {
  pending: 'Awaiting confirmation',
  confirmed: 'Ready for pickup',
  completed: 'Picked up',
  canceled: 'Canceled',
};

/** Minutes from `now` until a slot like "5:30 PM" today (0 if it has passed). */
function minutesUntil(slot: string, now: Date) {
  const m = slot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return 0;
  let hours = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') hours += 12;
  const target = new Date(now);
  target.setHours(hours, Number(m[2]), 0, 0);
  return Math.max(0, Math.round((target.getTime() - now.getTime()) / 60000));
}

export default function PickupsScreen() {
  const { reservations, getListing, completePickup } = usePantry();
  const [now, setNow] = useState(() => new Date());
  const items = reservations.flatMap((reservation) => {
    const listing = getListing(reservation.listingId);
    return listing ? [{ reservation, listing }] : [];
  });
  const upcomingCount = items.filter(({ reservation }) => reservation.status === 'pending' || reservation.status === 'confirmed').length;
  const completedCount = items.filter(({ reservation }) => reservation.status === 'completed').length;
  const hasUpcoming = upcomingCount > 0;

  // Completed pickups no longer need a countdown timer.
  useEffect(() => {
    if (!hasUpcoming) return;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, [hasUpcoming]);

  return (
    <ScreenSafeArea edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Discover"
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          style={styles.backButton}>
          <Icon name="back" size={22} color={colors.sage700} />
        </Pressable>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={type.title}>My Pickups</Text>
          <Text style={type.caption}>Confirm the ingredients you’ve collected.</Text>
        </View>
      </View>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.cream }}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl, gap: spacing.sm }}>
        {items.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No pickups yet"
            message="Reserve food on Discover, then confirm here when you’ve picked it up."
            actionLabel="Browse food"
            onAction={() => router.replace('/')}
          />
        ) : (
          <>
            <View style={styles.summary} accessibilityLiveRegion="polite">
              <Text style={type.bodyStrong}>{upcomingCount} to pick up · {completedCount} picked up</Text>
              {hasUpcoming && <Text style={type.caption}>Tap “Picked up” after collecting your food.</Text>}
            </View>
            {items.map(({ reservation: r, listing: l }) => {
              const completed = r.status === 'completed';
              const canComplete = r.status === 'pending' || r.status === 'confirmed';
              return (
                <View key={r.id} style={styles.card}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`View details for ${l.title}`}
                    onPress={() => router.push({ pathname: '/listing/[id]', params: { id: l.id } })}
                    style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}>
                    <Image source={{ uri: l.image }} style={styles.thumb} />
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={type.bodyStrong} numberOfLines={1}>
                        {l.title}
                      </Text>
                      <Text style={type.caption}>
                        {r.pickupSlot} · {l.pickupArea}
                      </Text>
                      <Text style={[styles.status, completed && styles.completedStatus,
                        r.status === 'canceled' && styles.canceledStatus]}>{STATUS_LABELS[r.status]}</Text>
                    </View>
                    {canComplete ? (
                      <PickupCountdown minutesLeft={minutesUntil(r.pickupSlot, now)} windowMinutes={180} size={60} />
                    ) : completed ? <Icon name="check" size={30} color={colors.sage600} /> : null}
                  </Pressable>
                  {canComplete && (
                    <Button label="Picked up" icon="check" onPress={() => completePickup(r.id)} />
                  )}
                  {completed && (
                    <View style={styles.collectedNote} accessibilityLiveRegion="polite">
                      <Icon name="leaf" size={16} color={colors.sage700} />
                      <Text style={styles.collectedText}>
                        {r.completedAt ? `Collected ${new Date(r.completedAt).toLocaleString(undefined, {
                          month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
                        })}. ` : ''}These ingredients are now available in AI Recipes.
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
            <View style={styles.privacy}>
              <Icon name="shield" size={14} color={colors.sage600} />
              <Text style={styles.privacyText}>The exact address appears here once the donor confirms.</Text>
            </View>
          </>
        )}
      </ScrollView>
    </ScreenSafeArea>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, paddingBottom: spacing.sm },
  backButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white },
  summary: { gap: spacing.xs, marginBottom: spacing.sm },
  card: { backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.lg, gap: spacing.md, ...shadow.card },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  completedStatus: { color: colors.sage700, backgroundColor: colors.sage100 },
  canceledStatus: { color: colors.inkSoft, backgroundColor: colors.creamDeep },
  collectedNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.sage50 },
  collectedText: { flex: 1, fontSize: 13, lineHeight: 18, color: colors.sage700 },
  thumb: { width: 60, height: 60, borderRadius: radius.md, backgroundColor: colors.creamDeep },
  privacy: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.sage50,
  },
  privacyText: { flex: 1, fontSize: 13, lineHeight: 18, color: colors.sage700 },
  status: {
    alignSelf: 'flex-start',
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
