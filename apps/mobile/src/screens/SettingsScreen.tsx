import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, SafeAreaView, Switch } from 'react-native';
import { useTheme } from '@private-jarvis/ui';

interface SettingsScreenProps {
  settings: {
    remoteLLM: boolean;
    localLLM: boolean;
    wakeWord: boolean;
    privacyMode: boolean;
  };
  onToggle: (key: string) => void;
  onBack: () => void;
  onOpenModelManager: () => void;
  onOpenPrivacyDashboard: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onToggle,
  onBack,
  onOpenModelManager,
  onOpenPrivacyDashboard,
}) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={{ color: theme.colors.accent, fontSize: 16 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Settings</Text>
        <View style={{ width: 50 }} />
      </View>
      
      <ScrollView contentContainerStyle={styles.content}>
        <Section title="AI Settings" theme={theme}>
          <SettingRow
            label="Remote LLM"
            description="Use cloud AI models"
            value={settings.remoteLLM}
            onToggle={() => onToggle('remoteLLM')}
            theme={theme}
          />
          <SettingRow
            label="Local LLM"
            description="Use on-device AI models"
            value={settings.localLLM}
            onToggle={() => onToggle('localLLM')}
            theme={theme}
          />
        </Section>
        
        <Section title="Activation" theme={theme}>
          <SettingRow
            label="Wake Word"
            description="Listen for 'Hey Jarvis'"
            value={settings.wakeWord}
            onToggle={() => onToggle('wakeWord')}
            theme={theme}
          />
        </Section>
        
        <Section title="Privacy" theme={theme}>
          <SettingRow
            label="Privacy Mode"
            description="Disable all cloud features"
            value={settings.privacyMode}
            onToggle={() => onToggle('privacyMode')}
            theme={theme}
          />
          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: theme.colors.backgroundSurface }]}
            onPress={onOpenPrivacyDashboard}
          >
            <Text style={{ color: theme.colors.textPrimary }}>Privacy Dashboard</Text>
            <Text style={{ color: theme.colors.textSecondary }}>→</Text>
          </TouchableOpacity>
        </Section>
        
        <Section title="Models" theme={theme}>
          <TouchableOpacity 
            style={[styles.menuItem, { backgroundColor: theme.colors.backgroundSurface }]}
            onPress={onOpenModelManager}
          >
            <Text style={{ color: theme.colors.textPrimary }}>Model Manager</Text>
            <Text style={{ color: theme.colors.textSecondary }}>→</Text>
          </TouchableOpacity>
        </Section>
        
        <Section title="About" theme={theme}>
          <View style={[styles.menuItem, { backgroundColor: theme.colors.backgroundSurface }]}>
            <Text style={{ color: theme.colors.textPrimary }}>Version</Text>
            <Text style={{ color: theme.colors.textSecondary }}>0.1.0 (alpha)</Text>
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode; theme: any }> = ({ title, children, theme }) => (
  <View style={styles.section}>
    <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>{title}</Text>
    <View style={[styles.sectionContent, { backgroundColor: theme.colors.backgroundSurface }]}>
      {children}
    </View>
  </View>
);

const SettingRow: React.FC<{ label: string; description: string; value: boolean; onToggle: () => void; theme: any }> = ({
  label, description, value, onToggle, theme
}) => (
  <View style={styles.settingRow}>
    <View style={styles.settingInfo}>
      <Text style={{ color: theme.colors.textPrimary, fontWeight: '500' }}>{label}</Text>
      <Text style={{ color: theme.colors.textSecondary, fontSize: 12 }}>{description}</Text>
    </View>
    <Switch value={value} onValueChange={onToggle} trackColor={{ true: theme.colors.accent }} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  content: { padding: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 1 },
  sectionContent: { borderRadius: 12, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  settingInfo: { flex: 1, marginRight: 12 },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
});
