// Register a new farmer or hotel/restaurant buyer.
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { getErrorMessage, registerAccount } from '../api';
import { useAuth } from '../AuthContext';
import { AppButton, Choice, Input } from '../components/ui';
import { COLORS } from '../constants';

export default function Register() {
  const { signIn } = useAuth();

  const [role, setRole] = useState('HORECA_BUYER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [districtHub, setDistrictHub] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  // Check the form before sending it to the server
  function validate() {
    const found = {};
    if (!name.trim()) found.name = 'Enter your name or business name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter a valid email address.';
    if (!districtHub.trim()) found.districtHub = 'Enter your district hub, e.g. Dambulla.';
    if (password.length < 6) found.password = 'Use at least 6 characters.';
    if (password !== password2) found.password2 = 'The two passwords are not the same.';
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  async function handleRegister() {
    if (!validate()) return;
    setSaving(true);
    setServerError('');
    try {
      const result = await registerAccount({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        role,
        districtHub: districtHub.trim(),
        password,
      });
      await signIn(result); // saves the login token and the new user
      router.replace('/');
    } catch (error) {
      setServerError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>I am a…</Text>
      <Choice
        value={role}
        onChange={setRole}
        options={[
          { value: 'HORECA_BUYER', label: 'Hotel / Restaurant', icon: 'restaurant-outline' },
          { value: 'FARMER', label: 'Farmer', icon: 'leaf-outline' },
        ]}
      />

      <Input
        label={role === 'FARMER' ? 'Farm or farmer name' : 'Hotel / restaurant name'}
        value={name}
        onChangeText={setName}
        error={errors.name}
      />
      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />
      <Input label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Input
        label="District hub"
        placeholder="e.g. Dambulla, Nuwara Eliya, Colombo"
        value={districtHub}
        onChangeText={setDistrictHub}
        error={errors.districtHub}
      />
      <Input
        label="Password (at least 6 characters)"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        error={errors.password}
      />
      <Input
        label="Confirm password"
        value={password2}
        onChangeText={setPassword2}
        secureTextEntry
        autoCapitalize="none"
        error={errors.password2}
      />

      {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

      <AppButton title="Create account" icon="checkmark" onPress={handleRegister} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  heading: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  serverError: { color: COLORS.danger, marginBottom: 12 },
});
