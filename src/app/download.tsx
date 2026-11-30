import { View, Text, FlatList, SafeAreaView, ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import { useDownloadStore } from '@/stores/useDownloadStore';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { downloadBridge } from '@/native/DownloadBridge';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';
import DownloadItem from '@/components/DownloadItem';
import EmptyState from '@/components/EmptyState';
import type { DownloadItem } from '@/types';

export default function DownloadScreen() {
  const { downloads, status, error, pauseDownload, resumeDownload, cancelDownload } = useDownloadStore();
  const { games } = useLibraryStore();

  useEffect(() => {
    const subProgress = downloadBridge.subscribe('download:progress', (event) => {
      const store = useDownloadStore.getState();
      store.updateProgress(event.downloadId, {
        progress: event.progress ?? 0,
        downloadSpeed: event.speed ?? 0,
        status: (event.status as any) || 'downloading',
      });
    });
    const subCompleted = downloadBridge.subscribe('download:completed', (event) => {
      const store = useDownloadStore.getState();
      store.updateProgress(event.downloadId, { status: 'completed', progress: 100 });
    });
    const subError = downloadBridge.subscribe('download:error', (event) => {
      const store = useDownloadStore.getState();
      store.setError(event.downloadId, event.error ?? 'Errore download');
    });
    return () => {
      subProgress();
      subCompleted();
      subError();
    };
  }, []);

  const gameById = (id: string) => games.find((g) => g.id === id);

  const renderItem = ({ item }: { item: DownloadItem }) => {
    const game = gameById(item.gameId);
    return (
      <DownloadItem
        item={item}
        onPause={() => pauseDownload(item.id)}
        onResume={() => resumeDownload(item.id)}
        onCancel={() => cancelDownload(item.id)}
      />
    );
  };

  if (status === 'loading') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <View style={{ padding: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...TYPOGRAPHY.h1, color: COLORS.text }}>Download</Text>
      </View>

      {downloads.length === 0 ? (
        <EmptyState message="Nessun download in corso" loading={false} />
      ) : (
        <FlatList
          data={downloads}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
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
