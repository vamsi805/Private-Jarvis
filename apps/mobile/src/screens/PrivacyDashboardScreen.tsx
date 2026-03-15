import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Switch } from 'react-native';
import { useTheme } from '@private-jarvis/ui';

interface PrivacyDashboardScreenProps {
  dataSummary: {
    conversations: number;
    memories: number;
    preferences: number;
  };
  toggles: {
    cloudSync: boolean;
    shareAnalytics: boolean;
  };
  onToggle: (key: string) => void;
  onBack: () => void;
  onExportData: () => void;
  onDeleteAll: () => void;
}

export const PrivacyDashboardScreen: React.FC<PrivacyDashboardScreenProps> = ({
  dataSummary,
  toggles,
  onToggle,
  onBack,
  onExportData,
  onDeleteAll,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={{ color: theme.colors.accent, fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Privacy</Text>
        <View style={{ width: 50 }} />
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, { backgroundColor: theme.colors.backgroundSurface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>Your Data</Text>
          <View style={styles.statRow}>
            <Text style={{ color: theme.colors.textSecondary }}>Conversations</Text>
            <Text style={{ color: theme.colors.textPrimary }}>{dataSummary.conversations}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={{ color: theme.colors.textSecondary }}>Memories</Text>
            <Text style={{ color: theme.colors.textPrimary }}>{dataSummary.memories}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={{ color: theme.colors.textSecondary }}>Preferences</Text>
            <Text style={{ color: theme.colors.textPrimary }}>{dataSummary.preferences}</Text>
          </View>
        </View>
        
        <View style={[styles.card, { backgroundColor: theme.colors.backgroundSurface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>Privacy Options</Text>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.colors.textPrimary }}>Cloud Sync</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>Sync data across devices</Text>
            </View>
            <Switch value={toggles.cloudSync} onValueChange={() => onToggle('cloudSync')} />
          </View>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.colors.textPrimary }}>Share Analytics</Text>
              <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>Help improve the app</Text>
            </View>
            <Switch value={toggles.shareAnalytics} onValueChange={() => onToggle('shareAnalytics')} />
          </View>
        </View>
        
        <View style={[styles.card, { backgroundColor: theme.colors.backgroundSurface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>Data Management</Text>
          <TouchableOpacity style={styles.dangerButton} onPress={onExportData}>
            <Text style={{ color: theme.colors.accent }}>Export All Data</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dangerButton} onPress={onDeleteAll}>
            <Text style={{ color: theme.colors.riskCritical }}>Delete All Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  content: { padding: 16 },
  card: { borderRadius: 12, padding: 16, marginBottom: 16 },
  cardTitle: { fontSize: 16, fontWeight: '600', marginBottom: 16 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  dangerButton: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#2C2C2E' },
});
