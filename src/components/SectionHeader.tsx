import { View, Text } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

interface SectionHeaderProps {
  title: string;
}

export default function SectionHeader({ title }: SectionHeaderProps) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: SPACING.md }}>
      <Text style={{ ...TYPOGRAPHY.h2, color: COLORS.text }}>{title}</Text>
    </View>
  );
}
