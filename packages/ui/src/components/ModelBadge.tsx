import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface ModelBadgeProps {
  name: string;
  provider: string;
  isLocal: boolean;
}

export const ModelBadge: React.FC<ModelBadgeProps> = ({ name, provider, isLocal }) => {
  const theme = useTheme();
  
  return (
    <View style={[styles.badge, { backgroundColor: theme.colors.backgroundSurface }]}>
      <Text style={[styles.name, { color: theme.colors.textPrimary }]}>{name}</Text>
      <Text style={[styles.provider, { color: theme.colors.textSecondary }]}>
        {provider} • {isLocal ? 'Local' : 'Cloud'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  name: {
    fontSize: 13,
    fontWeight: '600',
  },
  provider: {
    fontSize: 11,
    marginTop: 2,
  },
});
