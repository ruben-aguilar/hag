import { SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_400Regular_Italic } from '@expo-google-fonts/figtree/400Regular_Italic';
import { Figtree_600SemiBold_Italic } from '@expo-google-fonts/figtree/600SemiBold_Italic';
import { useFonts } from 'expo-font';

import './global.css';
import { Platform } from 'react-native';

import { Onboarding } from '~/components/Onboarding/Onboarding';
import { DevToolsButton } from '~/devtools/DevToolsButton';
import { DevToolsProvider } from '~/devtools/DevToolsContext';
import { DevToolsPanel } from '~/devtools/DevToolsPanel';
import { UserProvider } from '~/hooks/UserContext';
import { identify } from '~/services/analytics';
import { setUser } from '~/services/errorTracking';
import type { User } from '~/types';

// Hardcoded user data — we assume the user profile was already fetched
// when the app started (e.g., after login/auth), so by the time we reach
// the onboarding flow the user data is available in context.
const CURRENT_USER: User = {
  id: 'usr_abc123',
  name: 'Jane Doe',
  email: 'jane@email.com',
  state: 'CA',
  city: 'Los Angeles',
  currentPayRate: null,
};

// Identify user once for analytics and error tracking —
// all subsequent events/errors will include user info automatically.
identify(CURRENT_USER);
setUser(CURRENT_USER);

export default function App() {
  useFonts({
    Figtree_400Regular,
    Figtree_600SemiBold,
    Figtree_400Regular_Italic,
    Figtree_600SemiBold_Italic,
  });

  return (
    <DevToolsProvider>
      <UserProvider value={CURRENT_USER}>
        {Platform.OS === 'web' && (
          <link
            href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,300..900;1,300..900&display=swap"
            rel="stylesheet"
          />
        )}
        <SafeAreaView className="flex-1 bg-surface-primary">
          <Onboarding />
        </SafeAreaView>
        <DevToolsButton />
        <DevToolsPanel />
        <StatusBar style="auto" />
      </UserProvider>
    </DevToolsProvider>
  );
}
