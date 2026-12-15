// Buyer: details of one harvest and the farmer, with a Pre-order button.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getBatch, getErrorMessage, getParty } from '../../api';
import { AppButton, Badge, ErrorBox, Loading, RatingText } from '../../components/ui';
import { COLORS, GRADE_LABELS } from '../../constants';
import { formatDate, formatKg, formatLkr } from '../../utils';

// One line of details with an icon
function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={20} color={COLORS.primary} />
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function BatchDetail() {
  const { id } = useLocalSearchParams();
  const [batch, setBatch] = useState(null);
  const [farmer, setFarmer] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      const b = await getBatch(id);
      setBatch(b);
      setFarmer(await getParty(b.farmerId));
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
  if (!batch) return <Loading />;

  const isOpen = batch.status === 'OPEN' && batch.availableKg > 0;
  const bookedPercent = Math.round(((batch.estimatedYieldKg - batch.availableKg) / batch.estimatedYieldKg) * 100);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <Text style={styles.crop}>{batch.cropName}</Text>
            <Text style={styles.variety}>{batch.variety}</Text>
          </View>
          <Badge label={isOpen ? 'Open' : 'Fully booked'} color={isOpen ? COLORS.primaryLight : COLORS.orangeLight} />
        </View>
        <Text style={styles.price}>{formatLkr(batch.pricePerKg)} / kg</Text>

        <InfoRow icon="calendar-outline" label="Expected harvest" value={formatDate(batch.expectedHarvestDate)} />
        <InfoRow icon="location-outline" label="District hub" value={batch.districtHub} />
        <InfoRow icon="ribbon-outline" label="Quality" value={GRADE_LABELS[batch.qualityGrade]} />
        <InfoRow
          icon="scale-outline"
          label="Available"
          value={formatKg(batch.availableKg) + ' of ' + formatKg(batch.estimatedYieldKg) + ' (' + bookedPercent + '% pre-ordered)'}
        />
      </View>

      {/* Farmer info - tap to open the farmer's profile */}
      <TouchableOpacity
        style={styles.card}
        disabled={!farmer}
        onPress={() => router.push({ pathname: '/farmer/[id]', params: { id: batch.farmerId } })}>
        <View style={styles.farmerRow}>
          <View style={styles.avatar}>
            <Ionicons name="leaf" size={22} color={COLORS.white} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.farmerName}>{farmer ? farmer.name : 'Loading farmer…'}</Text>
            <RatingText party={farmer} />
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.muted} />
        </View>
        {farmer ? (
          <View style={styles.contact}>
            <Text>✉  {farmer.email}</Text>
            {farmer.phone ? <Text>☎  {farmer.phone}</Text> : null}
            <Text>📍  {farmer.districtHub}</Text>
            <Text style={styles.link}>See reviews and other harvests ›</Text>
          </View>
        ) : null}
      </TouchableOpacity>

      <Text style={styles.note}>
        Pre-ordering locks today's price. You pay a 30% advance deposit into escrow; the farmer gets it on delivery.
      </Text>

      <AppButton
        title={isOpen ? 'Pre-order this harvest' : 'Fully booked'}
        icon="cart-outline"
        disabled={!isOpen}
        onPress={() => router.push({ pathname: '/preorder/[id]', params: { id: batch.id } })}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40 },
  flex: { flex: 1 },
  card: { backgroundColor: COLORS.white, borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  crop: { fontSize: 24, fontWeight: '800' },
  variety: { fontSize: 16, color: COLORS.muted },
  price: { fontSize: 24, fontWeight: '700', color: COLORS.primary, marginVertical: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  infoText: { marginLeft: 12 },
  infoLabel: { fontSize: 12, color: COLORS.muted },
  infoValue: { fontSize: 15 },
  farmerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  farmerName: { fontSize: 17, fontWeight: '700' },
  contact: { marginTop: 12, gap: 4 },
  link: { color: COLORS.primary, fontWeight: '600', marginTop: 6 },
  note: { textAlign: 'center', color: COLORS.muted, marginBottom: 12 },
});
