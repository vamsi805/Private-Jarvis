import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme, AssistantSheet, VoiceStateIndicator, MicButton, ModelBadge } from '@private-jarvis/ui';
import { VoiceSessionState, ModelDescriptor } from '@private-jarvis/contracts';

interface AssistantHomeScreenProps {
  voiceState: VoiceSessionState;
  transcript: string;
  partialTranscript: string;
  currentModel: ModelDescriptor;
  onMicPress: () => void;
  onCancel: () => void;
  onOpenSettings: () => void;
}

export const AssistantHomeScreen: React.FC<AssistantHomeScreenProps> = ({
  voiceState,
  transcript,
  partialTranscript,
  currentModel,
  onMicPress,
  onCancel,
  onOpenSettings,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <ModelBadge {...currentModel} />
        <TouchableOpacity onPress={onOpenSettings}>
          <Text style={{ color: theme.colors.textSecondary, fontSize: 24 }}>⚙️</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.main}>
        <VoiceStateIndicator state={voiceState} />
        
        <View style={styles.transcriptContainer}>
          {transcript ? (
            <Text style={[styles.transcript, { color: theme.colors.textPrimary }]}>
              {transcript}
            </Text>
          ) : partialTranscript ? (
            <Text style={[styles.transcript, { color: theme.colors.textSecondary }]}>
              {partialTranscript}
            </Text>
          ) : (
            <Text style={[styles.placeholder, { color: theme.colors.textTertiary }]}>
              Tap the mic and speak
            </Text>
          )}
        </View>
      </View>
      
      <View style={styles.micContainer}>
        <MicButton
          state={voiceState}
          onPress={onMicPress}
          onCancel={onCancel}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  main: { flex: 1, padding: 24, justifyContent: 'center' },
  transcriptContainer: { marginTop: 24 },
  transcript: { fontSize: 20, lineHeight: 30, fontFamily: 'Menlo' },
  placeholder: { fontSize: 18, fontStyle: 'italic' },
  micContainer: { paddingBottom: 48, alignItems: 'center' },
});
