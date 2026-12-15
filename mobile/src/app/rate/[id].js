// Buyer: rate the farmer (1-5 stars + optional comment) after a delivered order.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { getErrorMessage, rateContract } from '../../api';
import { AppButton, Input, Stars } from '../../components/ui';
import { COLORS } from '../../constants';

const STAR_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export default function RateFarmer() {
  const { id, title } = useLocalSearchParams();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit() {
    setSaving(true);
    setError('');
    try {
      await rateContract(id, stars, comment.trim());
      router.back(); // My contracts reloads and shows the stars
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>How was this delivery?</Text>
      {title ? <Text style={styles.muted}>{title}</Text> : null}

      <View style={styles.stars}>
        <Stars value={stars} size={40} onChange={setStars} />
      </View>
      <Text style={styles.word}>{STAR_WORDS[stars] || 'Tap a star'}</Text>

      <Input
        label="Comment (optional)"
        placeholder="e.g. Fresh carrots, delivered on time"
        value={comment}
        onChangeText={setComment}
        multiline
        maxLength={500}
        style={styles.comment}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <AppButton title="Submit rating" icon="send" disabled={stars === 0} loading={saving} onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, alignItems: 'stretch' },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  muted: { color: COLORS.muted, textAlign: 'center', marginBottom: 16 },
  stars: { alignItems: 'center' },
  word: { textAlign: 'center', fontSize: 16, color: COLORS.muted, marginVertical: 8 },
  comment: { marginTop: 12 },
  error: { color: COLORS.danger, marginBottom: 12 },
});
