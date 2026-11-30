import { View, Text, TextInput, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { useEffect, useCallback } from 'react';
import debounce from 'lodash.debounce';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { Router } from 'expo-router';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';
import GameCard from '@/components/GameCard';
import EmptyState from '@/components/EmptyState';
import type { Game } from '@/types';

export default function LibraryScreen() {
  const { games, status, error, fetchLibrary, setFilters, setSearchQuery, filteredGames } = useLibraryStore();
  const { logout } = useAuthStore();

  const debouncedSearch = useCallback(
    debounce((q: string) => {
      setSearchQuery(q);
    }, 300),
    [setSearchQuery]
  );

  useEffect(() => {
    fetchLibrary();
    return () => debouncedSearch.cancel();
  }, [fetchLibrary, debouncedSearch]);

  const items = filteredGames();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ padding: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...TYPOGRAPHY.h1, color: COLORS.text }}>Libreria</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.body, fontWeight: '600' }}>Esci</Text>
        </TouchableOpacity>
      </View>

      <View style={{ paddingHorizontal: SPACING.md, marginBottom: SPACING.md }}>
        <TextInput
          placeholder="Cerca giochi..."
          placeholderTextColor={COLORS.textSecondary}
          value={useLibraryStore.getState().searchQuery}
          onChangeText={debouncedSearch}
          style={{
            backgroundColor: COLORS.surface,
            color: COLORS.text,
            paddingHorizontal: SPACING.md,
            paddingVertical: SPACING.sm,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: COLORS.border,
            height: 48,
          }}
        />
      </View>

      <View style={{ paddingHorizontal: SPACING.md, marginBottom: SPACING.md }}>
        <TouchableOpacity
          onPress={() => setFilters({ genre: undefined, platform: undefined, installed: undefined })}
          style={{
            backgroundColor: COLORS.surface,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: COLORS.border,
            marginRight: 8,
          }}
        >
          <Text style={{ color: COLORS.text, ...TYPOGRAPHY.caption }}>Tutti</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilters({ installed: true })}
          style={{
            backgroundColor: COLORS.surface,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: COLORS.border,
            marginRight: 8,
          }}
        >
          <Text style={{ color: COLORS.text, ...TYPOGRAPHY.caption }}>Installati</Text>
        </TouchableOpacity>
      </View>

      {items.length === 0 && status === 'success' ? (
        <EmptyState message="Nessun gioco trovato" loading={false} />
      ) : (
        <FlatList
          data={items}
          renderItem={({ item }: { item: Game }) => (
            <GameCard game={item} onPress={() => Router.push(`/game/${item.id}`)} />
          )}
          keyExtractor={(item) => item.id}
          numColumns={3}
          contentContainerStyle={{ paddingHorizontal: SPACING.sm, paddingBottom: SPACING.lg }}
          showsVerticalScrollIndicator={false}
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
