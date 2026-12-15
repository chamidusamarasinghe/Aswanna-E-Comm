// A date box. Tapping it opens the phone's calendar.
// value is a text date like "2027-03-15" (or empty).
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '../constants';
import { formatDate, parseIsoDate, toIsoDate } from '../utils';
import { Input } from './ui';

export default function DateField({ label, value, onChange, minimumDate, error, clearable }) {
  const [showPicker, setShowPicker] = useState(false);

  // The calendar does not work in a web browser, so there we just type the date
  if (Platform.OS === 'web') {
    return <Input label={label} placeholder="YYYY-MM-DD" value={value || ''} onChangeText={onChange} error={error} />;
  }

  function handlePick(event, date) {
    setShowPicker(false);
    if (event.type === 'set' && date) {
      onChange(toIsoDate(date));
    }
  }

  return (
    <View style={styles.box}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        <TouchableOpacity style={[styles.field, error && styles.fieldError]} onPress={() => setShowPicker(true)}>
          <Text style={value ? styles.value : styles.placeholder}>{value ? formatDate(value) : 'Choose date'}</Text>
          <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        {clearable && value ? (
          <TouchableOpacity onPress={() => onChange('')} style={styles.clear}>
            <Ionicons name="close-circle" size={22} color={COLORS.muted} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {showPicker ? (
        <DateTimePicker
          value={parseIsoDate(value) || minimumDate || new Date()}
          mode="date"
          minimumDate={minimumDate}
          onChange={handlePick}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginBottom: 14 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center' },
  field: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  fieldError: { borderColor: COLORS.danger },
  value: { fontSize: 15, color: COLORS.text },
  placeholder: { fontSize: 15, color: '#999' },
  clear: { marginLeft: 6 },
  error: { color: COLORS.danger, fontSize: 13, marginTop: 4 },
});
