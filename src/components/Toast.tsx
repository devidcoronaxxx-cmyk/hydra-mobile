import { View, Text, Animated, Easing } from 'react-native';
import React, { useEffect, useRef } from 'react';
import { COLORS, TYPOGRAPHY, SPACING } from '@/types/theme';

interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  type?: 'error' | 'success' | 'info';
}

export default function Toast({ message, visible, onHide, type = 'error' }: ToastProps) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
      setTimeout(() => {
        Animated.timing(anim, {
          toValue: 0,
          duration: 300,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }).start(() => onHide());
      }, 3500);
    } else {
      anim.setValue(0);
    }
  }, [visible, anim, onHide]);

  if (!visible) return null;

  const color = type === 'error' ? COLORS.error : type === 'success' ? COLORS.success : COLORS.accent;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 60,
        alignSelf: 'center',
        backgroundColor: '#1A1A1A',
        borderLeftWidth: 4,
        borderLeftColor: color,
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: 8,
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
        elevation: 10,
        zIndex: 1000,
      }}
    >
      <Text style={{ color: COLORS.text, ...TYPOGRAPHY.body, fontWeight: '600' }}>{message}</Text>
    </Animated.View>
  );
}
