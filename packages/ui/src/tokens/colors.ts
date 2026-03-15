export const colors = {
  // Core
  background: '#0A0A0B',
  backgroundElevated: '#141416',
  backgroundSurface: '#1C1C1F',
  
  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1A6',
  textTertiary: '#6B6B70',
  
  // Accent - use a distinctive cyan/teal
  accent: '#00D4FF',
  accentMuted: '#00A3C7',
  accentDim: '#004D5C',
  
  // Voice states
  voiceIdle: '#6B6B70',
  voiceArming: '#FFB800',
  voiceListening: '#00FF88',
  voiceThinking: '#00D4FF',
  voiceSpeaking: '#FF6B00',
  voiceConfirming: '#FFB800',
  
  // Risk states
  riskLow: '#00FF88',
  riskMedium: '#FFB800',
  riskHigh: '#FF6B00',
  riskCritical: '#FF2D55',
  
  // Permission states
  permissionGranted: '#00FF88',
  permissionDenied: '#FF2D55',
  permissionPending: '#FFB800',
  
  // Utility
  border: '#2C2C2E',
  divider: '#1C1C1F',
  overlay: 'rgba(0, 0, 0, 0.7)',
} as const;
