// Bottom tabs for buyers: Browse harvests and My contracts.
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import NotificationBell from '../../components/NotificationBell';
import { COLORS } from '../../constants';
import { useLanguage } from '../../i18n';

export default function BuyerTabs() {
  const { t } = useLanguage(); // tab titles in English or Sinhala

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: COLORS.white,
        headerRight: () => <NotificationBell />, // bell with unread count
        tabBarActiveTintColor: COLORS.primary,
        sceneStyle: { backgroundColor: COLORS.background },
      }}>
      <Tabs.Screen
        name="browse"
        options={{
          title: t('browse'),
          tabBarIcon: ({ color, size }) => <Ionicons name="basket-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="contracts"
        options={{
          title: t('myContracts'),
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile'),
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
