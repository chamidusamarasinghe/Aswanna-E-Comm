// Buyer: my profile with order numbers, spending and deposits.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getContracts, getErrorMessage } from '../../api';
import { useAuth } from '../../AuthContext';
import AccountButtons from '../../components/AccountButtons';
import { AppButton, ErrorBox, Loading, StatBox } from '../../components/ui';
import { COLORS } from '../../constants';
import { formatKg, formatLkr } from '../../utils';

export default function BuyerProfile() {
  const { user } = useAuth();
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setContracts(await getContracts({ buyerId: user.id }));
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

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  // ----- Work out the numbers -----
  const active = contracts.filter((c) => c.contractStatus === 'PRE_ORDERED' || c.contractStatus === 'CONFIRMED');
  const delivered = contracts.filter((c) => c.contractStatus === 'DELIVERED');
  const kgOrdered = active.reduce((sum, c) => sum + c.contractedKg, 0);
  const spent = delivered.reduce((sum, c) => sum + c.totalAmount, 0);
  const inEscrow = contracts.filter((c) => c.paymentStatus === 'DEPOSIT_PAID').reduce((sum, c) => sum + c.advanceDeposit, 0);
  const unpaid = active.filter((c) => c.paymentStatus === 'DEPOSIT_PENDING');
  const toRate = delivered.filter((c) => !c.ratingStars).length;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
        />
      }>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="restaurant" size={32} color={COLORS.white} />
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.muted}>Hotel / Restaurant buyer</Text>
        <Text style={styles.muted}>
          {user.email}
          {user.phone ? '  ·  ' + user.phone : ''}
        </Text>
        <Text style={styles.muted}>📍 {user.districtHub}</Text>
      </View>

      <View style={styles.stats}>
        <StatBox icon="time-outline" value={active.length} label="Active pre-orders" />
        <StatBox icon="scale-outline" value={formatKg(kgOrdered)} label="Kg on the way" />
        <StatBox icon="checkmark-done-outline" value={delivered.length} label="Delivered" />
        <StatBox icon="cash-outline" value={formatLkr(spent)} label="Spent on deliveries" />
        <StatBox icon="lock-closed-outline" value={formatLkr(inEscrow)} label="Deposits in escrow" />
        <StatBox icon="star-outline" value={toRate} label="Deliveries to rate" />
      </View>

      {/* Reminder when some deposits are not paid yet */}
      {unpaid.length > 0 ? (
        <View style={styles.notice}>
          <Ionicons name="alert-circle-outline" size={22} color={COLORS.brown} />
          <Text style={styles.noticeText}>
            {unpaid.length} pre-order{unpaid.length === 1 ? ' is' : 's are'} waiting for the deposit.
          </Text>
        </View>
      ) : null}

      <AppButton title="Browse harvests" icon="basket-outline" onPress={() => router.push('/(buyer)/browse')} />
      <AppButton
        title="My contracts"
        icon="document-text-outline"
        variant="outline"
        onPress={() => router.push('/(buyer)/contracts')}
        style={styles.second}
      />
      <AccountButtons />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 16, gap: 4 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 22, fontWeight: '700', marginTop: 6 },
  muted: { color: COLORS.muted },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F3E5D8', padding: 12, borderRadius: 10, marginBottom: 16 },
  noticeText: { flex: 1, color: COLORS.text },
  second: { marginTop: 10 },
});
