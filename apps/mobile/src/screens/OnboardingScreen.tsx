import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useTheme } from '@private-jarvis/ui';

const FeatureItem: React.FC<{ icon: string; title: string; description: string; theme: typeof import('@private-jarvis/ui').theme }> = ({
  icon, title, description, theme
}) => (
  <View style={styles.featureItem}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <View style={styles.featureText}>
      <Text style={[styles.featureTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.featureDesc, { color: theme.colors.textSecondary }]}>{description}</Text>
    </View>
  </View>
);

export const OnboardingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const theme = useTheme();
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Private Jarvis</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Your private AI assistant
        </Text>
        
        <View style={styles.features}>
          <FeatureItem
            icon="🎙️"
            title="Voice First"
            description="Push-to-talk to interact naturally"
            theme={theme}
          />
          <FeatureItem
            icon="🔒"
            title="Private by Default"
            description="Your data stays on your device"
            theme={theme}
          />
          <FeatureItem
            icon="⚡"
            title="Works Offline"
            description="Local AI when you need it"
            theme={theme}
          />
        </View>
      </View>
      
      <TouchableOpacity 
        style={[styles.button, { backgroundColor: theme.colors.accent }]} 
        onPress={onComplete}
      >
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 24 },
  title: { fontSize: 36, fontWeight: '700', marginBottom: 8, textAlign: 'center', marginTop: 48 },
  subtitle: { fontSize: 17, textAlign: 'center', marginBottom: 48 },
  features: { gap: 24 },
  featureItem: { flexDirection: 'row', alignItems: 'center' },
  featureIcon: { fontSize: 32, marginRight: 16 },
  featureText: { flex: 1 },
  featureTitle: { fontSize: 17, fontWeight: '600', marginBottom: 4 },
  featureDesc: { fontSize: 14 },
  button: { margin: 24, padding: 18, borderRadius: 12, alignItems: 'center' },
  buttonText: { fontSize: 17, fontWeight: '600', color: '#000' },
});
