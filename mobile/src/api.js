// All calls to the Aswanna backend live in this one file.
import axios from 'axios';

// The address comes from the .env file (EXPO_PUBLIC_ variables are readable in the app)
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8081/api/v1';

// One axios instance with the base address.
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// After login, every request carries the token: "Authorization: Bearer <token>".
// The backend reads who we are from it, so a buyer can only change their own orders.
export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = 'Bearer ' + token;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// If the token has expired the backend answers 401; AuthContext then logs the user out.
let onLoggedOut = null;
export function setOnLoggedOut(callback) {
  onLoggedOut = callback;
}
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = Boolean(api.defaults.headers.common.Authorization);
    if (hadToken && error.response && error.response.status === 401 && onLoggedOut) {
      onLoggedOut();
    }
    return Promise.reject(error);
  }
);

// Turn any error into a sentence we can show to the user.
// The backend sends {"message": "..."} or, for form errors, {"fieldName": "error text"}.
export function getErrorMessage(error) {
  if (!error.response) {
    return 'Cannot reach the server (' + API_URL + '). Is the backend running and is the phone on the same Wi-Fi?';
  }
  const data = error.response.data;
  if (data && data.message) return data.message;
  if (data && typeof data === 'object') return Object.values(data).join('\n');
  return 'Request failed (' + error.response.status + ').';
}

// ---------- Parties (farmers and buyers) ----------

export async function getParties(role) {
  const response = await api.get('/parties', { params: role ? { role } : {} });
  return response.data;
}

export async function getParty(id) {
  const response = await api.get('/parties/' + id);
  return response.data;
}

// ---------- Login ----------
// Both return { token, party }

export async function login(email, password) {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
}

export async function registerAccount(details) {
  const response = await api.post('/auth/register', details);
  return response.data;
}

// Edit my name, phone and district hub
export async function updateParty(id, details) {
  const response = await api.put('/parties/' + id, details);
  return response.data;
}

export async function changePassword(id, currentPassword, newPassword) {
  await api.patch('/parties/' + id + '/password', { currentPassword, newPassword });
}

// ---------- Notifications ----------

export async function getNotifications(partyId) {
  const response = await api.get('/parties/' + partyId + '/notifications');
  return response.data;
}

export async function getUnreadCount(partyId) {
  const response = await api.get('/parties/' + partyId + '/notifications/unread-count');
  return response.data.unread;
}

export async function markNotificationRead(id) {
  await api.patch('/notifications/' + id + '/read');
}

export async function markAllNotificationsRead(partyId) {
  await api.patch('/parties/' + partyId + '/notifications/read-all');
}

// ---------- Harvest batches ----------

// filters can have: crop, hub, maxPrice, fromDate, toDate (empty ones are skipped)
export async function getBatches(filters = {}) {
  const params = {};
  for (const key in filters) {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
      params[key] = filters[key];
    }
  }
  const response = await api.get('/batches', { params });
  return response.data;
}

export async function getBatch(id) {
  const response = await api.get('/batches/' + id);
  return response.data;
}

export async function createBatch(batch) {
  const response = await api.post('/batches', batch);
  return response.data;
}

export async function updateBatch(id, batch) {
  const response = await api.put('/batches/' + id, batch);
  return response.data;
}

export async function deleteBatch(id) {
  await api.delete('/batches/' + id);
}

// ---------- Forward contracts (pre-orders) ----------

// filters: { buyerId } for a buyer's orders, { farmerId } for orders on a farmer's harvests
export async function getContracts(filters = {}) {
  const response = await api.get('/contracts', { params: filters });
  return response.data;
}

// One contract with crop, both parties' contacts and the timeline dates
export async function getContract(id) {
  const response = await api.get('/contracts/' + id);
  return response.data;
}

export async function createContract(contract) {
  const response = await api.post('/contracts', contract);
  return response.data;
}

export async function changeContractStatus(id, contractStatus) {
  const response = await api.patch('/contracts/' + id + '/status', { contractStatus });
  return response.data;
}

// Buyer pays the 30% deposit into escrow (paymentStatus -> DEPOSIT_PAID)
export async function payDeposit(id) {
  const response = await api.patch('/contracts/' + id + '/payment', { paymentStatus: 'DEPOSIT_PAID' });
  return response.data;
}

// Buyer rates the farmer (1-5 stars) after delivery
export async function rateContract(id, stars, comment) {
  const response = await api.post('/contracts/' + id + '/rating', { stars, comment });
  return response.data;
}
