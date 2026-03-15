import React from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme } from '@private-jarvis/ui';
import { ConversationTurn } from '@private-jarvis/contracts';

interface ConversationScreenProps {
  messages: ConversationTurn[];
  isStreaming: boolean;
}

const MessageBubble: React.FC<{ message: ConversationTurn; theme: typeof import('@private-jarvis/ui').theme }> = ({ message, theme }) => (
  <View style={[
    styles.bubble,
    message.role === 'user' 
      ? { backgroundColor: theme.colors.accent }
      : { backgroundColor: theme.colors.backgroundSurface }
  ]}>
    <Text style={[
      styles.bubbleText,
      { color: message.role === 'user' ? '#000' : theme.colors.textPrimary }
    ]}>
      {message.content}
    </Text>
  </View>
);

export const ConversationScreen: React.FC<ConversationScreenProps> = ({
  messages,
  isStreaming,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={messages}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <MessageBubble message={item} theme={theme} />
        )}
      />
      {isStreaming && (
        <View style={[styles.typing, { backgroundColor: theme.colors.backgroundSurface }]}>
          <Text style={{ color: theme.colors.textSecondary }}>Thinking...</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12 },
  bubble: { padding: 16, borderRadius: 16, maxWidth: '80%' },
  bubbleText: { fontSize: 15, lineHeight: 22 },
  typing: { padding: 12, margin: 16, borderRadius: 8, alignItems: 'center' },
});
