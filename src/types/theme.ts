export const COLORS = {
  background: '#0A0A0A',
  accent: '#FF3366',
  text: '#FFFFFF',
  textSecondary: '#B3B3B3',
  surface: '#1A1A1A',
  border: '#2A2A2A',
  success: '#00D084',
  warning: '#FFB800',
  error: '#FF4444',
  overlay: 'rgba(0, 0, 0, 0.6)',
} as const;

export const TYPOGRAPHY = {
  h1: { fontSize: 32, fontWeight: 'bold' as const },
  h2: { fontSize: 24, fontWeight: '600' as const },
  body: { fontSize: 18 },
  caption: { fontSize: 14 },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;
