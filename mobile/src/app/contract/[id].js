// Contract details: crop, money, both parties' contacts and a timeline of what happened.
// Farmers and buyers both open this screen (from a contract card or a notification).
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getContract, getErrorMessage } from '../../api';
import { useAuth } from '../../AuthContext';
import { AppButton, Badge, ErrorBox, Loading, Stars } from '../../components/ui';
import { COLORS, PAYMENT_COLORS, PAYMENT_LABELS, STATUS_COLORS } from '../../constants';
import { useLanguage } from '../../i18n';
import { formatDate, formatDateTime, formatKg, formatLkr } from '../../utils';

// One line in the money / details boxes
function Row({ label, value, bold }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, bold && styles.bold]}>{value}</Text>
    </View>
  );
}

// One step in the timeline. done = it happened (green), otherwise grey.
function Step({ icon, title, date, done, last, color }) {
  const dotColor = done ? color || COLORS.primary : COLORS.border;
  return (
    <View style={styles.step}>
      <View style={styles.stepLeft}>
        <View style={[styles.dot, { backgroundColor: dotColor }]}>
          <Ionicons name={icon} size={14} color={COLORS.white} />
        </View>
        {last ? null : <View style={styles.line} />}
      </View>
      <View style={styles.stepText}>
        <Text style={[styles.stepTitle, !done && styles.muted]}>{title}</Text>
        {done && date ? <Text style={styles.muted}>{formatDateTime(date)}</Text> : null}
        {!done ? <Text style={styles.muted}>Waiting</Text> : null}
      </View>
    </View>
  );
}

// Contact card for the other party, with call / email buttons
function Contact({ title, name, phone, email }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.name}>{name}</Text>
      <View style={styles.contactButtons}>
        {phone ? (
          <AppButton title={phone} icon="call-outline" variant="light" onPress={() => Linking.openURL('tel:' + phone)} />
        ) : null}
        {email ? (
          <AppButton title="Email" icon="mail-outline" variant="light" onPress={() => Linking.openURL('mailto:' + email)} />
        ) : null}
      </View>
    </View>
  );
}

export default function ContractDetails() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setError('');
    try {
      setContract(await getContract(id));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      load();
    }, [id])
  );

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  const c = contract;
  const isBuyer = user.role === 'HORECA_BUYER';
  const cancelled = c.contractStatus === 'CANCELLED';
  const paid = c.paymentStatus !== 'DEPOSIT_PENDING';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Crop and status */}
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <Text style={styles.title}>{c.cropName}</Text>
            <Text style={styles.muted}>
              {c.variety} · {c.districtHub} · Contract #{c.id}
            </Text>
          </View>
          <Badge label={t('status.' + c.contractStatus)} color={STATUS_COLORS[c.contractStatus]} />
        </View>
        <Row label="Expected harvest" value={formatDate(c.expectedHarvestDate)} />
        <Row label="Quantity" value={formatKg(c.contractedKg)} />
        <Row label="Locked price" value={formatLkr(c.lockedUnitPrice) + ' / kg'} />
      </View>

      {/* Money */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Payment</Text>
        <Row label="Total" value={formatLkr(c.totalAmount)} bold />
        <Row label="Deposit (30%)" value={formatLkr(c.advanceDeposit)} />
        <Row label="Balance on delivery" value={formatLkr(c.balanceOnDelivery)} />
        <View style={styles.badgeRow}>
          <Badge label={PAYMENT_LABELS[c.paymentStatus]} color={PAYMENT_COLORS[c.paymentStatus]} />
        </View>
      </View>

      {/* Timeline */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{t('timeline')}</Text>
        <Step icon="cart" title="Pre-ordered" date={c.createdAt} done />
        <Step icon="lock-closed" title="Deposit paid into escrow" date={c.depositPaidAt} done={paid} />
        {cancelled ? (
          <Step
            icon="close"
            title={paid ? 'Cancelled · deposit refunded' : 'Cancelled'}
            date={c.cancelledAt}
            done
            last
            color={COLORS.danger}
          />
        ) : (
          <>
            <Step
              icon="checkmark"
              title="Confirmed by farmer"
              date={c.confirmedAt}
              done={c.contractStatus === 'CONFIRMED' || c.contractStatus === 'DELIVERED'}
            />
            <Step
              icon="car"
              title={c.paymentStatus === 'RELEASED' ? 'Delivered · deposit paid to farmer' : 'Delivered'}
              date={c.deliveredAt}
              done={c.contractStatus === 'DELIVERED'}
            />
            <Step icon="star" title="Rated" date={c.ratedAt} done={Boolean(c.ratingStars)} last color="#F9A825" />
          </>
        )}
        {c.ratingStars ? (
          <View style={styles.rating}>
            <Stars value={c.ratingStars} size={18} />
            {c.ratingComment ? <Text style={styles.comment}>“{c.ratingComment}”</Text> : null}
          </View>
        ) : null}
      </View>

      {/* The other party */}
      {isBuyer ? (
        <Contact title="Farmer" name={c.farmerName} phone={c.farmerPhone} email={c.farmerEmail} />
      ) : (
        <Contact title="Buyer" name={c.buyerName} phone={c.buyerPhone} email={c.buyerEmail} />
      )}

      {/* Buyer shortcuts */}
      {isBuyer && c.contractStatus === 'DELIVERED' && !c.ratingStars ? (
        <AppButton title="Rate the farmer" icon="star-outline" onPress={() => router.push('/rate/' + c.id)} />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 40, gap: 12 },
  card: { backgroundColor: COLORS.white, borderRadius: 12, padding: 16, elevation: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8, color: COLORS.text },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  flex: { flex: 1 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  muted: { color: COLORS.muted, fontSize: 13 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  label: { color: COLORS.muted },
  value: { color: COLORS.text },
  bold: { fontWeight: '700', fontSize: 16 },
  badgeRow: { flexDirection: 'row', marginTop: 8 },
  step: { flexDirection: 'row', minHeight: 52 },
  stepLeft: { alignItems: 'center', width: 28 },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 2, backgroundColor: COLORS.border, marginVertical: 2 },
  stepText: { flex: 1, marginLeft: 10, paddingBottom: 12 },
  stepTitle: { fontWeight: '600', color: COLORS.text },
  rating: { marginTop: 4 },
  comment: { fontStyle: 'italic', color: COLORS.muted, marginTop: 2 },
  name: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  contactButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
