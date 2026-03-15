import React from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useTheme } from '@private-jarvis/ui';
import { ExecutionReceipt } from '@private-jarvis/contracts';

interface ExecutionHistoryScreenProps {
  history: ExecutionReceipt[];
  onBack: () => void;
}

export const ExecutionHistoryScreen: React.FC<ExecutionHistoryScreenProps> = ({
  history,
  onBack,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={{ color: theme.colors.accent, fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>History</Text>
        <View style={{ width: 50 }} />
      </View>
      
      <FlatList
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <HistoryItem item={item} theme={theme} />
        )}
        ListEmptyComponent={
          <Text style={{ color: theme.colors.textTertiary, textAlign: 'center', marginTop: 48 }}>
            No execution history yet
          </Text>
        }
      />
    </SafeAreaView>
  );
};

const HistoryItem: React.FC<{ item: ExecutionReceipt; theme: any }> = ({ item, theme }) => (
  <View style={[styles.item, { backgroundColor: theme.colors.backgroundSurface }]}>
    <View style={styles.itemHeader}>
      <Text style={{ color: theme.colors.textPrimary, fontWeight: '500' }}>{item.toolId}</Text>
      <View style={[
        styles.statusBadge, 
        { backgroundColor: item.status === 'success' ? theme.colors.riskLow : theme.colors.riskCritical }
      ]}>
        <Text style={{ color: '#000', fontSize: 10, fontWeight: '600' }}>{item.status.toUpperCase()}</Text>
      </View>
    </View>
    <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>
      {new Date(item.timestamp).toLocaleString()} • {item.duration}ms
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  list: { padding: 16, gap: 12 },
  item: { padding: 16, borderRadius: 12 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
});