import { View, Text, ActivityIndicator } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

interface EmptyStateProps {
  message: string;
  loading?: boolean;
}

export default function EmptyState({ message, loading }: EmptyStateProps) {
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background, padding: SPACING.lg }}>
      <Text style={{ color: COLORS.textSecondary, ...TYPOGRAPHY.body, textAlign: 'center' }}>{message}</Text>
    </View>
  );
}
