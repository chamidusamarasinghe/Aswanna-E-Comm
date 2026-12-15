// Edit my name, phone and district hub. Email and role stay the same.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { getErrorMessage, updateParty } from '../api';
import { useAuth } from '../AuthContext';
import { AppButton, Input } from '../components/ui';
import { COLORS } from '../constants';
import { useLanguage } from '../i18n';

export default function EditProfile() {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();

  // Start the form with the current values
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [districtHub, setDistrictHub] = useState(user.districtHub);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!name.trim() || !districtHub.trim()) {
      setError('Name and district hub are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const party = await updateParty(user.id, {
        name: name.trim(),
        phone: phone.trim() || null,
        districtHub: districtHub.trim(),
      });
      await updateUser(party);
      router.back();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.email}>{user.email}</Text>
      <Input label="Name" value={name} onChangeText={setName} />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Input label="District hub" value={districtHub} onChangeText={setDistrictHub} />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AppButton title={t('save')} icon="checkmark" onPress={handleSave} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  email: { color: COLORS.muted, marginBottom: 12 },
  error: { color: COLORS.danger, marginBottom: 12 },
});
