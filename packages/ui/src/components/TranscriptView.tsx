import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../theme';

interface TranscriptViewProps {
  transcript: string;
  partialTranscript: string;
  isActive: boolean;
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({
  transcript,
  partialTranscript,
  isActive,
}) => {
  const theme = useTheme();
  const scrollRef = useRef<ScrollView>(null);
  
  useEffect(() => {
    if (partialTranscript) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, [partialTranscript]);
  
  return (
    <ScrollView 
      ref={scrollRef}
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {transcript ? (
        <Text style={[styles.transcript, { color: theme.colors.textPrimary }]}>
          {transcript}
        </Text>
      ) : null}
      {partialTranscript ? (
        <Text style={[styles.partial, { color: theme.colors.textSecondary }]}>
          {partialTranscript}
          <Text style={styles.cursor}>|</Text>
        </Text>
      ) : null}
      {!transcript && !partialTranscript && (
        <Text style={[styles.placeholder, { color: theme.colors.textTertiary }]}>
          {isActive ? 'Listening...' : 'Tap the mic to start'}
        </Text>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 24,
  },
  content: {
    flexGrow: 1,
  },
  transcript: {
    fontSize: 18,
    lineHeight: 28,
    fontFamily: 'Menlo',
  },
  partial: {
    fontSize: 18,
    lineHeight: 28,
    fontFamily: 'Menlo',
  },
  cursor: {
    opacity: 0.7,
  },
  placeholder: {
    fontSize: 16,
    fontStyle: 'italic',
  },
});
