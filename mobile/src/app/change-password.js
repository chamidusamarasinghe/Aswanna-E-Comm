// Change my password: type the current one, then the new one twice.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { changePassword, getErrorMessage } from '../api';
import { useAuth } from '../AuthContext';
import { AppButton, Input } from '../components/ui';
import { COLORS } from '../constants';
import { useLanguage } from '../i18n';
import { showMessage } from '../utils';

export default function ChangePassword() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [next2, setNext2] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (next.length < 6) {
      setError('The new password needs at least 6 characters.');
      return;
    }
    if (next !== next2) {
      setError('The two new passwords are not the same.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await changePassword(user.id, current, next);
      showMessage('Done', 'Your password was changed.');
      router.back();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Input label="Current password" value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" />
      <Input label="New password" value={next} onChangeText={setNext} secureTextEntry autoCapitalize="none" />
      <Input label="New password again" value={next2} onChangeText={setNext2} secureTextEntry autoCapitalize="none" />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <AppButton title={t('save')} icon="key-outline" onPress={handleSave} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  error: { color: COLORS.danger, marginBottom: 12 },
});
