// One contract (pre-order) shown as a card. Buttons for the screen go in `children`.
// Tapping the card opens the contract details screen.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS, PAYMENT_COLORS, PAYMENT_LABELS, STATUS_COLORS } from '../constants';
import { useLanguage } from '../i18n';
import { formatDate, formatKg, formatLkr } from '../utils';
import { Badge, Stars } from './ui';

export default function ContractCard({ contract, title, subtitle, children }) {
  const { t } = useLanguage();

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => router.push('/contract/' + contract.id)}>
        <View style={styles.topRow}>
          <View style={styles.flex}>
            <Text style={styles.title}>{title || 'Contract #' + contract.id}</Text>
            <Text style={styles.muted}>
              Contract #{contract.id} · {formatDate(contract.createdAt)}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          <Badge label={t('status.' + contract.contractStatus)} color={STATUS_COLORS[contract.contractStatus]} />
          <Ionicons name="chevron-forward" size={18} color={COLORS.muted} style={styles.chevron} />
        </View>

        <View style={styles.row}>
          <Text>
            {formatKg(contract.contractedKg)} × {formatLkr(contract.lockedUnitPrice)}
          </Text>
          <Text style={styles.total}>{formatLkr(contract.totalAmount)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.muted}>Deposit (30%): {formatLkr(contract.advanceDeposit)}</Text>
          <Badge label={PAYMENT_LABELS[contract.paymentStatus]} color={PAYMENT_COLORS[contract.paymentStatus]} />
        </View>

        {contract.ratingStars ? (
          <View style={styles.rating}>
            <Stars value={contract.ratingStars} size={16} />
            {contract.ratingComment ? <Text style={styles.comment}>“{contract.ratingComment}”</Text> : null}
          </View>
        ) : null}
      </TouchableOpacity>

      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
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
  chevron: { marginLeft: 4, marginTop: 2 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  muted: { color: COLORS.muted, fontSize: 13 },
  subtitle: { color: COLORS.text, fontSize: 13, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  total: { fontSize: 16, fontWeight: '700' },
  rating: { marginTop: 10 },
  comment: { fontStyle: 'italic', color: COLORS.muted, marginTop: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, marginTop: 12 },
});
