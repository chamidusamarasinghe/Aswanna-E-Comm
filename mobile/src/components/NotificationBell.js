// Bell icon at the top right of the tab screens, with the number of unread notifications.
// It checks the count when the screen is opened and every 30 seconds.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getUnreadCount } from '../api';
import { useAuth } from '../AuthContext';
import { COLORS } from '../constants';

export default function NotificationBell() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useFocusEffect(
    useCallback(() => {
      async function check() {
        try {
          setUnread(await getUnreadCount(user.id));
        } catch (e) {
          // Not important enough to show an error; try again next time
        }
      }
      check();
      const timer = setInterval(check, 30000);
      return () => clearInterval(timer); // stop when the screen is closed
    }, [user.id])
  );

  return (
    <TouchableOpacity onPress={() => router.push('/notifications')} style={styles.button}>
      <Ionicons name={unread > 0 ? 'notifications' : 'notifications-outline'} size={24} color={COLORS.white} />
      {unread > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 16 },
  badge: {
    position: 'absolute',
    top: -4,
    right: 8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
});
