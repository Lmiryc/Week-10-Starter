/**
 * Shared, in-memory app state for the PantryShare prototype.
 * Everything here is mock/local — swap these actions for API calls later.
 */
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import { INITIAL_LISTINGS } from '@/data/mockListings';
import { AccountType, FoodListing, Reservation } from '@/types/food';

interface PantryState {
  listings: FoodListing[];
  favorites: Set<string>;
  reservations: Reservation[];
  accountType: AccountType;
}

interface PantryActions {
  toggleFavorite: (listingId: string) => void;
  isFavorite: (listingId: string) => boolean;
  reserveListing: (listingId: string, pickupSlot: string) => Reservation | null;
  getReservationFor: (listingId: string) => Reservation | undefined;
  getListing: (listingId: string) => FoodListing | undefined;
  addListing: (listing: FoodListing) => void;
  removeListing: (listingId: string) => void;
  setAccountType: (type: AccountType) => void;
  resetDemo: () => void;
}

type PantryContextValue = PantryState & PantryActions;

const PantryContext = createContext<PantryContextValue | null>(null);

const initialState = (): PantryState => ({
  listings: INITIAL_LISTINGS,
  favorites: new Set(['l-05', 'l-14']),
  reservations: [],
  accountType: 'personal',
});

export function PantryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PantryState>(initialState);

  const toggleFavorite = useCallback((listingId: string) => {
    setState((s) => {
      const favorites = new Set(s.favorites);
      if (favorites.has(listingId)) favorites.delete(listingId);
      else favorites.add(listingId);
      return { ...s, favorites };
    });
  }, []);

  const reserveListing = useCallback(
    (listingId: string, pickupSlot: string) => {
      const listing = state.listings.find((l) => l.id === listingId);
      // Business accounts can only donate, and sold-out listings can't be reserved.
      if (!listing || state.accountType === 'business' || listing.portionsLeft <= 0) return null;

      const reservation: Reservation = {
        id: `r-${Date.now()}`,
        listingId,
        pickupSlot,
        status: 'pending',
        createdAt: Date.now(),
      };
      setState((s) => ({
        ...s,
        reservations: [reservation, ...s.reservations],
        listings: s.listings.map((l) =>
          l.id === listingId ? { ...l, portionsLeft: Math.max(0, l.portionsLeft - 1) } : l,
        ),
      }));
      return reservation;
    },
    [state.listings, state.accountType],
  );

  const addListing = useCallback((listing: FoodListing) => {
    setState((s) => ({ ...s, listings: [listing, ...s.listings] }));
  }, []);

  const removeListing = useCallback((listingId: string) => {
    setState((s) => ({ ...s, listings: s.listings.filter((l) => l.id !== listingId) }));
  }, []);

  const setAccountType = useCallback((accountType: AccountType) => {
    setState((s) => ({ ...s, accountType }));
  }, []);

  const resetDemo = useCallback(() => setState(initialState()), []);

  const value = useMemo<PantryContextValue>(
    () => ({
      ...state,
      toggleFavorite,
      isFavorite: (id) => state.favorites.has(id),
      reserveListing,
      getReservationFor: (id) =>
        state.reservations.find((r) => r.listingId === id && r.status !== 'canceled'),
      getListing: (id) => state.listings.find((l) => l.id === id),
      addListing,
      removeListing,
      setAccountType,
      resetDemo,
    }),
    [state, toggleFavorite, reserveListing, addListing, removeListing, setAccountType, resetDemo],
  );

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry() {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error('usePantry must be used inside <PantryProvider>');
  return ctx;
}
