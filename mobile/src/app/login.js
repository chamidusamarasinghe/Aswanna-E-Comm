// Log in with email and password.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { getErrorMessage, login } from '../api';
import { useAuth } from '../AuthContext';
import { AppButton, Input } from '../components/ui';
import { COLORS } from '../constants';
import { useLanguage } from '../i18n';

export default function Login() {
  const { signIn } = useAuth();
  const { t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleLogin() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('The password has at least 6 characters.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const result = await login(email.trim(), password);
      await signIn(result); // saves the token and the user
      router.replace('/');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Input
        label={t('email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Input
        label={t('password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        onSubmitEditing={handleLogin}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton title={t('login')} icon="log-in-outline" onPress={handleLogin} loading={saving} />
      <AppButton
        title={t('noAccount')}
        variant="light"
        onPress={() => router.replace('/register')}
        style={styles.link}
      />

      <Text style={styles.note}>{t('firstLoginNote')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  error: { color: COLORS.danger, marginBottom: 12 },
  link: { marginTop: 8 },
  note: { color: COLORS.muted, fontSize: 13, marginTop: 20, textAlign: 'center' },
});
