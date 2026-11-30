import { View, Text, TouchableOpacity, FlatList, Image, SafeAreaView } from 'react-native';
import { useEffect } from 'react';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useDownloadStore } from '@/stores/useDownloadStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { Router } from 'expo-router';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';
import GameCard from '@/components/GameCard';
import EmptyState from '@/components/EmptyState';
import type { Game } from '@/types';

export default function HomeScreen() {
  const { games, status, error, fetchLibrary } = useLibraryStore();
  const { isGameDownloading } = useDownloadStore();
  const { logout } = useAuthStore();

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  const handlePlay = (game: Game) => {
    if (game.installed || isGameDownloading(game.id)) {
      Router.push(`/game/${game.id}`);
    } else {
      Router.push(`/game/${game.id}`);
    }
  };

  if (status === 'loading') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.body }}>Caricamento libreria...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ padding: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...TYPOGRAPHY.h1, color: COLORS.text }}>In evidenza</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.body, fontWeight: '600' }}>Esci</Text>
        </TouchableOpacity>
      </View>

      {games.length === 0 ? (
        <EmptyState message="Nessun gioco disponibile" loading={false} />
      ) : (
        <FlatList
          data={games}
          renderItem={({ item }) => (
            <GameCard
              game={item}
              onPress={() => handlePlay(item)}
              downloading={isGameDownloading(item.id)}
            />
          )}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: SPACING.sm }}
        />
      )}

      {error && (
        <View style={{ paddingHorizontal: SPACING.md, marginTop: SPACING.sm }}>
          <Text style={{ color: COLORS.error, ...TYPOGRAPHY.caption }}>{error}</Text>
        </View>
      )}
    </SafeAreaView>
  );
}
