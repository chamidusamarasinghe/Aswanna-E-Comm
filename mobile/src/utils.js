// Small helper functions used by many screens.
import { Alert, Platform } from 'react-native';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// 17550 -> "Rs. 17,550.00"
export function formatLkr(amount) {
  const [whole, cents] = Number(amount).toFixed(2).split('.');
  return 'Rs. ' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + cents;
}

// 1500 -> "1,500 kg"
export function formatKg(kg) {
  const text = Number.isInteger(kg) ? String(kg) : Number(kg).toFixed(1);
  return text.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' kg';
}

// "2027-03-15" -> "15 Mar 2027"
export function formatDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return day + ' ' + MONTHS[month - 1] + ' ' + year;
}

// "2026-12-15T18:05:00" -> "15 Dec 2026, 6:05 PM"
export function formatDateTime(isoDateTime) {
  if (!isoDateTime) return '';
  const time = isoDateTime.slice(11, 16); // "18:05"
  if (!time) return formatDate(isoDateTime);
  let [hour, minute] = time.split(':').map(Number);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 === 0 ? 12 : hour % 12;
  return formatDate(isoDateTime) + ', ' + hour + ':' + String(minute).padStart(2, '0') + ' ' + ampm;
}

// Date object -> "2027-03-15" (the format the API uses)
export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

// "2027-03-15" -> Date object (or null if the text is not a valid date)
export function parseIsoDate(text) {
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const [y, m, d] = text.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : null;
}

// Tomorrow at midnight: the earliest harvest date the backend accepts
export function tomorrow() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1);
  return date;
}

// Ask "Are you sure?" and run onYes if the user agrees (works on phone and web)
export function confirmAction(title, message, yesText, onYes) {
  if (Platform.OS === 'web') {
    if (window.confirm(title + '\n\n' + message)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'No', style: 'cancel' },
    { text: yesText, onPress: onYes },
  ]);
}

// Show a simple message box
export function showMessage(title, message) {
  if (Platform.OS === 'web') {
    window.alert(title + '\n\n' + message);
  } else {
    Alert.alert(title, message);
  }
}
