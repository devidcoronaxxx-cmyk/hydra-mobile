import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useDownloadStore } from '@/stores/useDownloadStore';
import { COLORS } from '@/types/theme';

export default function RootLayout() {
  const { restoreSession } = useAuthStore();
  const { fetchLibrary } = useLibraryStore();
  const { loadFromStorage } = useDownloadStore();

  useEffect(() => {
    restoreSession();
    loadFromStorage();
  }, [restoreSession, loadFromStorage, fetchLibrary]);

  return (
    <Stack>
      <Stack.Screen
        options={{
          headerShown: false,
          gestureEnabled: false,
          backgroundColor: COLORS.background,
        }}
      >
        {() => {
          const { status } = useAuthStore.getState();
          return (
            <>
              {status === 'authenticated' ? (
                <Stack.Group>
                  <Stack.Screen name="index" options={{ title: 'Home' }} />
                  <Stack.Screen name="library" options={{ title: 'Libreria' }} />
                  <Stack.Screen name="game/[id]" options={{ title: 'Dettaglio', headerShown: true, headerStyle: { backgroundColor: COLORS.background }, headerTitleStyle: { color: COLORS.text } }} />
                  <Stack.Screen name="download" options={{ title: 'Download', headerShown: true, headerStyle: { backgroundColor: COLORS.background }, headerTitleStyle: { color: COLORS.text } }} />
                  <Stack.Screen name="settings" options={{ title: 'Impostazioni', headerShown: true, headerStyle: { backgroundColor: COLORS.background }, headerTitleStyle: { color: COLORS.text } }} />
                </Stack.Group>
              ) : (
                <Stack.Screen name="login" options={{ title: 'Login', headerShown: false }} />
              )}
            </>
          );
        }}
      </Stack.Screen>
    </Stack>
  );
}
