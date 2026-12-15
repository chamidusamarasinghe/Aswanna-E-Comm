// Buyer: a farmer's public profile with rating, reviews and open harvests.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { getBatches, getContracts, getErrorMessage, getParty } from '../../api';
import BatchCard from '../../components/BatchCard';
import { ErrorBox, Loading, RatingText, ReviewItem } from '../../components/ui';
import { COLORS } from '../../constants';

export default function FarmerPublicProfile() {
  const { id } = useLocalSearchParams();
  const farmerId = Number(id);
  const [farmer, setFarmer] = useState(null);
  const [batches, setBatches] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const [profile, allBatches, allContracts] = await Promise.all([getParty(farmerId), getBatches(), getContracts()]);
      const farmerBatches = allBatches.filter((b) => b.farmerId === farmerId);
      const batchIds = farmerBatches.map((b) => b.id);
      setFarmer(profile);
      setBatches(farmerBatches);
      setReviews(allContracts.filter((c) => batchIds.includes(c.batchId) && c.ratingStars).sort((a, b) => b.id - a.id));
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [id])
  );

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!farmer) return <Loading />;

  const openBatches = batches.filter((b) => b.status === 'OPEN');

  function cropName(batchId) {
    const batch = batches.find((b) => b.id === batchId);
    return batch ? batch.cropName + ' · ' + batch.variety : '';
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="leaf" size={32} color={COLORS.white} />
        </View>
        <Text style={styles.name}>{farmer.name}</Text>
        <RatingText party={farmer} />
        <Text style={styles.muted}>📍 {farmer.districtHub}</Text>
        <Text style={styles.muted}>
          ✉ {farmer.email}
          {farmer.phone ? '   ☎ ' + farmer.phone : ''}
        </Text>
      </View>

      <Text style={styles.section}>Open harvests ({openBatches.length})</Text>
      {openBatches.length === 0 ? <Text style={styles.empty}>No open harvests right now.</Text> : null}
      {openBatches.map((batch) => (
        <View key={batch.id} style={styles.cardWrap}>
          <BatchCard batch={batch} onPress={() => router.push({ pathname: '/batch/[id]', params: { id: batch.id } })} />
        </View>
      ))}

      <Text style={styles.section}>Buyer reviews ({reviews.length})</Text>
      {reviews.length === 0 ? <Text style={styles.empty}>No reviews yet.</Text> : null}
      {reviews.map((c) => (
        <ReviewItem key={c.id} stars={c.ratingStars} comment={c.ratingComment} about={cropName(c.batchId)} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 20, gap: 4 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 22, fontWeight: '700', marginTop: 6 },
  muted: { color: COLORS.muted },
  section: { fontSize: 17, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  empty: { color: COLORS.muted, marginBottom: 12 },
  cardWrap: { marginHorizontal: -16 }, // BatchCard has its own side margin
});
