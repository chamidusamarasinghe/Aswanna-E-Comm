// Farmer: pre-orders buyers placed on my harvests, with Confirm / Delivered / Cancel buttons.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { changeContractStatus, getBatches, getContracts, getErrorMessage } from '../../api';
import { useAuth } from '../../AuthContext';
import ContractCard from '../../components/ContractCard';
import { AppButton, Empty, ErrorBox, Loading } from '../../components/ui';
import { NEXT_STATUSES } from '../../constants';
import { confirmAction, showMessage } from '../../utils';

// Text for each button and the question we ask before doing it
const ACTIONS = {
  CONFIRMED: { label: 'Confirm', icon: 'checkmark', question: 'Confirm this order? You agree to supply it at the locked price.' },
  DELIVERED: { label: 'Mark delivered', icon: 'car-outline', question: 'Mark this order as delivered? The escrow deposit is released to you.' },
  CANCELLED: { label: 'Cancel', icon: 'close', question: 'Cancel this order? The kg go back to your harvest. This cannot be undone.' },
};

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null); // contract being updated

  async function load() {
    setError('');
    try {
      const [batches, contracts] = await Promise.all([getBatches(), getContracts()]);
      const myBatches = batches.filter((batch) => batch.farmerId === user.id);

      // Keep only contracts on my batches, and attach the batch so we can show its crop name
      const list = [];
      for (const contract of contracts) {
        const batch = myBatches.find((b) => b.id === contract.batchId);
        if (batch) list.push({ contract, batch });
      }
      list.sort((a, b) => b.contract.id - a.contract.id); // newest first
      setOrders(list);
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

  function changeStatus(contract, nextStatus) {
    confirmAction(ACTIONS[nextStatus].label, ACTIONS[nextStatus].question, ACTIONS[nextStatus].label, async () => {
      setBusyId(contract.id);
      try {
        await changeContractStatus(contract.id, nextStatus);
        await load();
      } catch (e) {
        showMessage('Could not update', getErrorMessage(e));
      } finally {
        setBusyId(null);
      }
    });
  }

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => String(item.contract.id)}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true);
        load();
      }}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Empty icon="receipt-outline" title="No orders yet" text="Pre-orders from buyers will appear here." />}
      renderItem={({ item }) => (
        <ContractCard
          contract={item.contract}
          title={item.batch.cropName + ' · ' + item.batch.variety}
          subtitle={'Buyer: ' + item.contract.buyerName}>
          {/* Only show the buttons the backend allows for this status */}
          {NEXT_STATUSES[item.contract.contractStatus].map((next) => (
            <AppButton
              key={next}
              title={ACTIONS[next].label}
              icon={ACTIONS[next].icon}
              variant={next === 'CANCELLED' ? 'danger' : 'primary'}
              loading={busyId === item.contract.id}
              onPress={() => changeStatus(item.contract, next)}
            />
          ))}
        </ContractCard>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 8, flexGrow: 1 },
});
