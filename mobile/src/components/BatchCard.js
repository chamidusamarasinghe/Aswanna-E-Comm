// One harvest batch shown as a card in a list.
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS, GRADE_LABELS } from '../constants';
import { formatDate, formatKg, formatLkr } from '../utils';
import { Badge } from './ui';

export default function BatchCard({ batch, onPress }) {
  const isOpen = batch.status === 'OPEN';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={!onPress}>
      <View style={styles.topRow}>
        <View style={styles.flex}>
          <Text style={styles.title}>
            {batch.cropName} · {batch.variety}
          </Text>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.muted} />
            <Text style={styles.muted}> {batch.districtHub}   </Text>
            <Ionicons name="calendar-outline" size={14} color={COLORS.muted} />
            <Text style={styles.muted}> {formatDate(batch.expectedHarvestDate)}</Text>
          </View>
        </View>
        <Badge label={isOpen ? 'Open' : 'Fully booked'} color={isOpen ? COLORS.primaryLight : COLORS.orangeLight} />
      </View>

      <View style={styles.bottomRow}>
        <Text style={styles.price}>{formatLkr(batch.pricePerKg)} / kg</Text>
        <View style={styles.right}>
          <Text>{formatKg(batch.availableKg)} available</Text>
          <Text style={styles.small}>
            {GRADE_LABELS[batch.qualityGrade]} · of {formatKg(batch.estimatedYieldKg)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  flex: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start' },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  muted: { color: COLORS.muted },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12 },
  price: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  right: { alignItems: 'flex-end' },
  small: { fontSize: 12, color: COLORS.muted },
});
