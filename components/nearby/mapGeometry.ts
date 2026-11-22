/**
 * Fake-but-stable map positions for listings.
 *
 * We only know each listing's approximate distance (never the address), so
 * each one gets a direction derived from its id and sits at its distance
 * from "you" in the middle. Units are miles; the map scales miles → pixels.
 */
import { FoodListing } from '@/types/food';

/** Deterministic angle (radians) from an id, so markers don't jump around. */
export function angleFor(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 3600) / 3600 * Math.PI * 2;
}

/** Position in miles relative to the user (x → east, y → south). */
export function milesOffset(l: FoodListing) {
  const a = angleFor(l.id);
  return { x: Math.cos(a) * l.distanceMiles, y: Math.sin(a) * l.distanceMiles };
}

/** Size of the blurred "privacy zone" around a pickup, in miles. */
export const PRIVACY_RADIUS_MI = 0.22;
