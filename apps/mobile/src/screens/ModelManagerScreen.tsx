import React from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme } from '@private-jarvis/ui';

interface Model {
  id: string;
  name: string;
  size: string;
  status: 'installed' | 'downloading' | 'available';
  progress?: number;
  isLocal: boolean;
}

interface ModelManagerScreenProps {
  models: Model[];
  onDownload: (id: string) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  storageUsed: string;
  storageTotal: string;
}

export const ModelManagerScreen: React.FC<ModelManagerScreenProps> = ({
  models,
  onDownload,
  onDelete,
  onBack,
  storageUsed,
  storageTotal,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={{ color: theme.colors.accent, fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Models</Text>
        <View style={{ width: 50 }} />
      </View>
      
      <View style={[styles.storage, { backgroundColor: theme.colors.backgroundSurface }]}>
        <Text style={{ color: theme.colors.textSecondary }}>Storage</Text>
        <Text style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>
          {storageUsed} / {storageTotal}
        </Text>
      </View>
      
      <FlatList
        data={models}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <ModelItem model={item} onDownload={onDownload} onDelete={onDelete} theme={theme} />
        )}
      />
    </SafeAreaView>
  );
};

const ModelItem: React.FC<{ model: Model; onDownload: (id: string) => void; onDelete: (id: string) => void; theme: any }> = ({
  model, onDownload, onDelete, theme
}) => (
  <View style={[styles.modelItem, { backgroundColor: theme.colors.backgroundSurface }]}>
    <View style={styles.modelInfo}>
      <Text style={{ color: theme.colors.textPrimary, fontWeight: '600' }}>{model.name}</Text>
      <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{model.size}</Text>
    </View>
    {model.status === 'available' && (
      <TouchableOpacity 
        style={[styles.actionButton, { borderColor: theme.colors.accent }]} 
        onPress={() => onDownload(model.id)}
      >
        <Text style={{ color: theme.colors.accent }}>Download</Text>
      </TouchableOpacity>
    )}
    {model.status === 'downloading' && (
      <View style={styles.downloading}>
        <Text style={{ color: theme.colors.textSecondary }}>{Math.round((model.progress || 0) * 100)}%</Text>
      </View>
    )}
    {model.status === 'installed' && (
      <TouchableOpacity 
        style={[styles.actionButton, { borderColor: theme.colors.riskHigh }]} 
        onPress={() => onDelete(model.id)}
      >
        <Text style={{ color: theme.colors.riskHigh }}>Delete</Text>
      </TouchableOpacity>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  storage: { margin: 16, padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between' },
  list: { padding: 16, gap: 12 },
  modelItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderRadius: 12 },
  modelInfo: { flex: 1 },
  actionButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, borderWidth: 1 },
  downloading: { paddingHorizontal: 16 },
});
