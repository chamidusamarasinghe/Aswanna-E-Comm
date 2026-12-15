// Farmer: list of my harvests, plus a button to add a new one.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getBatches, getContracts, getErrorMessage, getParty } from '../../api';
import { useAuth } from '../../AuthContext';
import BatchCard from '../../components/BatchCard';
import { Empty, ErrorBox, Loading, RatingText, StatBox } from '../../components/ui';
import { COLORS } from '../../constants';
import { formatKg, formatLkr } from '../../utils';

export default function MyBatches() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [me, setMe] = useState(null); // my profile, for the rating
  const [contracts, setContracts] = useState([]); // orders on my harvests, for the summary
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const [allBatches, profile, allContracts] = await Promise.all([getBatches(), getParty(user.id), getContracts()]);
      // The API returns every farmer's batches, so keep only mine
      const mine = allBatches.filter((batch) => batch.farmerId === user.id);
      const myIds = mine.map((batch) => batch.id);
      setBatches(mine);
      setContracts(allContracts.filter((c) => myIds.includes(c.batchId)));
      setMe(profile);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Reload every time this tab is shown (e.g. after adding a harvest)
  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  // Dashboard numbers
  const kgListed = batches.reduce((sum, b) => sum + b.estimatedYieldKg, 0);
  const kgPreOrdered = batches.reduce((sum, b) => sum + (b.estimatedYieldKg - b.availableKg), 0);
  const openOrders = contracts.filter((c) => c.contractStatus === 'PRE_ORDERED' || c.contractStatus === 'CONFIRMED').length;
  const inEscrow = contracts.filter((c) => c.paymentStatus === 'DEPOSIT_PAID').reduce((sum, c) => sum + c.advanceDeposit, 0);

  return (
    <View style={styles.screen}>
      <FlatList
        data={batches}
        keyExtractor={(item) => String(item.id)}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.profile}>
            <Text style={styles.name}>{user.name}</Text>
            <RatingText party={me} />
            <View style={styles.stats}>
              <StatBox icon="scale-outline" value={formatKg(kgListed)} label="Total listed" />
              <StatBox icon="cart-outline" value={formatKg(kgPreOrdered)} label="Pre-ordered" />
              <StatBox icon="time-outline" value={openOrders} label="Open orders" />
              <StatBox icon="lock-closed-outline" value={formatLkr(inEscrow)} label="Deposits in escrow" />
            </View>
          </View>
        }
        ListEmptyComponent={
          <Empty title="No harvests listed yet" text="Tap “New harvest” so hotels and restaurants can pre-order your crop." />
        }
        renderItem={({ item }) => (
          <BatchCard batch={item} onPress={() => router.push({ pathname: '/batch-form', params: { id: item.id } })} />
        )}
      />

      {/* Floating "New harvest" button */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/batch-form')}>
        <Ionicons name="add" size={24} color={COLORS.white} />
        <Text style={styles.fabText}>New harvest</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { paddingBottom: 100, flexGrow: 1 },
  profile: { padding: 16, paddingBottom: 6 },
  name: { fontSize: 18, fontWeight: '700', marginBottom: 2 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 28,
    paddingVertical: 14,
    paddingHorizontal: 18,
    elevation: 4,
  },
  fabText: { color: COLORS.white, fontWeight: '700', marginLeft: 6 },
});
