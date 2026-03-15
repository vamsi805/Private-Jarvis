import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import type { VoiceSessionState } from '../types/voice';

interface MicButtonProps {
  state: VoiceSessionState;
  onPress: () => void;
  onCancel: () => void;
}

const STATE_STYLES: Record<VoiceSessionState, { bg: string; icon: string }> = {
  idle: { bg: '#1C1C1F', icon: '#FFFFFF' },
  arming: { bg: '#FFB800', icon: '#000000' },
  listening: { bg: '#00FF88', icon: '#000000' },
  transcribing: { bg: '#00FF88', icon: '#000000' },
  thinking: { bg: '#00D4FF', icon: '#000000' },
  speaking: { bg: '#FF6B00', icon: '#FFFFFF' },
  confirming: { bg: '#FFB800', icon: '#000000' },
  executing: { bg: '#00D4FF', icon: '#000000' },
  interrupted: { bg: '#FF2D55', icon: '#FFFFFF' },
  failed: { bg: '#FF2D55', icon: '#FFFFFF' },
};

export const MicButton: React.FC<MicButtonProps> = ({ state, onPress, onCancel }) => {
  const theme = useTheme();
  const isActive = state === 'listening' || state === 'transcribing';
  const style = STATE_STYLES[state];
  
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: style.bg }]}
      onPress={isActive ? onCancel : onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.icon, { borderColor: style.icon }]} />
      {isActive && (
        <View style={styles.pulseRing} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    width: 24,
    height: 24,
    borderWidth: 3,
    borderRadius: 12,
  },
  pulseRing: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#00FF88',
  },
});
