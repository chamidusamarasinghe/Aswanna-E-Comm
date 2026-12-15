// Buyer: my pre-orders. Pay the deposit, cancel, or rate the farmer after delivery.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { changeContractStatus, getBatches, getContracts, getErrorMessage, payDeposit } from '../../api';
import { useAuth } from '../../AuthContext';
import ContractCard from '../../components/ContractCard';
import { AppButton, Empty, ErrorBox, Loading, StatBox } from '../../components/ui';
import { COLORS, STATUS_LABELS } from '../../constants';
import { formatLkr, confirmAction, showMessage } from '../../utils';

export default function MyContracts() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL'); // which status chip is selected

  async function load() {
    setError('');
    try {
      const [contracts, batches] = await Promise.all([getContracts({ buyerId: user.id }), getBatches()]);
      // Attach the crop name to each contract and show the newest first
      const list = contracts.map((contract) => {
        const batch = batches.find((b) => b.id === contract.batchId);
        return { contract, title: batch ? batch.cropName + ' · ' + batch.variety : null };
      });
      list.sort((a, b) => b.contract.id - a.contract.id);
      setItems(list);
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

  // Runs an API call for one contract, then reloads the list
  async function run(contractId, apiCall) {
    setBusyId(contractId);
    try {
      await apiCall();
      await load();
    } catch (e) {
      showMessage('Could not update', getErrorMessage(e));
    } finally {
      setBusyId(null);
    }
  }

  function handlePay(contract) {
    confirmAction('Pay deposit', 'Pay ' + formatLkr(contract.advanceDeposit) + ' into escrow?', 'Pay', () =>
      run(contract.id, () => payDeposit(contract.id))
    );
  }

  function handleCancel(contract) {
    const refund = contract.paymentStatus === 'DEPOSIT_PAID' ? ' Your deposit will be refunded.' : '';
    confirmAction('Cancel order', 'Cancel this pre-order?' + refund, 'Cancel order', () =>
      run(contract.id, () => changeContractStatus(contract.id, 'CANCELLED'))
    );
  }

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  // Summary numbers
  const all = items.map((item) => item.contract);
  const spent = all.filter((c) => c.contractStatus === 'DELIVERED').reduce((sum, c) => sum + c.totalAmount, 0);
  const inEscrow = all.filter((c) => c.paymentStatus === 'DEPOSIT_PAID').reduce((sum, c) => sum + c.advanceDeposit, 0);
  function countOf(status) {
    return status === 'ALL' ? all.length : all.filter((c) => c.contractStatus === status).length;
  }

  // Only show contracts with the chosen status
  const shown = statusFilter === 'ALL' ? items : items.filter((item) => item.contract.contractStatus === statusFilter);
  const chips = ['ALL', 'PRE_ORDERED', 'CONFIRMED', 'DELIVERED', 'CANCELLED'];

  return (
    <FlatList
      data={shown}
      keyExtractor={(item) => String(item.contract.id)}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View>
          <View style={styles.stats}>
            <StatBox icon="cash-outline" value={formatLkr(spent)} label="Spent on deliveries" />
            <StatBox icon="lock-closed-outline" value={formatLkr(inEscrow)} label="Deposits in escrow" />
          </View>
          {/* Status filter chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {chips.map((status) => {
              const selected = status === statusFilter;
              return (
                <TouchableOpacity
                  key={status}
                  onPress={() => setStatusFilter(status)}
                  style={[styles.chip, selected && styles.chipSelected]}>
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {status === 'ALL' ? 'All' : STATUS_LABELS[status]} ({countOf(status)})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      }
      ListEmptyComponent={
        statusFilter === 'ALL' ? (
          <Empty icon="document-text-outline" title="No contracts yet" text="Pre-order a harvest from the Browse tab." />
        ) : (
          <Empty icon="funnel-outline" title="No contracts with this status" text="Tap “All” to see every contract." />
        )
      }
      renderItem={({ item }) => {
        const c = item.contract;
        const isOpen = c.contractStatus === 'PRE_ORDERED' || c.contractStatus === 'CONFIRMED';
        const busy = busyId === c.id;
        return (
          <ContractCard contract={c} title={item.title}>
            {isOpen && c.paymentStatus === 'DEPOSIT_PENDING' ? (
              <AppButton title="Pay deposit" icon="card-outline" loading={busy} onPress={() => handlePay(c)} />
            ) : null}
            {isOpen ? (
              <AppButton title="Cancel" icon="close" variant="danger" disabled={busy} onPress={() => handleCancel(c)} />
            ) : null}
            {c.contractStatus === 'DELIVERED' && !c.ratingStars ? (
              <AppButton
                title="Rate farmer"
                icon="star-outline"
                onPress={() => router.push({ pathname: '/rate/[id]', params: { id: c.id, title: item.title } })}
              />
            ) : null}
          </ContractCard>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 8, flexGrow: 1 },
  stats: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 4 },
  chips: { gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  chip: { borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: COLORS.white },
  chipSelected: { backgroundColor: COLORS.primary },
  chipText: { color: COLORS.primary, fontWeight: '600', fontSize: 13 },
  chipTextSelected: { color: COLORS.white },
});
