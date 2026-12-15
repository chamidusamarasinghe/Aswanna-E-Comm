// Farmer: my profile with sales numbers, money in escrow and buyer reviews.
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getBatches, getContracts, getErrorMessage, getParty } from '../../api';
import { useAuth } from '../../AuthContext';
import AccountButtons from '../../components/AccountButtons';
import { Empty, ErrorBox, Loading, RatingText, ReviewItem, StatBox } from '../../components/ui';
import { COLORS } from '../../constants';
import { formatKg, formatLkr } from '../../utils';

export default function FarmerProfile() {
  const { user } = useAuth();
  const [me, setMe] = useState(null);
  const [batches, setBatches] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const [profile, allBatches, allContracts] = await Promise.all([getParty(user.id), getBatches(), getContracts()]);
      const myBatches = allBatches.filter((b) => b.farmerId === user.id);
      const myBatchIds = myBatches.map((b) => b.id);
      setMe(profile);
      setBatches(myBatches);
      setContracts(allContracts.filter((c) => myBatchIds.includes(c.batchId)));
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
  const openHarvests = batches.filter((b) => b.status === 'OPEN').length;
  const kgListed = batches.reduce((sum, b) => sum + b.estimatedYieldKg, 0);
  const activeOrders = contracts.filter((c) => c.contractStatus === 'PRE_ORDERED' || c.contractStatus === 'CONFIRMED').length;
  const delivered = contracts.filter((c) => c.contractStatus === 'DELIVERED');
  const salesValue = delivered.reduce((sum, c) => sum + c.totalAmount, 0);
  const inEscrow = contracts.filter((c) => c.paymentStatus === 'DEPOSIT_PAID').reduce((sum, c) => sum + c.advanceDeposit, 0);

  // Reviews = contracts the buyer rated, newest first
  const reviews = contracts.filter((c) => c.ratingStars).sort((a, b) => b.id - a.id);

  function cropName(batchId) {
    const batch = batches.find((b) => b.id === batchId);
    return batch ? batch.cropName + ' · ' + batch.variety : '';
  }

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
      {/* Who am I */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="leaf" size={32} color={COLORS.white} />
        </View>
        <Text style={styles.name}>{me.name}</Text>
        <RatingText party={me} />
        <Text style={styles.muted}>
          {me.email}
          {me.phone ? '  ·  ' + me.phone : ''}
        </Text>
        <Text style={styles.muted}>📍 {me.districtHub}</Text>
      </View>

      {/* Numbers */}
      <View style={styles.stats}>
        <StatBox icon="leaf-outline" value={openHarvests + ' / ' + batches.length} label="Open harvests" />
        <StatBox icon="scale-outline" value={formatKg(kgListed)} label="Total kg listed" />
        <StatBox icon="time-outline" value={activeOrders} label="Active orders" />
        <StatBox icon="checkmark-done-outline" value={delivered.length} label="Delivered orders" />
        <StatBox icon="cash-outline" value={formatLkr(salesValue)} label="Delivered sales" />
        <StatBox icon="lock-closed-outline" value={formatLkr(inEscrow)} label="Deposits in escrow" />
      </View>

      {/* Reviews */}
      <Text style={styles.section}>Buyer reviews ({reviews.length})</Text>
      {reviews.length === 0 ? (
        <Empty icon="star-outline" title="No reviews yet" text="Buyers can rate you after a delivery." />
      ) : (
        reviews.map((c) => (
          <ReviewItem key={c.id} stars={c.ratingStars} comment={c.ratingComment} about={cropName(c.batchId)} />
        ))
      )}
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
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  section: { fontSize: 17, fontWeight: '700', marginBottom: 8 },
});
