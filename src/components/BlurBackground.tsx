import { Image, ImageBackground, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS } from '@/types/theme';

interface BlurBackgroundProps {
  imageUri?: string;
  intensity?: number;
}

export default function BlurBackground({ imageUri, intensity = 100 }: BlurBackgroundProps) {
  const content = imageUri ? (
    <ImageBackground source={{ uri: imageUri }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
  ) : (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: COLORS.background }} />
  );

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {content}
      <BlurView style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} intensity={intensity} />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: `${COLORS.background}cc` }} />
    </View>
  );
}
