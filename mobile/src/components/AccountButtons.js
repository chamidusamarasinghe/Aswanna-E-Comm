// Account buttons for the profile screens: edit profile, change password, language, log out.
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../AuthContext';
import { COLORS } from '../constants';
import { useLanguage } from '../i18n';
import { confirmAction } from '../utils';
import { AppButton, Choice } from './ui';

export default function AccountButtons() {
  const { signOut } = useAuth();
  const { t, language, setLanguage } = useLanguage();

  // Log out and go straight to the login screen
  async function switchAccount() {
    await signOut();
    router.replace('/login');
  }

  function logOut() {
    confirmAction(t('logOut'), 'Do you want to log out?', t('logOut'), async () => {
      await signOut();
      router.replace('/welcome');
    });
  }

  return (
    <View style={styles.box}>
      <AppButton title={t('editProfile')} icon="create-outline" variant="outline" onPress={() => router.push('/edit-profile')} />
      <AppButton title={t('changePassword')} icon="key-outline" variant="outline" onPress={() => router.push('/change-password')} />

      <Text style={styles.label}>{t('language')}</Text>
      <Choice
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'en', label: 'English', icon: 'language-outline' },
          { value: 'si', label: 'සිංහල', icon: 'language-outline' },
        ]}
      />

      <AppButton title={t('switchAccount')} icon="swap-horizontal" variant="outline" onPress={switchAccount} />
      <AppButton title={t('logOut')} icon="log-out-outline" variant="danger" onPress={logOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8, marginTop: 20 },
  label: { fontWeight: '600', color: COLORS.text, marginTop: 8 },
});
