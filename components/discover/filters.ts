import { CATEGORIES } from '@/data/mockListings';
import { AccountType, CategoryFilter, FoodCategory, FoodListing } from '@/types/food';

export interface DiscoverFilters {
  category: CategoryFilter;
  /** null = any distance */
  maxDistance: number | null;
  donorType: 'all' | AccountType;
  sort: 'nearest' | 'endingSoon';
  favoritesOnly: boolean;
}

export const DEFAULT_FILTERS: DiscoverFilters = {
  category: 'All',
  maxDistance: null,
  donorType: 'all',
  sort: 'nearest',
  favoritesOnly: false,
};

/** Number of non-default filters (category excluded — it has its own chips). */
export function activeFilterCount(f: DiscoverFilters) {
  return (
    (f.maxDistance !== null ? 1 : 0) +
    (f.donorType !== 'all' ? 1 : 0) +
    (f.sort !== 'nearest' ? 1 : 0) +
    (f.favoritesOnly ? 1 : 0)
  );
}

export function applyFilters(
  listings: FoodListing[],
  f: DiscoverFilters,
  query: string,
  favorites: Set<string>,
) {
  const q = query.trim().toLowerCase();
  const result = listings.filter((l) => {
    if (f.category !== 'All' && l.category !== f.category) return false;
    if (f.maxDistance !== null && l.distanceMiles > f.maxDistance) return false;
    if (f.donorType !== 'all' && l.donor.type !== f.donorType) return false;
    if (f.favoritesOnly && !favorites.has(l.id)) return false;
    if (q) {
      const haystack = `${l.title} ${l.donor.name} ${l.tags.join(' ')} ${l.category} ${l.pickupArea}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
  return result.sort((a, b) =>
    f.sort === 'nearest' ? a.distanceMiles - b.distanceMiles : a.expiresInHours - b.expiresInHours,
  );
}

export interface GridSection {
  key: FoodCategory;
  title: FoodCategory;
  count: number;
  /** Rows of up to 2 listings — lets SectionList render a 2-column grid with sticky headers. */
  data: FoodListing[][];
}

export function toGridSections(listings: FoodListing[]): GridSection[] {
  return CATEGORIES.map((cat) => {
    const items = listings.filter((l) => l.category === cat);
    const rows: FoodListing[][] = [];
    for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
    return { key: cat, title: cat, count: items.length, data: rows };
  }).filter((s) => s.count > 0);
}
