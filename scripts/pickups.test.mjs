import assert from 'node:assert/strict';
import test from 'node:test';
import { completePickupReservation } from '../data/pickupState.ts';

function initialState() {
  return {
    reservations: [
      { id: 'r-1', listingId: 'l-1', pickupSlot: '5:30 PM', status: 'pending', createdAt: 100 },
      { id: 'r-2', listingId: 'l-2', pickupSlot: '6:00 PM', status: 'confirmed', createdAt: 200 },
      { id: 'r-3', listingId: 'l-3', pickupSlot: '6:30 PM', status: 'canceled', createdAt: 300 },
    ],
    pickupTrip: { homeQuery: 'Home', stopIds: ['l-1', 'l-2'], travelMode: 'walking' },
    listings: [{ id: 'l-1', portionsLeft: 2 }],
    favorites: new Set(['l-1']),
  };
}

test('collection marks only the chosen reservation and records when ingredients were received', () => {
  const state = initialState();
  const next = completePickupReservation(state, 'r-1', 1234);
  assert.equal(next.reservations[0].status, 'completed');
  assert.equal(next.reservations[0].completedAt, 1234);
  assert.equal(next.reservations[0].pickupSlot, '5:30 PM');
  assert.equal(next.reservations[1], state.reservations[1]);
  assert.equal(state.reservations[0].status, 'pending');
  assert.equal(next.listings, state.listings);
  assert.equal(next.listings[0].portionsLeft, 2);
  assert.equal(next.favorites, state.favorites);
});

test('collected pickup is removed from navigation without changing home, travel mode or remaining stops', () => {
  const state = initialState();
  const next = completePickupReservation(state, 'r-1', 1234);
  assert.deepEqual(next.pickupTrip, { homeQuery: 'Home', stopIds: ['l-2'], travelMode: 'walking' });
  assert.deepEqual(state.pickupTrip.stopIds, ['l-1', 'l-2']);
});

test('repeated taps are idempotent and canceled or unknown reservations cannot be collected', () => {
  const next = completePickupReservation(initialState(), 'r-1', 1234);
  assert.equal(completePickupReservation(next, 'r-1', 9999), next);
  assert.equal(next.reservations[0].completedAt, 1234);
  assert.equal(completePickupReservation(next, 'r-3', 9999), next);
  assert.equal(completePickupReservation(next, 'missing', 9999), next);
});

test('both pending and confirmed reservations can be collected and completion accumulates', () => {
  const first = completePickupReservation(initialState(), 'r-1', 1234);
  const next = completePickupReservation(first, 'r-2', 5678);
  assert.equal(next.reservations.filter((item) => item.status === 'completed').length, 2);
  assert.equal(next.reservations.filter((item) => item.status === 'pending' || item.status === 'confirmed').length, 0);
  assert.equal(next.reservations[1].completedAt, 5678);
  assert.deepEqual(next.pickupTrip.stopIds, []);
});
