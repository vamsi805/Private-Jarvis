import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import type { VoiceSessionState } from '../types/voice';

const STATE_COLORS: Record<VoiceSessionState, string> = {
  idle: '#6B6B70',
  arming: '#FFB800',
  listening: '#00FF88',
  transcribing: '#00FF88',
  thinking: '#00D4FF',
  speaking: '#FF6B00',
  confirming: '#FFB800',
  executing: '#00D4FF',
  interrupted: '#FF2D55',
  failed: '#FF2D55',
};

const STATE_LABELS: Record<VoiceSessionState, string> = {
  idle: 'Ready',
  arming: 'Arming...',
  listening: 'Listening',
  transcribing: 'Transcribing...',
  thinking: 'Thinking...',
  speaking: 'Speaking',
  confirming: 'Confirm',
  executing: 'Executing',
  interrupted: 'Interrupted',
  failed: 'Failed',
};

interface VoiceStateIndicatorProps {
  state: VoiceSessionState;
}

export const VoiceStateIndicator: React.FC<VoiceStateIndicatorProps> = ({ state }) => {
  const theme = useTheme();
  const color = STATE_COLORS[state];
  const label = STATE_LABELS[state];
  
  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
