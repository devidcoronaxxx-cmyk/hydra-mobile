import { View, Text, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import type { Game } from '@/types';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

interface GameCardProps {
  game: Game;
  onPress: () => void;
  downloading?: boolean;
  progress?: number;
}

export default function GameCard({ game, onPress, downloading, progress = 0 }: GameCardProps) {
  return (
    <TouchableOpacity onPress={onPress} style={{ width: 170, alignItems: 'center', marginRight: SPACING.md }}>
      <View style={{ position: 'relative', width: 170, height: 170 * 0.7, borderRadius: 12, backgroundColor: COLORS.surface, overflow: 'hidden' }}>
        <Image source={{ uri: game.coverUrl }} style={{ width: '100%', height: '100%' }} />
        {!game.installed && (
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.overlay, padding: 8, alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 14, fontWeight: '600' }}>Scarica</Text>
          </View>
        )}
        {downloading && (
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.overlay, padding: 8, alignItems: 'center' }}>
            <Text style={{ color: COLORS.text, fontSize: 14, fontWeight: '600' }}>{progress.toFixed(0)}%</Text>
          </View>
        )}
      </View>
      <Text style={{ ...TYPOGRAPHY.body, color: COLORS.text, marginTop: SPACING.sm, fontWeight: '600', textAlign: 'center', numberOfLines: 2 }}>
        {game.title}
      </Text>
    </TouchableOpacity>
  );
}
