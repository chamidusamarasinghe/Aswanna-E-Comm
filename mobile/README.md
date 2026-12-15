# Aswanna mobile app

React Native (Expo SDK 58, Expo Router, JavaScript) frontend for the Aswanna forward-contract marketplace API in `D:\Aswanna`.

## Run

1. Start MySQL and the backend on port 8081 (see `D:\Aswanna\README.md`).
2. Check `.env`: `EXPO_PUBLIC_API_URL` must be this PC's LAN IP as the phone sees it (`ipconfig` → IPv4 address), for example `http://10.28.8.60:8081/api/v1`.
3. `npm start` (Metro runs on port 8082, because the backend uses 8081).
4. Phone on the same Wi-Fi/hotspot as the PC: open **Expo Go** and scan the QR code, or enter `exp://<PC-IP>:8082`.

After changing `.env`, restart with `npx expo start --port 8082 --clear`.

## Structure (plain JavaScript)

```
src/app/                    Screens (Expo Router: one file = one screen)
  _layout.js                which screens farmers / buyers / signed-out users can open
  index.js                  sends you to welcome, farmer tabs or buyer tabs
  welcome.js                Create account / Log in, English-Sinhala switch
  login.js, register.js     email + password (register also asks role, name, hub)
  edit-profile.js           change name, phone, district hub
  change-password.js        current password + new password twice
  notifications.js          my notifications; tap one to open its contract
  contract/[id].js          contract details: money, contacts, timeline
  (farmer)/batches.js       my harvests + "New harvest" button
  (farmer)/orders.js        orders on my harvests: Confirm / Mark delivered / Cancel
  batch-form.js             add / edit / delete a harvest
  (buyer)/browse.js         search harvests by crop, date range, hub, max price
  batch/[id].js             harvest details + farmer rating
  preorder/[id].js          pre-order with total and 30% deposit, then pay deposit
  (buyer)/contracts.js      my contracts: Pay deposit / Cancel / Rate farmer
  rate/[id].js              1-5 stars + comment
  (farmer)/profile.js       my details, sales numbers, escrow, buyer reviews
  (buyer)/profile.js        my details, orders, spending, deposits
  farmer/[id].js            a farmer's public profile: rating, reviews, open harvests
src/api.js                  every backend call (axios)
src/AuthContext.js          the logged-in user and token, saved in AsyncStorage
src/i18n.js                 English / Sinhala labels and the useLanguage() hook
src/components/             BatchCard, ContractCard, DateField, NotificationBell, AccountButtons, ui (buttons, inputs, stars...)
src/constants.js            colours, labels, status rules
src/utils.js                formatting (Rs., dates, kg) and dialogs
```

Icons come from `@expo/vector-icons` (Ionicons). Screens load data with `useState` + `useFocusEffect`, so lists refresh whenever you come back to them.

## Login

Users log in with email and password. The backend returns a token (valid 7 days). `AuthContext` saves it, and `api.js` sends it as `Authorization: Bearer <token>` on every request. That tells the backend who is calling, so buyers can only change their own orders and farmers only their own harvests. If the token expires, the app logs out and shows the Welcome screen.

For an account made before passwords existed, type the email and a new password on the Login screen. The first login saves that password.

The demo accounts from `D:\Aswanna\demo-data.ps1` all use the password `demo123`.

## Notifications and language

- The bell at the top right of the tabs shows how many notifications are unread. It checks when a tab opens and every 30 seconds. Notifications are created for new orders, confirmations, deliveries, cancellations, deposits and ratings.
- Profile → Language switches the main labels between English and Sinhala (also on the Welcome screen). The choice is saved on the phone. Add more words in `src/i18n.js`.
