// Small reusable building blocks: buttons, inputs, badges, stars and loading/empty/error boxes.
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants';

// A button. variant: 'primary' (green), 'outline', 'danger' (red text) or 'light'
export function AppButton({ title, onPress, icon, variant = 'primary', loading = false, disabled = false, style }) {
  const isPrimary = variant === 'primary';
  const textColor = isPrimary ? COLORS.white : variant === 'danger' ? COLORS.danger : COLORS.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.button, styles[variant], (disabled || loading) && styles.disabled, style]}>
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.buttonRow}>
          {icon ? <Ionicons name={icon} size={18} color={textColor} style={styles.buttonIcon} /> : null}
          <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// A text box with a label above it and an error message below it
export function Input({ label, error, style, ...props }) {
  return (
    <View style={[styles.inputBox, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, error && styles.inputError]}
        placeholderTextColor="#999"
        {...props}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

// Pick one of a few options (e.g. Farmer / Hotel). options = [{ value, label, icon }]
export function Choice({ options, value, onChange }) {
  return (
    <View style={styles.choiceRow}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <TouchableOpacity
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.choice, selected && styles.choiceSelected]}>
            {option.icon ? (
              <Ionicons name={option.icon} size={18} color={selected ? COLORS.white : COLORS.primary} />
            ) : null}
            <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// A small coloured label, e.g. "Open" or "Confirmed"
export function Badge({ label, color }) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

// 1-5 stars. If onChange is given, the user can tap a star to choose.
export function Stars({ value, size = 18, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <View style={styles.starsRow}>
      {stars.map((n) => {
        let name = 'star-outline';
        if (value >= n) name = 'star';
        else if (value >= n - 0.5) name = 'star-half';
        const icon = <Ionicons key={n} name={name} size={size} color="#F9A825" />;
        return onChange ? (
          <TouchableOpacity key={n} onPress={() => onChange(n)} style={styles.starButton}>
            {icon}
          </TouchableOpacity>
        ) : (
          icon
        );
      })}
    </View>
  );
}

// Shows a farmer's average rating, e.g. ★★★★☆ 4.2 (5)
export function RatingText({ party }) {
  if (!party || party.role !== 'FARMER') return null;
  if (!party.ratingCount) return <Text style={styles.muted}>No ratings yet</Text>;
  return (
    <View style={styles.starsRow}>
      <Stars value={party.averageRating} size={16} />
      <Text style={styles.ratingText}>
        {party.averageRating.toFixed(1)} ({party.ratingCount} rating{party.ratingCount === 1 ? '' : 's'})
      </Text>
    </View>
  );
}

// A small box with a big number and a label, used on the profile screens
export function StatBox({ icon, value, label }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={22} color={COLORS.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// One buyer review: stars, comment and crop
export function ReviewItem({ stars, comment, about }) {
  return (
    <View style={styles.review}>
      <Stars value={stars} size={16} />
      {comment ? <Text style={styles.reviewComment}>“{comment}”</Text> : null}
      {about ? <Text style={styles.muted}>{about}</Text> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}

export function ErrorBox({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={48} color={COLORS.muted} />
      <Text style={styles.centerTitle}>Could not load</Text>
      <Text style={styles.centerText}>{message}</Text>
      {onRetry ? <AppButton title="Try again" icon="refresh" onPress={onRetry} style={styles.retry} /> : null}
    </View>
  );
}

export function Empty({ icon = 'leaf-outline', title, text }) {
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={48} color={COLORS.primaryLight} />
      <Text style={styles.centerTitle}>{title}</Text>
      {text ? <Text style={styles.centerText}>{text}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 10, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: COLORS.primary },
  outline: { borderWidth: 1.5, borderColor: COLORS.primary, backgroundColor: COLORS.white },
  danger: { backgroundColor: 'transparent' },
  light: { backgroundColor: COLORS.primaryLight },
  disabled: { opacity: 0.5 },
  buttonRow: { flexDirection: 'row', alignItems: 'center' },
  buttonIcon: { marginRight: 6 },
  buttonText: { fontSize: 15, fontWeight: '600' },

  inputBox: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
  },
  inputError: { borderColor: COLORS.danger },
  errorText: { color: COLORS.danger, fontSize: 13, marginTop: 4 },

  choiceRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  choice: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
  },
  choiceSelected: { backgroundColor: COLORS.primary },
  choiceText: { color: COLORS.primary, fontWeight: '600' },
  choiceTextSelected: { color: COLORS.white },

  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '600', color: COLORS.text },

  starsRow: { flexDirection: 'row', alignItems: 'center' },
  starButton: { padding: 4 },
  ratingText: { marginLeft: 6, color: COLORS.muted },
  muted: { color: COLORS.muted },

  stat: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 1,
  },
  statValue: { fontSize: 18, fontWeight: '700', marginTop: 4, color: COLORS.text },
  statLabel: { fontSize: 12, color: COLORS.muted, textAlign: 'center' },
  review: { backgroundColor: COLORS.white, borderRadius: 10, padding: 12, marginBottom: 8 },
  reviewComment: { fontStyle: 'italic', marginTop: 4, color: COLORS.text },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, minHeight: 260 },
  centerTitle: { fontSize: 17, fontWeight: '600', marginTop: 10, color: COLORS.text, textAlign: 'center' },
  centerText: { color: COLORS.muted, textAlign: 'center', marginTop: 6 },
  retry: { marginTop: 16 },
});
