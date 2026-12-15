// First screen: send the user to the right place.
import { Redirect } from 'expo-router';

import { useAuth } from '../AuthContext';

export default function Index() {
  const { user } = useAuth();

  if (!user) return <Redirect href="/welcome" />;
  if (user.role === 'FARMER') return <Redirect href="/(farmer)/batches" />;
  return <Redirect href="/(buyer)/browse" />;
}
