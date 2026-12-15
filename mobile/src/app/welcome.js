// Welcome screen: create an account or log in.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { API_URL } from '../api';
import { AppButton } from '../components/ui';
import { COLORS } from '../constants';
import { useLanguage } from '../i18n';

export default function Welcome() {
  const { t, language, setLanguage } = useLanguage();

  return (
    <SafeAreaView style={styles.screen}>
      {/* Language switch at the top */}
      <TouchableOpacity style={styles.language} onPress={() => setLanguage(language === 'en' ? 'si' : 'en')}>
        <Ionicons name="language-outline" size={18} color={COLORS.primary} />
        <Text style={styles.languageText}>{language === 'en' ? 'සිංහල' : 'English'}</Text>
      </TouchableOpacity>

      <View style={styles.hero}>
        <Ionicons name="leaf" size={72} color={COLORS.primary} />
        <Text style={styles.title}>Aswanna</Text>
        <Text style={styles.sinhala}>අස්වැන්න</Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>

      <View style={styles.buttons}>
        <AppButton title={t('createAccount')} icon="person-add-outline" onPress={() => router.push('/register')} />
        <AppButton
          title={t('haveAccount')}
          icon="log-in-outline"
          variant="outline"
          onPress={() => router.push('/login')}
        />
        <Text style={styles.server}>Server: {API_URL}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background, padding: 24 },
  language: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end', padding: 6 },
  languageText: { color: COLORS.primary, fontWeight: '600' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 40, fontWeight: '800', color: COLORS.primary, marginTop: 8 },
  sinhala: { fontSize: 20, color: COLORS.brown, marginBottom: 16 },
  tagline: { fontSize: 16, textAlign: 'center', color: COLORS.muted, maxWidth: 320 },
  buttons: { gap: 12 },
  server: { textAlign: 'center', fontSize: 12, color: '#AAA', marginTop: 4 },
});
