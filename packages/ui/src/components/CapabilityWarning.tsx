import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface CapabilityWarningProps {
  feature: string;
  reason: string;
  onEnable?: () => void;
}

export const CapabilityWarning: React.FC<CapabilityWarningProps> = ({
  feature,
  reason,
  onEnable,
}) => {
  const theme = useTheme();
  
  return (
    <View style={[styles.container, { backgroundColor: theme.colors.backgroundSurface }]}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {feature} Unavailable
      </Text>
      <Text style={[styles.reason, { color: theme.colors.textSecondary }]}>{reason}</Text>
      {onEnable && (
        <TouchableOpacity style={styles.button} onPress={onEnable}>
          <Text style={{ color: theme.colors.accent }}>Enable</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  reason: {
    fontSize: 13,
    marginBottom: 12,
  },
  button: {
    alignSelf: 'flex-start',
  },
});
