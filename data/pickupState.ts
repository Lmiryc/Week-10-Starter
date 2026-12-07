import type { Reservation } from '../types/food';
import type { PickupTrip } from '../types/trip';

interface PickupState {
  reservations: Reservation[];
  pickupTrip: PickupTrip;
}

/** Collection is a one-way, idempotent transition; reserving already reduced availability. */
export function completePickupReservation<T extends PickupState>(state: T, reservationId: string, completedAt: number): T {
  const reservation = state.reservations.find((item) => item.id === reservationId);
  if (!reservation || (reservation.status !== 'pending' && reservation.status !== 'confirmed')) return state;

  return {
    ...state,
    reservations: state.reservations.map((item) => item.id === reservationId
      ? { ...item, status: 'completed', completedAt } : item),
    pickupTrip: {
      ...state.pickupTrip,
      stopIds: state.pickupTrip.stopIds.filter((id) => id !== reservation.listingId),
    },
  };
}
