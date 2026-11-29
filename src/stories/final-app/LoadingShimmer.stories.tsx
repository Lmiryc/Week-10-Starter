import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from 'react-native';
import { ShimmerCard } from '../../final-app/Shimmer';
import { Panel, styles } from './preview';

function LoadingShimmer({ height, cards }: { height: number; cards: number }) {
  return (
    <Panel>
      <Text style={styles.title}>Finding recipe ideas</Text>
      {Array.from({ length: cards }, (_, index) => <ShimmerCard key={index} height={height} />)}
    </Panel>
  );
}

const meta = {
  title: 'Final App/Loading Shimmer',
  component: LoadingShimmer,
  tags: ['autodocs'],
  args: { height: 96, cards: 3 },
  argTypes: {
    height: { control: { type: 'range', min: 76, max: 128, step: 4 } },
    cards: { control: { type: 'range', min: 1, max: 3, step: 1 } },
  },
} satisfies Meta<typeof LoadingShimmer>;

export default meta;
export const RecipeLoading: StoryObj<typeof meta> = {};
export const SingleCard: StoryObj<typeof meta> = { args: { cards: 1 } };
