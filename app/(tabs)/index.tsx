import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/discover/EmptyState';
import { FilterSheet } from '@/components/discover/FilterSheet';
import {
  activeFilterCount,
  applyFilters,
  DEFAULT_FILTERS,
  DiscoverFilters,
  GridSection,
  toGridSections,
} from '@/components/discover/filters';
import { FoodCard } from '@/components/discover/FoodCard';
import { ReserveSheet } from '@/components/discover/ReserveSheet';
import { DecorativeBackdrop } from '@/components/skia/DecorativeBackdrop';
import { Chip } from '@/components/ui/Chip';
import { Icon, IconName } from '@/components/ui/Icon';
import { colors, radius, shadow, spacing, type } from '@/constants/theme';
import { usePantry } from '@/context/PantryContext';
import { CATEGORIES } from '@/data/mockListings';
import { CategoryFilter, FoodCategory, FoodListing } from '@/types/food';

const GUTTER = spacing.lg;
const GAP = spacing.md;

const CATEGORY_ICONS: Record<CategoryFilter, IconName> = {
  All: 'all',
  Groceries: 'groceries',
  Baking: 'baking',
  Meals: 'meals',
};

const CATEGORY_BLURBS: Record<FoodCategory, string> = {
  Groceries: 'Produce, dairy & pantry staples',
  Baking: 'Fresh bread, sweets & ingredients',
  Meals: 'Home-cooked & restaurant dishes',
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const cardWidth = (width - GUTTER * 2 - GAP) / 2;

  const {
    listings,
    favorites,
    reservations,
    accountType,
    toggleFavorite,
    getReservationFor,
  } = usePantry();

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [reserveTarget, setReserveTarget] = useState<FoodListing | null>(null);

  const filtered = useMemo(
    () => applyFilters(listings, filters, query, favorites),
    [listings, filters, query, favorites],
  );
  const sections = useMemo(() => toGridSections(filtered), [filtered]);

  // Category counts respect every filter except category itself.
  const categoryCounts = useMemo(() => {
    const base = applyFilters(listings, { ...filters, category: 'All' }, query, favorites);
    const counts: Record<CategoryFilter, number> = { All: base.length, Groceries: 0, Baking: 0, Meals: 0 };
    base.forEach((l) => counts[l.category]++);
    return counts;
  }, [listings, filters, query, favorites]);

  const filterCount = activeFilterCount(filters);
  const upcomingCount = reservations.filter((r) => r.status === 'pending' || r.status === 'confirmed').length;

  const openDetail = useCallback(
    (l: FoodListing) => router.push({ pathname: '/listing/[id]', params: { id: l.id } }),
    [],
  );
  const openReserve = useCallback((l: FoodListing) => setReserveTarget(l), []);

  const resetAll = () => {
    setQuery('');
    setFilters(DEFAULT_FILTERS);
  };

  const renderRow = ({ item: row }: { item: FoodListing[] }) => (
    <View style={styles.row}>
      {row.map((l) => (
        <FoodCard
          key={l.id}
          listing={l}
          width={cardWidth}
          isFavorite={favorites.has(l.id)}
          isReserved={!!getReservationFor(l.id)}
          canReserve={accountType === 'personal'}
          onPress={openDetail}
          onToggleFavorite={toggleFavorite}
          onReserve={openReserve}
        />
      ))}
    </View>
  );

  const renderSectionHeader = ({ section }: { section: GridSection }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Icon name={CATEGORY_ICONS[section.title]} size={18} color={colors.sage700} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={type.heading}>{section.title}</Text>
        <Text style={type.caption}>{CATEGORY_BLURBS[section.title]}</Text>
      </View>
      <Text style={styles.sectionCount}>{section.count}</Text>
    </View>
  );

  const header = (
    <View style={{ paddingTop: insets.top + spacing.sm }}>
      <DecorativeBackdrop height={insets.top + 250} />

      {/* Brand bar */}
      <View style={styles.brandRow}>
        <View style={styles.logo}>
          <Icon name="leaf" size={20} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.brand}>PantryShare</Text>
          <View style={styles.locationRow}>
            <Icon name="location" size={12} color={colors.sage600} />
            <Text style={styles.location}>Ann Arbor · Kerrytown</Text>
          </View>
        </View>
        <HeaderIconButton icon="lab" label="Developer Lab" onPress={() => router.push('/dev-lab')} />
        <HeaderIconButton
          icon="calendar"
          label="My Pickups"
          badge={upcomingCount}
          onPress={() => router.push('/pickups')}
        />
      </View>

      {/* Welcome */}
      <View style={styles.welcome}>
        <Text style={styles.greeting}>{greeting()} 👋</Text>
        <Text style={type.display}>Rescue something{'\n'}delicious nearby.</Text>
      </View>

      {/* Impact strip */}
      <View style={styles.impact}>
        <ImpactStat value={`${listings.length}`} label="shared nearby" />
        <View style={styles.impactDivider} />
        <ImpactStat value="42 lb" label="saved this week" />
        <View style={styles.impactDivider} />
        <ImpactStat value="126" label="neighbors" />
      </View>

      {/* Search + filter */}
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <Icon name="search" size={18} color={colors.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search bread, eggs, pasta…"
            placeholderTextColor={colors.inkMuted}
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
            autoCorrect={false}
          />
        </View>
        <Pressable
          onPress={() => setFilterOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Filters${filterCount ? `, ${filterCount} active` : ''}`}
          style={({ pressed }) => [
            styles.filterBtn,
            filterCount > 0 && { backgroundColor: colors.sage700 },
            pressed && { transform: [{ scale: 0.94 }] },
          ]}>
          <Icon name="filter" size={20} color={filterCount > 0 ? colors.white : colors.sage700} />
          {filterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{filterCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}>
        {(['All', ...CATEGORIES] as CategoryFilter[]).map((c) => (
          <Chip
            key={c}
            label={c}
            icon={CATEGORY_ICONS[c]}
            count={categoryCounts[c]}
            selected={filters.category === c}
            onPress={() => setFilters((f) => ({ ...f, category: c }))}
          />
        ))}
      </ScrollView>

      {/* Active filter summary */}
      {(filterCount > 0 || query.length > 0) && (
        <View style={styles.activeRow}>
          <Text style={styles.activeText}>
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
            {filters.maxDistance !== null ? ` · within ${filters.maxDistance} mi` : ''}
            {filters.donorType === 'business' ? ' · businesses' : ''}
            {filters.donorType === 'personal' ? ' · neighbors' : ''}
            {filters.favoritesOnly ? ' · favorites' : ''}
          </Text>
          <Pressable onPress={resetAll} hitSlop={8}>
            <Text style={styles.clear}>Clear all</Text>
          </Pressable>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(row) => row.map((l) => l.id).join('-')}
        renderItem={renderRow}
        renderSectionHeader={renderSectionHeader}
        stickySectionHeadersEnabled
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            icon={filters.favoritesOnly ? 'heart' : 'search'}
            title={filters.favoritesOnly ? 'No favorites match' : 'Nothing nearby… yet'}
            message={
              query
                ? `We couldn’t find “${query}” with these filters. Try widening your distance or clearing filters.`
                : 'Try a wider distance or a different category — new food is shared every hour.'
            }
            actionLabel="Reset filters"
            onAction={resetAll}
          />
        }
        contentContainerStyle={{ paddingBottom: spacing.xxxl }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      />

      <FilterSheet
        visible={filterOpen}
        value={filters}
        onClose={() => setFilterOpen(false)}
        onApply={(f) => {
          setFilters(f);
          setFilterOpen(false);
        }}
        previewCount={(f) => applyFilters(listings, f, query, favorites).length}
      />

      <ReserveSheet listing={reserveTarget} onClose={() => setReserveTarget(null)} />
    </View>
  );
}

function HeaderIconButton({
  icon,
  label,
  badge,
  onPress,
}: {
  icon: IconName;
  label: string;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}>
      <Icon name={icon} size={20} color={colors.sage700} />
      {!!badge && (
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

function ImpactStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={styles.impactValue}>{value}</Text>
      <Text style={styles.impactLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: GUTTER,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.sage600,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: { fontSize: 20, fontWeight: '800', color: colors.sage900, letterSpacing: -0.3 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  location: { fontSize: 13, fontWeight: '600', color: colors.sage600 },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  headerBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.cream,
  },
  headerBadgeText: { color: colors.white, fontSize: 10, fontWeight: '800' },

  welcome: { paddingHorizontal: GUTTER, marginTop: spacing.xl, gap: 4 },
  greeting: { fontSize: 16, fontWeight: '600', color: colors.inkSoft },

  impact: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: GUTTER,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    ...shadow.card,
  },
  impactValue: { fontSize: 18, fontWeight: '800', color: colors.sage700 },
  impactLabel: { fontSize: 12, fontWeight: '500', color: colors.inkMuted, marginTop: 2 },
  impactDivider: { width: 1, height: 28, backgroundColor: colors.border },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: GUTTER,
    marginTop: spacing.lg,
  },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.sage100,
  },
  searchInput: { flex: 1, fontSize: 16, color: colors.ink, height: '100%' },
  filterBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.sage100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.honey,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.cream,
  },
  filterBadgeText: { fontSize: 10, fontWeight: '800', color: colors.white },

  chips: { gap: spacing.sm, paddingHorizontal: GUTTER, paddingVertical: spacing.lg },

  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: GUTTER,
    marginTop: -spacing.xs,
    marginBottom: spacing.sm,
  },
  activeText: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.inkSoft },
  clear: { fontSize: 14, fontWeight: '700', color: colors.terracotta },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: GUTTER,
    paddingVertical: spacing.md,
    backgroundColor: colors.cream,
  },
  sectionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.sage100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.sage700,
    backgroundColor: colors.sage100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },

  row: {
    flexDirection: 'row',
    gap: GAP,
    paddingHorizontal: GUTTER,
    marginBottom: GAP,
  },
});
