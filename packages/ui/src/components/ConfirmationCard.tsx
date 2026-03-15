import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

interface ConfirmationCardProps {
  title: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  onConfirm: () => void;
  onCancel: () => void;
}

const RISK_COLORS = {
  low: '#00FF88',
  medium: '#FFB800',
  high: '#FF6B00',
  critical: '#FF2D55',
};

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  title,
  description,
  riskLevel,
  onConfirm,
  onCancel,
}) => {
  const theme = useTheme();
  const riskColor = RISK_COLORS[riskLevel];
  
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.backgroundSurface, borderColor: riskColor }]}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
      <Text style={[styles.description, { color: theme.colors.textSecondary }]}>{description}</Text>
      <View style={styles.riskBadge}>
        <View style={[styles.riskDot, { backgroundColor: riskColor }]} />
        <Text style={[styles.riskLabel, { color: riskColor }]}>{riskLevel.toUpperCase()}</Text>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity 
          style={[styles.button, styles.cancelBtn, { backgroundColor: theme.colors.background }]} 
          onPress={onCancel}
        >
          <Text style={{ color: theme.colors.textSecondary }}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, styles.confirmBtn, { backgroundColor: riskColor }]} 
          onPress={onConfirm}
        >
          <Text style={{ color: '#000000', fontWeight: '600' }}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    marginBottom: 16,
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  riskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  riskLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtn: {},
  confirmBtn: {},
});
