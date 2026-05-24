import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';

import { AppProvider } from '@/context/AppContext';
import { appTheme } from '@/theme/theme';

export default function RootLayout() {
  return (
    <PaperProvider theme={appTheme}>
      <AppProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="expense/add"
            options={{
              headerShown: true,
              title: 'Add transaction',
              headerStyle: { backgroundColor: '#121212' },
              headerTintColor: '#ffffff',
            }}
          />
          <Stack.Screen
            name="transaction/[id]"
            options={{
              headerShown: true,
              title: 'Transaction',
              headerStyle: { backgroundColor: '#121212' },
              headerTintColor: '#ffffff',
            }}
          />
        </Stack>
      </AppProvider>
    </PaperProvider>
  );
}
