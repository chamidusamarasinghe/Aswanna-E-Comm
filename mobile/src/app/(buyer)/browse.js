// Buyer: find upcoming harvests by crop, harvest date, district hub and max price.
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { getBatches, getErrorMessage } from '../../api';
import { useAuth } from '../../AuthContext';
import BatchCard from '../../components/BatchCard';
import DateField from '../../components/DateField';
import { AppButton, Empty, ErrorBox, Input, Loading } from '../../components/ui';
import { COLORS } from '../../constants';
import { formatDate, formatLkr, parseIsoDate } from '../../utils';

export default function Browse() {
  const { user } = useAuth();

  // What the user is typing in the filter boxes
  const [crop, setCrop] = useState('');
  const [hub, setHub] = useState(user.districtHub);
  const [maxPrice, setMaxPrice] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterError, setFilterError] = useState('');

  // The filters actually used for the search (updated when "Show harvests" is pressed)
  const [filters, setFilters] = useState({ hub: user.districtHub });

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  async function load(searchFilters) {
    setError('');
    try {
      setBatches(await getBatches(searchFilters));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Search again when the tab is shown or the filters change
  useFocusEffect(
    useCallback(() => {
      load(filters);
    }, [filters])
  );

  function applyFilters(cropText = crop) {
    const from = parseIsoDate(fromDate);
    const to = parseIsoDate(toDate);
    if (maxPrice && !(Number(maxPrice) >= 0)) return setFilterError('Max price must be a number.');
    if (from && to && from > to) return setFilterError('“From” date must be before the “To” date.');
    setFilterError('');
    setShowFilters(false);
    setLoading(true);
    setFilters({ crop: cropText.trim(), hub: hub.trim(), maxPrice, fromDate, toDate });
  }

  function clearFilters() {
    setCrop('');
    setHub('');
    setMaxPrice('');
    setFromDate('');
    setToDate('');
    setFilterError('');
    setLoading(true);
    setFilters({});
  }

  // Short text showing which filters are on, e.g. "Dambulla · 1 Jan 2027 → 31 Mar 2027"
  const activeFilters = [];
  if (filters.hub) activeFilters.push(filters.hub);
  if (filters.fromDate || filters.toDate) {
    activeFilters.push((filters.fromDate ? formatDate(filters.fromDate) : '…') + ' → ' + (filters.toDate ? formatDate(filters.toDate) : '…'));
  }
  if (filters.maxPrice) activeFilters.push('≤ ' + formatLkr(filters.maxPrice) + '/kg');

  return (
    <View style={styles.screen}>
      {/* Search bar + filter button */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={COLORS.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crop (e.g. Carrot)"
            value={crop}
            onChangeText={setCrop}
            onSubmitEditing={() => applyFilters()}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name={showFilters ? 'close' : 'options-outline'} size={22} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {activeFilters.length > 0 || filters.crop ? (
        <View style={styles.activeRow}>
          <Text style={styles.activeText} numberOfLines={1}>
            {[filters.crop, ...activeFilters].filter(Boolean).join('  ·  ')}
          </Text>
          <TouchableOpacity onPress={clearFilters}>
            <Text style={styles.clear}>Clear</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Filter panel */}
      {showFilters ? (
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Harvest date between</Text>
          <View style={styles.row}>
            <View style={styles.half}>
              <DateField value={fromDate} onChange={setFromDate} clearable />
            </View>
            <View style={styles.half}>
              <DateField value={toDate} onChange={setToDate} minimumDate={parseIsoDate(fromDate) || undefined} clearable />
            </View>
          </View>
          <Input label="District hub" placeholder="e.g. Dambulla" value={hub} onChangeText={setHub} />
          <Input label="Max price per kg (Rs.)" value={maxPrice} onChangeText={setMaxPrice} keyboardType="decimal-pad" />
          {filterError ? <Text style={styles.error}>{filterError}</Text> : null}
          <AppButton title="Show harvests" icon="search" onPress={() => applyFilters()} />
        </View>
      ) : null}

      {/* Results */}
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={() => load(filters)} />
      ) : (
        <FlatList
          data={batches}
          keyExtractor={(item) => String(item.id)}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load(filters);
          }}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.count}>
              {batches.length} harvest{batches.length === 1 ? '' : 's'} found · sorted by harvest date
            </Text>
          }
          ListEmptyComponent={<Empty icon="basket-outline" title="No harvests match" text="Try another hub or dates, or tap Clear." />}
          renderItem={({ item }) => (
            <BatchCard batch={item} onPress={() => router.push({ pathname: '/batch/[id]', params: { id: item.id } })} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  searchRow: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 6 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
  },
  searchInput: { flex: 1, paddingVertical: 10, paddingHorizontal: 6, fontSize: 15 },
  filterButton: { backgroundColor: COLORS.primary, borderRadius: 10, width: 46, alignItems: 'center', justifyContent: 'center' },
  activeRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginBottom: 4 },
  activeText: { flex: 1, color: COLORS.primary, fontWeight: '600' },
  clear: { color: COLORS.danger, fontWeight: '600', paddingLeft: 8 },
  panel: { backgroundColor: COLORS.white, margin: 12, marginTop: 4, padding: 14, borderRadius: 12, elevation: 2 },
  panelTitle: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  row: { flexDirection: 'row', gap: 8 },
  half: { flex: 1 },
  error: { color: COLORS.danger, marginBottom: 10 },
  list: { paddingBottom: 24, flexGrow: 1 },
  count: { marginHorizontal: 16, marginVertical: 4, color: COLORS.muted, fontSize: 12 },
});
