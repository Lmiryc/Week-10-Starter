import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { NearbyMap, type MapListing } from '../../final-app/NearbyMap';
import { Action, Measured, Panel, styles } from './preview';

const listings = [
  { id: 'sourdough', name: 'Country sourdough', distanceMiles: 0.4, category: 'Baking', donor: { type: 'business' } },
  { id: 'garden-box', name: 'Garden harvest box', distanceMiles: 0.8, category: 'Groceries', donor: { type: 'personal' } },
  { id: 'veggie-bowl', name: 'Roasted veggie bowl', distanceMiles: 1.4, category: 'Meals', donor: { type: 'personal' } },
] as const satisfies ReadonlyArray<MapListing & { name: string }>;

function NeighborhoodMap({ radiusMiles }: { radiusMiles: number }) {
  const [selection, setSelection] = useState<string | null>(null);
  const listing = listings.find(({ id }) => id === selection);
  return (
    <Panel>
      <Text style={styles.title}>Pickup areas near you</Text>
      <Text style={styles.body}>Illustrative positions · {radiusMiles} mi search radius</Text>
      <Measured>{(width) => (
        <NearbyMap listings={listings} width={width} height={260} radiusMiles={radiusMiles}
          selectedId={selection} onSelect={setSelection} />
      )}</Measured>
      <View style={styles.row}>
        {listings.map(({ id, name }) => (
          <Action key={id} label={name} selected={id === selection} run={() => setSelection(id)} />
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={styles.body}>
        {listing ? `${listing.name} · about ${listing.distanceMiles} mi away` : 'Select a pickup area to see the approximate distance.'}
      </Text>
    </Panel>
  );
}

const meta = {
  title: 'Final App/Neighborhood Map',
  component: NeighborhoodMap,
  tags: ['autodocs'],
  args: { radiusMiles: 1 },
  argTypes: { radiusMiles: { control: { type: 'range', min: 0.5, max: 3, step: 0.1 } } },
} satisfies Meta<typeof NeighborhoodMap>;

export default meta;
export const NearbyPickups: StoryObj<typeof meta> = {};
export const WiderSearch: StoryObj<typeof meta> = { args: { radiusMiles: 2 } };
