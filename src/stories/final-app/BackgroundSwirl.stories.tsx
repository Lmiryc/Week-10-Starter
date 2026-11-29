import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text, View } from 'react-native';
import { AuroraBackdrop } from '../../final-app/AuroraBackdrop';
import { DecorativeBackdrop } from '../../final-app/DecorativeBackdrop';
import { colors } from '../../final-app/palette';
import { Measured, Panel, styles } from './preview';

function BackgroundSwirl({ height, variant }: { height: number; variant: 'aurora' | 'soft' }) {
  const Backdrop = variant === 'aurora' ? AuroraBackdrop : DecorativeBackdrop;
  return (
    <Panel style={{ padding: 0, overflow: 'hidden', backgroundColor: colors.cream }}>
      <Measured>{(width) => (
        <View style={{ height, padding: 20, justifyContent: 'flex-end', gap: 5 }}>
          <Backdrop width={width} height={height} />
          <Text style={styles.title}>Good food, close by.</Text>
          <Text style={styles.body}>Discover surplus from neighbors and local shops.</Text>
        </View>
      )}</Measured>
    </Panel>
  );
}

const meta = {
  title: 'Final App/Background Swirl',
  component: BackgroundSwirl,
  tags: ['autodocs'],
  args: { height: 220, variant: 'aurora' },
  argTypes: {
    height: { control: { type: 'range', min: 140, max: 360, step: 10 } },
    variant: { control: 'inline-radio', options: ['aurora', 'soft'] },
  },
} satisfies Meta<typeof BackgroundSwirl>;

export default meta;
export const Discover: StoryObj<typeof meta> = {};
export const SoftBackdrop: StoryObj<typeof meta> = { args: { variant: 'soft' } };
