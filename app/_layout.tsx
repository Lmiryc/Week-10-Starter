import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { colors } from '@/constants/theme';
import { PantryProvider } from '@/context/PantryContext';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

const PantryTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.sage700,
    background: colors.cream,
    card: colors.cream,
    text: colors.ink,
    border: colors.border,
  },
};

export default function RootLayout() {
  return (
    <PantryProvider>
      <ThemeProvider value={PantryTheme}>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTintColor: colors.sage700,
            headerTitleStyle: { fontWeight: '700', color: colors.ink },
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="listing/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="pickups" options={{ title: 'My Pickups' }} />
          <Stack.Screen name="dev-lab" options={{ title: 'Developer Lab' }} />
        </Stack>
      </ThemeProvider>
    </PantryProvider>
  );
}
