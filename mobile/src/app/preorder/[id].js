// Buyer: choose how many kg to pre-order. Shows the total and the 30% deposit as you type.
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { createContract, getBatch, getErrorMessage, payDeposit } from '../../api';
import { useAuth } from '../../AuthContext';
import { AppButton, ErrorBox, Input, Loading } from '../../components/ui';
import { COLORS, DEPOSIT_RATE } from '../../constants';
import { formatDate, formatKg, formatLkr } from '../../utils';

// A "label .......... value" line
function Line({ label, value, bold }) {
  return (
    <View style={styles.line}>
      <Text style={bold ? styles.bold : null}>{label}</Text>
      <Text style={bold ? [styles.bold, styles.green] : null}>{value}</Text>
    </View>
  );
}

export default function PreOrder() {
  const { user } = useAuth();
  const { id } = useLocalSearchParams();
  const [batch, setBatch] = useState(null);
  const [kg, setKg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [contract, setContract] = useState(null); // set after the order is placed

  useEffect(() => {
    getBatch(id)
      .then(setBatch)
      .catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  if (error && !batch) return <ErrorBox message={error} />;
  if (!batch) return <Loading />;

  async function placeOrder() {
    setSaving(true);
    setError('');
    try {
      setContract(await createContract({ batchId: batch.id, buyerId: user.id, contractedKg: Number(kg) }));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  async function handlePayDeposit() {
    setSaving(true);
    setError('');
    try {
      setContract(await payDeposit(contract.id));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  // ----- After the order is placed: success screen -----
  if (contract) {
    const paid = contract.paymentStatus === 'DEPOSIT_PAID';
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.center}>
          <Ionicons name="checkmark-circle" size={72} color={COLORS.primary} />
          <Text style={styles.successTitle}>Pre-order placed</Text>
          <Text style={styles.muted}>
            {formatKg(contract.contractedKg)} of {batch.cropName} at {formatLkr(contract.lockedUnitPrice)}/kg
          </Text>
        </View>

        <View style={styles.card}>
          <Line label="Total" value={formatLkr(contract.totalAmount)} />
          <Line label="Deposit (30%)" value={formatLkr(contract.advanceDeposit)} bold />
          <Line label="Harvest" value={formatDate(batch.expectedHarvestDate)} />
          <Line label="Deposit status" value={paid ? 'Paid – held in escrow' : 'Not paid yet'} />
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {!paid ? (
          <AppButton
            title={'Pay deposit ' + formatLkr(contract.advanceDeposit)}
            icon="card-outline"
            onPress={handlePayDeposit}
            loading={saving}
            style={styles.button}
          />
        ) : null}
        <AppButton
          title="Go to My contracts"
          icon="document-text-outline"
          variant={paid ? 'primary' : 'outline'}
          onPress={() => router.replace('/(buyer)/contracts')}
          style={styles.button}
        />
      </ScrollView>
    );
  }

  // ----- Order form -----
  const amount = Number(kg);
  let kgError = '';
  if (kg && !(amount > 0)) kgError = 'Enter kilograms above 0.';
  else if (amount > batch.availableKg) kgError = 'Only ' + formatKg(batch.availableKg) + ' is available.';

  const total = amount > 0 ? Math.round(amount * batch.pricePerKg * 100) / 100 : 0;
  const deposit = Math.round(total * DEPOSIT_RATE * 100) / 100;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>
        {batch.cropName} · {batch.variety}
      </Text>
      <Text style={styles.muted}>
        {batch.districtHub} · harvest {formatDate(batch.expectedHarvestDate)} · {formatKg(batch.availableKg)} available
      </Text>

      <Input
        style={styles.input}
        label="Quantity (kg)"
        value={kg}
        onChangeText={setKg}
        keyboardType="decimal-pad"
        error={kgError}
      />

      <View style={styles.card}>
        <Line label="Locked price" value={formatLkr(batch.pricePerKg) + ' / kg'} />
        <Line label="Quantity" value={amount > 0 ? formatKg(amount) : '—'} />
        <View style={styles.divider} />
        <Line label="Total" value={formatLkr(total)} />
        <Line label="Advance deposit (30%)" value={formatLkr(deposit)} bold />
        <Line label="Pay on delivery" value={formatLkr(total - deposit)} />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton
        title="Place pre-order"
        icon="cart-outline"
        disabled={!kg || !!kgError}
        loading={saving}
        onPress={placeOrder}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  title: { fontSize: 20, fontWeight: '700' },
  muted: { color: COLORS.muted, textAlign: 'center' },
  input: { marginTop: 20 },
  card: { backgroundColor: COLORS.white, borderRadius: 12, padding: 16, marginVertical: 16, elevation: 2 },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  bold: { fontWeight: '700', fontSize: 16 },
  green: { color: COLORS.primary },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 6 },
  error: { color: COLORS.danger, marginBottom: 12 },
  center: { alignItems: 'center', marginTop: 20 },
  successTitle: { fontSize: 22, fontWeight: '700', marginVertical: 6 },
  button: { marginBottom: 10 },
});
