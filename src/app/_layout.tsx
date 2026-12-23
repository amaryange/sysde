import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { Toaster } from 'sonner-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/auth-context';

SplashScreen.preventAutoHideAsync();

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

function RootNavigator() {
  const { user } = useAuth();
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!user} redirectTo={{ name: '(tabs)' }}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!!user} redirectTo={{ name: 'index' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="about" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    // Required by react-native-gesture-handler; the login sheet is dragged.
    // Must be flex-based: absolutely positioning this root misaligns touch
    // coordinates for everything below it.
    <GestureHandlerRootView style={styles.root}>
      {/* Publishes keyboard geometry as shared values. Both bars are declared
          translucent because the Android build is edge-to-edge
          (`edgeToEdgeEnabled=true`); left at their `false` default the provider
          would report keyboard heights short by the system bar insets. */}
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AuthProvider>
            <AnimatedSplashOverlay />
            <RootNavigator />
            <Toaster
              position="bottom-center"
              offset={BottomTabInset + Spacing.four}
              theme={colorScheme === 'dark' ? 'dark' : 'light'}
              richColors
              duration={5000}
            />
          </AuthProvider>
        </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
