import { View, Text, TouchableOpacity, Image } from 'react-native';
import type { DownloadItem } from '@/types';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

interface DownloadItemProps {
  item: DownloadItem;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
}

export default function DownloadItem({ item, onPause, onResume, onCancel }: DownloadItemProps) {
  return (
    <View style={{ padding: SPACING.md, backgroundColor: COLORS.surface, marginVertical: 6, borderRadius: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600' }}>{item.fileName}</Text>
          <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption, fontSize: 12 }}>
            {item.type === 'torrent' ? 'Torrent' : 'HTTP'} · {item.status}
          </Text>
        </View>
        <Text style={{ color: COLORS.accent, ...TYPOGRAPHY.body, fontWeight: '600' }}>{item.progress.toFixed(0)}%</Text>
      </View>

      <View style={{ backgroundColor: '#111', height: 8, borderRadius: 4, marginVertical: 10, overflow: 'hidden' }}>
        <View style={{ backgroundColor: COLORS.accent, height: 8, width: `${Math.min(item.progress, 100)}%` }} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption, fontSize: 12 }}>
          {item.downloadSpeed.toFixed(0)} KB/s
        </Text>
        <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.caption, fontSize: 12 }}>
          ETA {Math.floor(item.timeRemaining / 60)}m
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {item.status === 'downloading' ? (
            <TouchableOpacity onPress={onPause} style={{ padding: 6, backgroundColor: COLORS.warning, borderRadius: 4 }}>
              <Text style={{ color: COLORS.text, fontSize: 14, fontWeight: '600' }}>Pausa</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={onResume} style={{ padding: 6, backgroundColor: COLORS.accent, borderRadius: 4 }}>
              <Text style={{ color: COLORS.text, fontSize: 14, fontWeight: '600' }}>Riprendi</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onCancel} style={{ padding: 6, backgroundColor: COLORS.error, borderRadius: 4 }}>
            <Text style={{ color: COLORS.text, fontSize: 14, fontWeight: '600' }}>Annulla</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
