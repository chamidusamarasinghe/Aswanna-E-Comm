// Root of the app. Expo Router shows the screens in src/app.
// Stack.Protected hides screens the current user is not allowed to see.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from '../AuthContext';
import { Loading } from '../components/ui';
import { COLORS } from '../constants';
import { LanguageProvider, useLanguage } from '../i18n';

function Screens() {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) return <Loading />;

  const isFarmer = user && user.role === 'FARMER';
  const isBuyer = user && user.role === 'HORECA_BUYER';

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: COLORS.white,
        contentStyle: { backgroundColor: COLORS.background },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />

      {/* Only when nobody is logged in */}
      <Stack.Protected guard={!user}>
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: t('login') }} />
        <Stack.Screen name="register" options={{ title: t('createAccount') }} />
      </Stack.Protected>

      {/* Any logged-in user */}
      <Stack.Protected guard={Boolean(user)}>
        <Stack.Screen name="notifications" options={{ title: t('notifications') }} />
        <Stack.Screen name="contract/[id]" options={{ title: t('contractDetails') }} />
        <Stack.Screen name="edit-profile" options={{ title: t('editProfile') }} />
        <Stack.Screen name="change-password" options={{ title: t('changePassword') }} />
      </Stack.Protected>

      {/* Farmer screens */}
      <Stack.Protected guard={isFarmer}>
        <Stack.Screen name="(farmer)" options={{ headerShown: false }} />
        <Stack.Screen name="batch-form" options={{ title: 'Harvest' }} />
      </Stack.Protected>

      {/* Buyer screens */}
      <Stack.Protected guard={isBuyer}>
        <Stack.Screen name="(buyer)" options={{ headerShown: false }} />
        <Stack.Screen name="batch/[id]" options={{ title: 'Harvest details' }} />
        <Stack.Screen name="preorder/[id]" options={{ title: 'Pre-order' }} />
        <Stack.Screen name="rate/[id]" options={{ title: 'Rate the farmer' }} />
        <Stack.Screen name="farmer/[id]" options={{ title: 'Farmer profile' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <Screens />
      </AuthProvider>
    </LanguageProvider>
  );
}
