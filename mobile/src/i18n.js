// English / Sinhala labels. Pick the language in Profile; the choice is saved in AsyncStorage.
// Use in a screen:  const { t } = useLanguage();  then  t('login')
// A key with no translation shows the English text, and a key not in the list shows itself.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'aswanna.language';

const TEXT = {
  en: {
    // Welcome, login, register
    tagline: 'Pre-order fresh Sri Lankan harvests straight from farmers, at a price locked in today.',
    createAccount: 'Create an account',
    haveAccount: 'I already have an account',
    login: 'Log in',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm password',
    noAccount: 'No account yet? Create one',
    firstLoginNote: 'Made your account before passwords were added? Type a new password: your first login saves it.',
    // Tabs
    myHarvests: 'My harvests',
    orders: 'Orders',
    browse: 'Browse harvests',
    myContracts: 'My contracts',
    profile: 'Profile',
    notifications: 'Notifications',
    // Profile
    editProfile: 'Edit profile',
    changePassword: 'Change password',
    language: 'Language',
    logOut: 'Log out',
    switchAccount: 'Switch account',
    save: 'Save',
    // Contracts
    contractDetails: 'Contract details',
    timeline: 'Timeline',
    viewDetails: 'Details',
    markAllRead: 'Mark all as read',
    noNotifications: 'No notifications yet',
    'status.PRE_ORDERED': 'Pre-ordered',
    'status.CONFIRMED': 'Confirmed',
    'status.DELIVERED': 'Delivered',
    'status.CANCELLED': 'Cancelled',
  },
  si: {
    tagline: 'ගොවීන්ගෙන් කෙලින්ම නැවුම් අස්වනු, අද එකඟ වූ මිලට කලින් ඇණවුම් කරන්න.',
    createAccount: 'ගිණුමක් සාදන්න',
    haveAccount: 'මට දැනටමත් ගිණුමක් ඇත',
    login: 'ඇතුල් වන්න',
    email: 'ඊමේල්',
    password: 'මුරපදය',
    confirmPassword: 'මුරපදය නැවත',
    noAccount: 'ගිණුමක් නැද්ද? අලුතින් සාදන්න',
    firstLoginNote: 'මුරපද එකතු කිරීමට පෙර ගිණුම සෑදුවාද? අලුත් මුරපදයක් ඇතුළු කරන්න: පළමු වරට එය සුරැකේ.',
    myHarvests: 'මගේ අස්වනු',
    orders: 'ඇණවුම්',
    browse: 'අස්වනු සොයන්න',
    myContracts: 'මගේ ගිවිසුම්',
    profile: 'පැතිකඩ',
    notifications: 'දැනුම්දීම්',
    editProfile: 'පැතිකඩ සංස්කරණය',
    changePassword: 'මුරපදය වෙනස් කරන්න',
    language: 'භාෂාව',
    logOut: 'ඉවත් වන්න',
    switchAccount: 'වෙනත් ගිණුමකට',
    save: 'සුරකින්න',
    contractDetails: 'ගිවිසුමේ විස්තර',
    timeline: 'කාල රේඛාව',
    viewDetails: 'විස්තර',
    markAllRead: 'සියල්ල කියවූ ලෙස',
    noNotifications: 'තවම දැනුම්දීම් නැත',
    'status.PRE_ORDERED': 'කලින් ඇණවුම්',
    'status.CONFIRMED': 'තහවුරුයි',
    'status.DELIVERED': 'භාර දුන්නා',
    'status.CANCELLED': 'අවලංගුයි',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState('en');

  // Load the saved choice when the app starts
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === 'si' || saved === 'en') setLanguageState(saved);
    });
  }, []);

  function setLanguage(code) {
    setLanguageState(code);
    AsyncStorage.setItem(STORAGE_KEY, code);
  }

  function t(key) {
    return TEXT[language][key] || TEXT.en[key] || key;
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
