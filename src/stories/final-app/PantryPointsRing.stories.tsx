import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, View } from 'react-native';
import { ProgressRing } from '../../final-app/ProgressRing';
import { colors } from '../../final-app/palette';
import { Panel, styles } from './preview';

function PantryPointsRing({ points, target }: { points: number; target: number }) {
  const remaining = Math.max(0, target - points);
  return (
    <Panel style={styles.split}>
      <ProgressRing progress={points / Math.max(1, target)} size={112} strokeWidth={12}
        gradient={[colors.honey, colors.terracotta]} trackColor={colors.honeySoft}>
        <Text style={styles.title}>{points}</Text>
        <Text style={styles.body}>points</Text>
      </ProgressRing>
      <View style={styles.copy}>
        <Text style={styles.title}>PantryPoints</Text>
        <Text style={styles.body}>{remaining > 0 ? `${remaining} more to reach the next tier.` : 'Reward tier reached.'}</Text>
      </View>
    </Panel>
  );
}

const meta = {
  title: 'Final App/PantryPoints Ring',
  component: PantryPointsRing,
  tags: ['autodocs'],
  args: { points: 320, target: 500 },
  argTypes: {
    points: { control: { type: 'range', min: 0, max: 1000, step: 5 } },
    target: { control: { type: 'number', min: 1, step: 25 } },
  },
} satisfies Meta<typeof PantryPointsRing>;

export default meta;
export const NextTier: StoryObj<typeof meta> = {};
export const TierReached: StoryObj<typeof meta> = { args: { points: 500 } };
