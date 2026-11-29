import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, View } from 'react-native';
import { StepProgress } from '../../final-app/StepProgress';
import { Action, Panel, styles } from './preview';
import { useArgs } from 'storybook/preview-api';

const steps = ['Photo', 'Details', 'Safety', 'Pickup', 'Review'];

function Tracker({ current }: { current: number }) {
  return <StepProgress steps={steps} current={current} />;
}

const meta = {
  title: 'Final App/Step Tracker',
  component: Tracker,
  tags: ['autodocs'],
  args: { current: 1 },
  argTypes: { current: { control: { type: 'range', min: 0, max: steps.length - 1, step: 1 } } },
  render: function Render() {
    const [{ current }, updateArgs] = useArgs<{ current: number }>();
    return (
      <Panel>
        <Text style={styles.title}>Share a listing</Text>
        <Tracker current={current} />
        <Text style={styles.body}>Step {current + 1} of {steps.length} · {steps[current]}</Text>
        <View style={styles.row}>
          <Action label="Back" disabled={current <= 0} run={() => updateArgs({ current: current - 1 })} />
          <Action label="Next step" disabled={current >= steps.length - 1} run={() => updateArgs({ current: current + 1 })} />
        </View>
      </Panel>
    );
  },
} satisfies Meta<typeof Tracker>;

export default meta;
export const ShareFlow: StoryObj<typeof meta> = {};
export const Review: StoryObj<typeof meta> = { args: { current: 4 } };
