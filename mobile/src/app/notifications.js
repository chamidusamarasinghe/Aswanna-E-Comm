// My notifications, newest first. Tap one to open its contract.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getErrorMessage, getNotifications, markAllNotificationsRead, markNotificationRead } from '../api';
import { useAuth } from '../AuthContext';
import { AppButton, Empty, ErrorBox, Loading } from '../components/ui';
import { COLORS } from '../constants';
import { useLanguage } from '../i18n';
import { formatDateTime } from '../utils';

export default function Notifications() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setItems(await getNotifications(user.id));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  async function open(item) {
    if (!item.read) {
      try {
        await markNotificationRead(item.id);
      } catch (e) {
        // ignore: opening the contract matters more
      }
    }
    if (item.contractId) {
      router.push('/contract/' + item.contractId);
    } else {
      load();
    }
  }

  async function readAll() {
    try {
      await markAllNotificationsRead(user.id);
      load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const hasUnread = items.some((item) => !item.read);

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(item.id)}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        hasUnread ? (
          <View style={styles.header}>
            <AppButton title={t('markAllRead')} icon="checkmark-done" variant="light" onPress={readAll} />
          </View>
        ) : null
      }
      ListEmptyComponent={<Empty icon="notifications-outline" title={t('noNotifications')} text="Orders, payments and ratings will show up here." />}
      renderItem={({ item }) => (
        <TouchableOpacity style={[styles.item, !item.read && styles.unread]} onPress={() => open(item)}>
          <Ionicons
            name={item.read ? 'mail-open-outline' : 'mail-unread-outline'}
            size={22}
            color={item.read ? COLORS.muted : COLORS.primary}
          />
          <View style={styles.flex}>
            <Text style={[styles.message, !item.read && styles.bold]}>{item.message}</Text>
            <Text style={styles.date}>{formatDateTime(item.createdAt)}</Text>
          </View>
          {item.contractId ? <Ionicons name="chevron-forward" size={18} color={COLORS.muted} /> : null}
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 8, flexGrow: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginVertical: 4,
    padding: 14,
    borderRadius: 10,
  },
  unread: { borderLeftWidth: 4, borderLeftColor: COLORS.primary },
  flex: { flex: 1 },
  message: { color: COLORS.text },
  bold: { fontWeight: '700' },
  date: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
});
