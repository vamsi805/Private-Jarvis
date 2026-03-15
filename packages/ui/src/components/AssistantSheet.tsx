import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { VoiceStateIndicator } from './VoiceStateIndicator';
import { TranscriptView } from './TranscriptView';
import { MicButton } from './MicButton';
import type { VoiceSessionState } from '../types/voice';

interface AssistantSheetProps {
  isOpen: boolean;
  voiceState: VoiceSessionState;
  transcript: string;
  partialTranscript: string;
  onMicPress: () => void;
  onCancel: () => void;
}

export const AssistantSheet: React.FC<AssistantSheetProps> = ({
  isOpen,
  voiceState,
  transcript,
  partialTranscript,
  onMicPress,
  onCancel,
}) => {
  const theme = useTheme();
  
  if (!isOpen) return null;
  
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.backgroundElevated }]}>
      <VoiceStateIndicator state={voiceState} />
      <TranscriptView 
        transcript={transcript} 
        partialTranscript={partialTranscript}
        isActive={voiceState === 'listening' || voiceState === 'transcribing'}
      />
      <MicButton 
        state={voiceState} 
        onPress={onMicPress}
        onCancel={onCancel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
});
