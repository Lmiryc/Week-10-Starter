import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Text } from 'react-native';
import { CardGlow } from '../../final-app/CardGlow';
import { Action, Panel, styles } from './preview';

function GlowPreview({ active }: { active: boolean }) {
  const [override, setOverride] = useState<{ initial: boolean; value: boolean }>();
  const selected = override?.initial === active ? override.value : active;
  return (
    <Panel style={{ borderRadius: 20 }}>
      <Text style={styles.title}>Country sourdough</Text>
      <Text style={styles.body}>Juniper Bakehouse · Baking</Text>
      <Action label={selected ? 'Clear selection' : 'Select listing'} selected={selected}
        run={() => setOverride({ initial: active, value: !selected })} />
      <CardGlow active={selected} radius={20} />
    </Panel>
  );
}

const meta = {
  title: 'Final App/Card Glow',
  component: GlowPreview,
  tags: ['autodocs'],
  args: { active: true },
} satisfies Meta<typeof GlowPreview>;

export default meta;
export const Selected: StoryObj<typeof meta> = {};
export const Idle: StoryObj<typeof meta> = { args: { active: false } };
