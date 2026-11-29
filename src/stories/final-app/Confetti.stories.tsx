import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Text } from 'react-native';
import { ConfettiBurst } from '../../final-app/ConfettiBurst';
import { Action, Panel, styles } from './preview';

function Celebration({ count }: { count: number }) {
  const [trigger, setTrigger] = useState(0);
  return (
    <Panel style={{ minHeight: 270, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Text style={styles.title}>Pickup reserved</Text>
      <Text style={styles.body}>The burst plays after a reservation or a new listing.</Text>
      <Action label="Replay confetti" run={() => setTrigger((current) => current + 1)} />
      <ConfettiBurst trigger={trigger} originY={0.44} count={count} />
    </Panel>
  );
}

const meta = {
  title: 'Final App/Confetti',
  component: Celebration,
  tags: ['autodocs'],
  args: { count: 28 },
  argTypes: { count: { control: { type: 'range', min: 8, max: 48, step: 4 } } },
} satisfies Meta<typeof Celebration>;

export default meta;
export const Reservation: StoryObj<typeof meta> = {};
export const PublishedListing: StoryObj<typeof meta> = { args: { count: 36 } };
