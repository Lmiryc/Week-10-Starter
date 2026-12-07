import { router, Stack } from 'expo-router';
import { ScreenSafeArea } from '@/components/ui/ScreenSafeArea';

import { EmptyState } from '@/components/discover/EmptyState';
import { colors } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <ScreenSafeArea edges={['left', 'right', 'bottom']} style={{ justifyContent: 'center', backgroundColor: colors.cream }}>
        <EmptyState
          icon="box"
          title="This page doesn’t exist"
          message="Let’s get you back to the food."
          actionLabel="Go to Discover"
          onAction={() => router.replace('/')}
        />
      </ScreenSafeArea>
    </>
  );
}
