// Remembers who is logged in (a farmer or a buyer) and their login token.
// Both are saved in AsyncStorage, so the user stays logged in after closing the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

import { setAuthToken, setOnLoggedOut } from './api';

const STORAGE_KEY = 'aswanna.session'; // { token, user }
const OLD_STORAGE_KEY = 'aswanna.user'; // from the version without passwords
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the app starts, load the saved session (if any)
  useEffect(() => {
    async function loadSession() {
      try {
        await AsyncStorage.removeItem(OLD_STORAGE_KEY); // old sessions had no token: log in again
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const session = JSON.parse(saved);
          setAuthToken(session.token);
          setUser(session.user);
        }
      } finally {
        setLoading(false);
      }
    }
    loadSession();
    // If the backend says the token is no longer valid, log out
    setOnLoggedOut(() => signOut());
  }, []);

  // result is what /auth/login and /auth/register return: { token, party }
  async function signIn(result) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token: result.token, user: result.party }));
    setAuthToken(result.token);
    setUser(result.party);
  }

  // After editing the profile, keep the saved copy up to date
  async function updateUser(party) {
    const saved = JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) || '{}');
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token: saved.token, user: party }));
    setUser(party);
  }

  async function signOut() {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setAuthToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, updateUser }}>{children}</AuthContext.Provider>
  );
}

// Use this in any screen: const { user, signIn, signOut } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
