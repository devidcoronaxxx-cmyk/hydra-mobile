import { View, Text, TouchableOpacity, ActivityIndicator, Image, ScrollView, SafeAreaView } from 'react-native';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useLibraryStore } from '@/stores/useLibraryStore';
import { useDownloadStore } from '@/stores/useDownloadStore';
import { useRuntimeStore } from '@/stores/useRuntimeStore';
import { wineRuntime } from '@/native/WineRuntimeBridge';
import { downloadBridge } from '@/native/DownloadBridge';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';
import type { Game } from '@/types';

export default function GameDetailScreen() {
  const router = useRouter();
  const { id } = router.params as { id: string };
  const { games, getGameById } = useLibraryStore();
  const { addDownload, isGameDownloading, getDownloadByGameId } = useDownloadStore();
  const { status: runtimeStatus } = useRuntimeStore();

  const game = getGameById(id);
  const download = getDownloadByGameId(id ?? '');

  useEffect(() => {
    if (!game) {
      const { fetchLibrary } = useLibraryStore.getState();
      fetchLibrary();
    }
  }, [id, game]);

  if (!game) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      </SafeAreaView>
    );
  }

  const downloading = isGameDownloading(id);
  const progress = download?.progress ?? 0;
  const status = download?.status;

  const handlePlay = () => {
    if (runtimeStatus === 'running') {
      alert('Un gioco è già in esecuzione.');
      return;
    }
    if (!game.installed && !downloading) {
      alert('Il gioco non è installato. Scaricalo prima.');
      return;
    }
    const exePath = `/sdcard/Android/data/com.hydra.mobile/files/games/${game.downloadId ?? id}/game.exe`;
    wineRuntime.launch(exePath);
  };

  const handleDownload = () => {
    if (game.magnetLink) {
      downloadBridge.startTorrent(game.magnetLink, `${game.title}.torrent`, game.id);
      addDownload({
        gameId: game.id,
        type: 'torrent',
        url: game.magnetLink,
        fileName: `${game.title}.exe`,
        status: 'queued',
        progress: 0,
        downloadSpeed: 0,
        uploadSpeed: 0,
        timeRemaining: 0,
        numPeers: 0,
        numSeeds: 0,
      });
    } else if (game.httpUrl) {
      downloadBridge.startHttp(game.httpUrl, `${game.title}.zip`, game.id);
      addDownload({
        gameId: game.id,
        type: 'http',
        url: game.httpUrl,
        fileName: `${game.title}.exe`,
        status: 'queued',
        progress: 0,
        downloadSpeed: 0,
        uploadSpeed: 0,
        timeRemaining: 0,
        numPeers: 0,
        numSeeds: 0,
      });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView style={{ flex: 1 }}>
        <View style={{ width: '100%', height: 300, backgroundColor: COLORS.surface }}>
          <Image source={{ uri: game.coverUrl }} style={{ width: '100%', height: '100%' }} />
        </View>
        <View style={{ padding: SPACING.lg }}>
          <Text style={{ ...TYPOGRAPHY.h1, color: COLORS.text, marginBottom: SPACING.sm }}>
            {game.title}
          </Text>
          {game.platform && (
            <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption, marginBottom: SPACING.md }}>
              {game.platform} • {game.genre ?? ''}
            </Text>
          )}
          {game.description && (
            <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, marginBottom: SPACING.lg, lineHeight: 24 }}>
              {game.description}
            </Text>
          )}
          {game.systemRequirements && (
            <View style={{ backgroundColor: COLORS.surface, padding: SPACING.md, borderRadius: 8, marginBottom: SPACING.lg }}>
              <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.caption, fontWeight: '600', marginBottom: SPACING.sm }}>
                Requisiti di sistema
              </Text>
              <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body }}>{game.systemRequirements}</Text>
            </View>
          )}

          {(status === 'downloading' || status === 'queued') && (
            <View style={{ marginBottom: SPACING.lg }}>
              <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, marginBottom: SPACING.sm }}>
                Download: {progress.toFixed(0)}%
              </Text>
              <View style={{ backgroundColor: '#111', height: 8, borderRadius: 4, overflow: 'hidden' }}>
                <View style={{ backgroundColor: COLORS.accent, height: 8, width: `${Math.min(progress, 100)}%` }} />
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={downloading ? undefined : handlePlay}
            disabled={downloading || runtimeStatus === 'running'}
            style={{
              backgroundColor: game.installed && !downloading ? COLORS.accent : COLORS.surface,
              padding: SPACING.md,
              borderRadius: 10,
              alignItems: 'center',
              opacity: (downloading || runtimeStatus === 'running') ? 0.5 : 1,
              elevation: 3,
            }}
          >
            <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '700' }}>
              {downloading ? 'Scarica...' : game.installed ? 'Gioca' : 'Scarica'}
            </Text>
          </TouchableOpacity>

          {!game.installed && !downloading && (
            <TouchableOpacity
              onPress={handleDownload}
              style={{
                marginTop: SPACING.md,
                backgroundColor: COLORS.surface,
                padding: SPACING.md,
                borderRadius: 10,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            >
              <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.body, fontWeight: '700' }}>
                Avvia download
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
