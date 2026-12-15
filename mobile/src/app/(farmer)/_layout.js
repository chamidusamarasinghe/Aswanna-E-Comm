// Bottom tabs for farmers: My harvests and Orders.
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import NotificationBell from '../../components/NotificationBell';
import { COLORS } from '../../constants';
import { useLanguage } from '../../i18n';

export default function FarmerTabs() {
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
        name="batches"
        options={{
          title: t('myHarvests'),
          tabBarIcon: ({ color, size }) => <Ionicons name="leaf-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: t('orders'),
          tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} />,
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
