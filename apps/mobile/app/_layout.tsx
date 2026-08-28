import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';

import { AppProvider } from '@/context/AppContext';
import { appTheme, colors } from '@/theme/theme';

export default function RootLayout() {
  return (
    <PaperProvider theme={appTheme}>
      <AppProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="expense/add"
            options={{
              headerShown: true,
              title: 'Add transaction',
              headerStyle: { backgroundColor: colors.header },
              headerTintColor: colors.text,
              headerShadowVisible: false,
              headerTitleStyle: { fontWeight: '700' },
            }}
          />
          <Stack.Screen
            name="transaction/[id]"
            options={{
              headerShown: true,
              title: 'Transaction',
              headerStyle: { backgroundColor: colors.header },
              headerTintColor: colors.text,
              headerShadowVisible: false,
              headerTitleStyle: { fontWeight: '700' },
            }}
          />
        </Stack>
      </AppProvider>
    </PaperProvider>
  );
}
