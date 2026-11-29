/**
 * SKIA — Privacy-first neighborhood map.
 *
 * Everything here is drawn with Skia: streets, a river, parks, a radar sweep,
 * a dashed search radius, and pickup markers. Pickups are shown as blurred
 * "privacy zones" — you see roughly where food is, never an exact address.
 *
 * Changing the radius zooms the whole map smoothly: the ring stays put and the
 * neighborhood scales underneath it, so pickups slide in and out of range.
 */
import {
  BlurMask,
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  Path,
  RoundedRect,
  Skia,
  SweepGradient,
  vec,
  type SkPath,
  type Transforms3d,
} from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { GestureResponderEvent, Pressable } from 'react-native';
import {
  Easing,
  type SharedValue,
  useDerivedValue,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { angleFor } from './mapGeometry';
import { colors } from './palette';

const CATEGORY_COLORS = { Groceries: colors.sage600, Baking: colors.honey, Meals: colors.terracotta };
const PRIVACY_RADIUS_MI = 0.22;

export interface MapListing {
  id: string;
  category: keyof typeof CATEGORY_COLORS;
  donor: { type: 'personal' | 'business' };
  distanceMiles: number;
}

interface NearbyMapProps {
  listings: readonly MapListing[];
  radiusMiles: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  width: number;
  height: number;
}

function milesOffset(listing: MapListing) {
  const angle = angleFor(listing.id);
  return { x: Math.cos(angle) * listing.distanceMiles, y: Math.sin(angle) * listing.distanceMiles };
}

const MAP_BG = '#E8EFE3';
const PARK = '#CFE0C8';
const WATER = '#C9DCEB';

/** Ring radius in pixels — the map zooms so `radiusMiles` always lands on it. */
const ringPx = (w: number, h: number) => Math.min(w, h) * 0.4;

/** Street network + scenery, built once in miles around (0, 0). */
function useScenery() {
  return useMemo(() => {
    const streets = Skia.PathBuilder.Make();
    for (let v = -14; v <= 14; v += 0.6) {
      streets.moveTo(v, -14);
      streets.lineTo(v + 1.2, 14);
      streets.moveTo(-14, v);
      streets.lineTo(14, v - 0.9);
    }
    const avenues = Skia.PathBuilder.Make();
    avenues.moveTo(-14, -9);
    avenues.lineTo(14, 8);
    avenues.moveTo(-6, 14);
    avenues.lineTo(5, -14);

    const river = Skia.PathBuilder.Make();
    river.moveTo(-14, 3.2);
    river.cubicTo(-7, 0.5, -3, 6.5, 2, 3.8);
    river.cubicTo(6, 1.6, 9, 5.2, 14, 2.4);

    const parks = Skia.PathBuilder.Make();
    parks.addRRect(Skia.RRectXY(Skia.XYWHRect(-2.6, -2.4, 1.4, 1.0), 0.25, 0.25));
    parks.addRRect(Skia.RRectXY(Skia.XYWHRect(1.4, -4.6, 2.4, 1.6), 0.4, 0.4));
    parks.addRRect(Skia.RRectXY(Skia.XYWHRect(-6.5, 4.8, 3.0, 2.0), 0.5, 0.5));
    parks.addRRect(Skia.RRectXY(Skia.XYWHRect(0.6, 0.9, 0.9, 0.7), 0.2, 0.2));
    parks.addRRect(Skia.RRectXY(Skia.XYWHRect(5.5, -1.5, 2.2, 3.0), 0.5, 0.5));

    return {
      streets: streets.detach(),
      avenues: avenues.detach(),
      river: river.detach(),
      parks: parks.detach(),
    };
  }, []);
}

export function NearbyMap({ listings, radiusMiles, selectedId, onSelect, width, height }: NearbyMapProps) {
  const reduceMotion = useReducedMotion();
  const scenery = useScenery();
  const cx = width / 2;
  const cy = height / 2;
  const R = ringPx(width, height);

  // Animated radius (miles) → pixels-per-mile. This is the zoom.
  const radius = useSharedValue(radiusMiles);
  useEffect(() => {
    radius.value = reduceMotion
      ? radiusMiles
      : withTiming(radiusMiles, { duration: 750, easing: Easing.inOut(Easing.cubic) });
  }, [radiusMiles, reduceMotion, radius]);
  const ppm = useDerivedValue(() => R / radius.value, [R, radius]);

  // One clock for the radar sweep, pulsing "you" dot, and marching dashes.
  const clock = useSharedValue(0);
  const frame = useFrameCallback((info) => {
    'worklet';
    clock.value += (info.timeSincePreviousFrame ?? 16) / 1000;
  }, false);
  useEffect(() => {
    frame.setActive(!reduceMotion);
    return () => frame.setActive(false);
  }, [reduceMotion]);

  const mapT = useDerivedValue<Transforms3d>(
    () => [{ translateX: cx }, { translateY: cy }, { scale: ppm.value }],
    [cx, cy, ppm],
  );
  // Keep strokes the same on-screen width at every zoom level.
  const streetW = useDerivedValue(() => 3 / ppm.value, [ppm]);
  const avenueW = useDerivedValue(() => 7 / ppm.value, [ppm]);
  const riverW = useDerivedValue(() => Math.max(14 / ppm.value, 0.18), [ppm]);

  const sweepT = useDerivedValue<Transforms3d>(() => [{ rotate: clock.value * 0.9 }], [clock]);
  const dashPhase = useDerivedValue(() => -clock.value * 16, [clock]);
  const pulseR = useDerivedValue(() => 10 + ((clock.value * 0.8) % 1) * 22, [clock]);
  const pulseO = useDerivedValue(() => 0.45 * (1 - ((clock.value * 0.8) % 1)), [clock]);

  const ringClip = useMemo<SkPath>(() => {
    const b = Skia.PathBuilder.Make();
    b.addCircle(cx, cy, R);
    return b.detach();
  }, [cx, cy, R]);

  // Tap → nearest marker within reach (uses the settled zoom, not the animation).
  const onPress = (e: GestureResponderEvent) => {
    const { locationX, locationY } = e.nativeEvent;
    const scale = R / radiusMiles;
    let best: { id: string; d: number } | null = null;
    for (const l of listings) {
      const m = milesOffset(l);
      const d = Math.hypot(cx + m.x * scale - locationX, cy + m.y * scale - locationY);
      if (d < 30 && (!best || d < best.d)) best = { id: l.id, d };
    }
    onSelect(best ? best.id : null);
  };

  return (
    <Pressable onPress={onPress} accessibilityLabel={`Map of pickups within ${radiusMiles} miles`}>
      <Canvas style={{ width, height, pointerEvents: "none" }}>
        <RoundedRect x={0} y={0} width={width} height={height} r={20} color={MAP_BG} />

        {/* Scenery, drawn in miles and scaled to pixels */}
        <Group clip={Skia.RRectXY(Skia.XYWHRect(0, 0, width, height), 20, 20)}>
          <Group transform={mapT}>
            <Path path={scenery.parks} color={PARK} />
            <Path path={scenery.river} style="stroke" strokeWidth={riverW} strokeCap="round" color={WATER} />
            <Path path={scenery.streets} style="stroke" strokeWidth={streetW} color="rgba(255,255,255,0.75)" />
            <Path path={scenery.avenues} style="stroke" strokeWidth={avenueW} strokeCap="round" color={colors.white} />
          </Group>

          {/* Radar sweep inside the search radius */}
          <Group clip={ringClip}>
            <Circle cx={cx} cy={cy} r={R} color="rgba(107,143,113,0.10)" />
            <Circle cx={cx} cy={cy} r={R}>
              <SweepGradient
                c={vec(cx, cy)}
                origin={vec(cx, cy)}
                transform={sweepT}
                colors={['rgba(107,143,113,0)', 'rgba(107,143,113,0)', 'rgba(107,143,113,0.32)']}
                positions={[0, 0.78, 1]}
              />
            </Circle>
          </Group>

          {/* Marching dashed boundary */}
          <Circle cx={cx} cy={cy} r={R} style="stroke" strokeWidth={2} color={colors.sage600}>
            <DashPathEffect intervals={[10, 7]} phase={dashPhase} />
          </Circle>

          {listings.map((l) => (
            <Marker
              key={l.id}
              listing={l}
              cx={cx}
              cy={cy}
              ppm={ppm}
              radius={radius}
              selected={l.id === selectedId}
            />
          ))}

          {/* You */}
          <Circle cx={cx} cy={cy} r={pulseR} color={colors.sky} opacity={pulseO} />
          <Circle cx={cx} cy={cy} r={10} color={colors.white} />
          <Circle cx={cx} cy={cy} r={6.5} color={colors.sky} />
        </Group>
      </Canvas>
    </Pressable>
  );
}

function Marker({
  listing,
  cx,
  cy,
  ppm,
  radius,
  selected,
}: {
  listing: MapListing;
  cx: number;
  cy: number;
  ppm: SharedValue<number>;
  radius: SharedValue<number>;
  selected: boolean;
}) {
  const m = milesOffset(listing);
  const color = CATEGORY_COLORS[listing.category];
  const isBiz = listing.donor.type === 'business';
  const dist = listing.distanceMiles;

  const x = useDerivedValue(() => cx + m.x * ppm.value, [cx, m.x, ppm]);
  const y = useDerivedValue(() => cy + m.y * ppm.value, [cy, m.y, ppm]);
  const zoneR = useDerivedValue(() => Math.min(46, Math.max(12, PRIVACY_RADIUS_MI * ppm.value)), [ppm]);
  // Fade out pickups beyond the search radius.
  const opacity = useDerivedValue(() => (dist <= radius.value + 0.01 ? 1 : 0.22), [dist, radius]);
  const square = useDerivedValue<Transforms3d>(() => [{ translateX: x.value }, { translateY: y.value }], [x, y]);
  const size = selected ? 9 : 6.5;

  return (
    <Group opacity={opacity}>
      {/* Blurred privacy zone — "somewhere around here" */}
      <Circle cx={x} cy={y} r={zoneR} color={color} opacity={0.32}>
        <BlurMask blur={10} style="normal" />
      </Circle>
      {selected && <Circle cx={x} cy={y} r={18} style="stroke" strokeWidth={3} color={colors.ink} />}
      {isBiz ? (
        <Group transform={square}>
          <RoundedRect x={-size - 2.5} y={-size - 2.5} width={(size + 2.5) * 2} height={(size + 2.5) * 2} r={5} color={colors.white} />
          <RoundedRect x={-size} y={-size} width={size * 2} height={size * 2} r={3.5} color={color} />
        </Group>
      ) : (
        <>
          <Circle cx={x} cy={y} r={size + 2.5} color={colors.white} />
          <Circle cx={x} cy={y} r={size} color={color} />
        </>
      )}
    </Group>
  );
}
