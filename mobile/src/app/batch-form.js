// Farmer: add a new harvest, or edit / delete one (when opened with an id).
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { createBatch, deleteBatch, getBatch, getErrorMessage, updateBatch } from '../api';
import { useAuth } from '../AuthContext';
import DateField from '../components/DateField';
import { AppButton, Choice, ErrorBox, Input, Loading } from '../components/ui';
import { COLORS } from '../constants';
import { confirmAction, formatKg, parseIsoDate, tomorrow } from '../utils';

export default function BatchForm() {
  const { user } = useAuth();
  const { id } = useLocalSearchParams(); // set when editing an existing harvest
  const isEditing = !!id;

  // One state variable per form field
  const [cropName, setCropName] = useState('');
  const [variety, setVariety] = useState('');
  const [qualityGrade, setQualityGrade] = useState('GRADE_A');
  const [yieldKg, setYieldKg] = useState('');
  const [price, setPrice] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [districtHub, setDistrictHub] = useState(user.districtHub);
  const [reservedKg, setReservedKg] = useState(0); // kg already pre-ordered (edit only)

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  // When editing, load the harvest and fill the form
  useEffect(() => {
    if (!isEditing) return;
    getBatch(id)
      .then((batch) => {
        setCropName(batch.cropName);
        setVariety(batch.variety);
        setQualityGrade(batch.qualityGrade);
        setYieldKg(String(batch.estimatedYieldKg));
        setPrice(Number(batch.pricePerKg).toFixed(2));
        setHarvestDate(batch.expectedHarvestDate);
        setDistrictHub(batch.districtHub);
        setReservedKg(batch.estimatedYieldKg - batch.availableKg);
      })
      .catch((e) => setLoadError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);

  // Same rules as the backend, so the user sees mistakes before sending
  function validate() {
    const found = {};
    if (!cropName.trim()) found.cropName = 'Enter the crop, e.g. Carrot.';
    if (!variety.trim()) found.variety = 'Enter the variety, e.g. Nantes.';
    if (!(Number(yieldKg) > 0)) found.yieldKg = 'Enter kilograms above 0.';
    if (!(Number(price) > 0)) found.price = 'Enter a price above 0.';
    const date = parseIsoDate(harvestDate);
    if (!date || date < tomorrow()) found.harvestDate = 'Choose a date after today.';
    if (!districtHub.trim()) found.districtHub = 'Enter the district hub.';
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    const batch = {
      cropName: cropName.trim(),
      variety: variety.trim(),
      qualityGrade,
      estimatedYieldKg: Number(yieldKg),
      pricePerKg: Number(price),
      expectedHarvestDate: harvestDate,
      districtHub: districtHub.trim(),
    };
    setSaving(true);
    setServerError('');
    try {
      if (isEditing) {
        await updateBatch(id, batch);
      } else {
        await createBatch({ ...batch, farmerId: user.id });
      }
      router.back(); // the list reloads itself when it is shown again
    } catch (e) {
      setServerError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  function handleDelete() {
    confirmAction('Delete harvest', 'Delete ' + cropName + '? This cannot be undone.', 'Delete', async () => {
      setSaving(true);
      try {
        await deleteBatch(id);
        router.back();
      } catch (e) {
        // e.g. "A batch with contract history cannot be deleted."
        setServerError(getErrorMessage(e));
      } finally {
        setSaving(false);
      }
    });
  }

  if (loading) return <Loading />;
  if (loadError) return <ErrorBox message={loadError} />;

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: isEditing ? 'Edit harvest' : 'New harvest' }} />

      <Input label="Crop" placeholder="e.g. Carrot" value={cropName} onChangeText={setCropName} error={errors.cropName} />
      <Input label="Variety" placeholder="e.g. Nantes" value={variety} onChangeText={setVariety} error={errors.variety} />

      <Text style={styles.label}>Quality grade</Text>
      <Choice
        value={qualityGrade}
        onChange={setQualityGrade}
        options={[
          { value: 'GRADE_A', label: 'Grade A', icon: 'star' },
          { value: 'GRADE_B', label: 'Grade B', icon: 'star-half' },
        ]}
      />

      <View style={styles.row}>
        <Input
          style={styles.half}
          label="Estimated yield (kg)"
          value={yieldKg}
          onChangeText={setYieldKg}
          keyboardType="decimal-pad"
          error={errors.yieldKg}
        />
        <Input
          style={styles.half}
          label="Price per kg (Rs.)"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          error={errors.price}
        />
      </View>
      {reservedKg > 0 ? (
        <Text style={styles.hint}>{formatKg(reservedKg)} is already pre-ordered, so the yield can't go below that.</Text>
      ) : null}

      <DateField
        label="Expected harvest date"
        value={harvestDate}
        onChange={setHarvestDate}
        minimumDate={tomorrow()}
        error={errors.harvestDate}
      />

      <Input
        label="District hub"
        placeholder="e.g. Dambulla"
        value={districtHub}
        onChangeText={setDistrictHub}
        error={errors.districtHub}
      />

      {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

      <AppButton
        title={isEditing ? 'Save changes' : 'List harvest'}
        icon="checkmark"
        onPress={handleSave}
        loading={saving}
      />
      {isEditing ? (
        <AppButton
          title="Delete harvest"
          icon="trash-outline"
          variant="danger"
          onPress={handleDelete}
          disabled={saving}
          style={styles.delete}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  hint: { color: COLORS.muted, marginTop: -8, marginBottom: 12 },
  serverError: { color: COLORS.danger, marginBottom: 12 },
  delete: { marginTop: 12 },
});
