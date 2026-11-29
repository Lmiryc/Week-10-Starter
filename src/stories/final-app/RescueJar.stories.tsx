import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, View } from 'react-native';
import { RescueJar } from '../../final-app/RescueJar';
import { Panel, styles } from './preview';

function JarPreview({ level }: { level: number }) {
  return (
    <Panel style={styles.split}>
      <RescueJar level={level} width={92} height={122} />
      <View style={styles.copy}>
        <Text style={styles.title}>{Math.round(level * 100)}% of the weekly goal</Text>
        <Text style={styles.body}>The liquid rises as neighbors rescue more food.</Text>
      </View>
    </Panel>
  );
}

const meta = {
  title: 'Final App/Rescue Jar',
  component: JarPreview,
  tags: ['autodocs'],
  args: { level: 0.65 },
  argTypes: { level: { control: { type: 'range', min: 0, max: 1, step: 0.05 } } },
} satisfies Meta<typeof JarPreview>;

export default meta;
export const InProgress: StoryObj<typeof meta> = {};
export const GoalReached: StoryObj<typeof meta> = { args: { level: 1 } };
